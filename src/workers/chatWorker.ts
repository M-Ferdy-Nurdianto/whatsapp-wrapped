import JSZip from 'jszip';
import { parseWhatsAppChat } from '../lib/parser';

export interface WorkerProgressMessage {
  type: 'progress';
  percent: number;
  stage: string;
}

export interface WorkerDoneMessage {
  type: 'done';
  parseResult: ReturnType<typeof parseWhatsAppChat>;
  mediaBlobs: Record<string, Blob>;
}

export interface WorkerErrorMessage {
  type: 'error';
  message: string;
}

self.onmessage = async (e: MessageEvent<{ file: File }>) => {
  try {
    const { file } = e.data;
    const isZip = file.name.toLowerCase().endsWith('.zip');
    let rawText = '';
    let chatName = file.name
      .replace(/\.(zip|txt)$/i, '')
      .replace(/^WhatsApp Chat with /i, '')
      .replace(/^Chat WhatsApp dengan /i, '');

    const mediaBlobs: Record<string, Blob> = {};

    if (isZip) {
      self.postMessage({ type: 'progress', percent: 5, stage: 'Membuka file ZIP...' } satisfies WorkerProgressMessage);
      const zip = await JSZip.loadAsync(file);

      // Find chat .txt file
      const txtEntries = Object.values(zip.files).filter(
        (f) => !f.dir && f.name.toLowerCase().endsWith('.txt')
      );

      if (txtEntries.length === 0) {
        throw new Error('Tidak ditemukan file .txt di dalam ZIP ini.');
      }

      // Prefer _chat.txt or WhatsApp Chat*.txt
      const chatEntry =
        txtEntries.find((f) => f.name.toLowerCase().endsWith('_chat.txt')) ||
        txtEntries.find((f) => /whatsapp chat/i.test(f.name)) ||
        txtEntries[0];

      self.postMessage({ type: 'progress', percent: 20, stage: 'Membaca riwayat chat...' } satisfies WorkerProgressMessage);
      rawText = await chatEntry.async('string');

      const parseResult = parseWhatsAppChat(rawText, chatName, (p) => {
        self.postMessage({
          type: 'progress',
          percent: 20 + Math.round(p * 0.55),
          stage: 'Menganalisis pesan...',
        } satisfies WorkerProgressMessage);
      });

      // Extract up to 24 image/video media files referenced in chat
      self.postMessage({ type: 'progress', percent: 80, stage: 'Menyiapkan media kenangan...' } satisfies WorkerProgressMessage);
      const wantedFilenames = new Set<string>();
      for (let i = parseResult.messages.length - 1; i >= 0; i--) {
        const m = parseResult.messages[i];
        if (m.mediaFilename && (m.mediaType === 'image' || m.mediaType === 'video')) {
          wantedFilenames.add(m.mediaFilename);
          if (wantedFilenames.size >= 24) break;
        }
      }

      const zipEntries = Object.values(zip.files).filter((f) => !f.dir);
      for (const fname of wantedFilenames) {
        const lower = fname.toLowerCase();
        const entry = zipEntries.find(
          (ze) =>
            ze.name === fname ||
            ze.name.endsWith('/' + fname) ||
            ze.name.toLowerCase().endsWith('/' + lower) ||
            ze.name.toLowerCase() === lower
        );
        if (entry) {
          const blob = await entry.async('blob');
          mediaBlobs[fname] = blob;
        }
      }

      // Fallback: if parser didn't match filenames, grab up to 24 image/video files directly from ZIP
      if (Object.keys(mediaBlobs).length === 0) {
        const mediaEntries = zipEntries
          .filter((ze) => /\.(jpe?g|png|webp|mp4|mov|3gp|mkv|webm)$/i.test(ze.name))
          .slice(-24);
        for (const entry of mediaEntries) {
          const baseName = entry.name.split('/').pop() || entry.name;
          mediaBlobs[baseName] = await entry.async('blob');
        }
      }

      self.postMessage({ type: 'progress', percent: 100, stage: 'Selesai!' } satisfies WorkerProgressMessage);
      self.postMessage({ type: 'done', parseResult, mediaBlobs } satisfies WorkerDoneMessage);
    } else {
      self.postMessage({ type: 'progress', percent: 15, stage: 'Membaca file TXT...' } satisfies WorkerProgressMessage);
      rawText = await file.text();
      const parseResult = parseWhatsAppChat(rawText, chatName, (p) => {
        self.postMessage({
          type: 'progress',
          percent: 15 + Math.round(p * 0.85),
          stage: 'Menganalisis pesan...',
        } satisfies WorkerProgressMessage);
      });

      self.postMessage({ type: 'done', parseResult, mediaBlobs } satisfies WorkerDoneMessage);
    }
  } catch (err) {
    self.postMessage({
      type: 'error',
      message: err instanceof Error ? err.message : 'Gagal memproses file.',
    } satisfies WorkerErrorMessage);
  }
};
