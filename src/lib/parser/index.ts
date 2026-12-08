import type { MediaType, ParsedMessage, ParseResult } from './types';

// Strip invisible LTR/RTL marks that WhatsApp inserts (especially iOS)
const CLEAN_LINE_REGEX = /^[\u200e\u200f\ufeff]+/;

// Android: "12/03/24 21.45 - " or "12/03/2024, 21:45 - " or "12/03/2024, 9:45 PM - "
const ANDROID_REGEX =
  /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})[,\s]+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?(?:\s*(AM|PM|am|pm))?\s*-\s*(.*)$/;

// iOS: "[12/03/24 21.45.10] " or "[12/03/2024, 9:45:10 PM] "
const IOS_REGEX =
  /^\[(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})[,\s]+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?(?:\s*(AM|PM|am|pm))?\]\s*(.*)$/;

const SYSTEM_MESSAGE_PATTERNS = [
  /end-to-end encrypted/i,
  /terenkripsi secara end-to-end/i,
  /created group/i,
  /membuat grup/i,
  /changed the subject/i,
  /mengubah subjek/i,
  /changed this group's icon/i,
  /mengubah ikon grup/i,
  /added /i,
  /menambahkan /i,
  /removed /i,
  /mengeluarkan /i,
  /left$/i,
  /keluar$/i,
  /joined using this group's invite link/i,
  /bergabung menggunakan tautan/i,
  /changed their phone number/i,
  /mengganti nomor telepon/i,
  /security code changed/i,
  /kode keamanan.*berubah/i,
  /messages and calls are/i,
  /pesan dan panggilan/i,
  /you deleted this message/i,
  /anda menghapus pesan ini/i,
  /this message was deleted/i,
  /pesan ini telah dihapus/i,
];

function detectDateFormat(lines: string[]): 'DD/MM' | 'MM/DD' {
  let ddCount = 0;
  let mmCount = 0;
  const sampleLimit = Math.min(lines.length, 2000);

  for (let i = 0; i < sampleLimit; i++) {
    const line = lines[i].replace(CLEAN_LINE_REGEX, '');
    const match = ANDROID_REGEX.exec(line) || IOS_REGEX.exec(line);
    if (!match) continue;
    const p1 = parseInt(match[1], 10);
    const p2 = parseInt(match[2], 10);
    if (p1 > 12) ddCount++;
    if (p2 > 12) mmCount++;
  }

  if (mmCount > ddCount) return 'MM/DD';
  return 'DD/MM';
}

function buildTimestamp(
  p1: number,
  p2: number,
  yearRaw: string,
  hourRaw: string,
  minRaw: string,
  secRaw: string | undefined,
  ampm: string | undefined,
  dateFormat: 'DD/MM' | 'MM/DD'
): number {
  let year = parseInt(yearRaw, 10);
  if (year < 100) year += 2000;

  const day = dateFormat === 'DD/MM' ? p1 : p2;
  const month = (dateFormat === 'DD/MM' ? p2 : p1) - 1;

  let hour = parseInt(hourRaw, 10);
  const min = parseInt(minRaw, 10);
  const sec = secRaw ? parseInt(secRaw, 10) : 0;

  if (ampm) {
    const upper = ampm.toUpperCase();
    if (upper === 'PM' && hour < 12) hour += 12;
    if (upper === 'AM' && hour === 12) hour = 0;
  }

  return new Date(year, month, day, hour, min, sec).getTime();
}

function inferMediaTypeFromFilename(filename: string): MediaType {
  const lower = filename.toLowerCase();
  if (/\.(webp)$/.test(lower) || lower.includes('stk-')) return 'sticker';
  if (/\.(opus|ogg|m4a|mp3|aac|wav)$/.test(lower) || lower.includes('ptt-')) return 'voice_note';
  if (/\.(mp4|mov|avi|mkv|3gp)$/.test(lower) || lower.includes('vid-')) return 'video';
  if (/\.(gif)$/.test(lower)) return 'gif';
  if (/\.(jpg|jpeg|png|heic|heif)$/.test(lower) || lower.includes('img-') || lower.includes('photo-')) return 'image';
  if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|zip|rar|txt|csv)$/.test(lower)) return 'document';
  return 'unknown_media';
}

function parseMediaAndCall(content: string): {
  isMedia: boolean;
  mediaType?: MediaType;
  mediaFilename?: string;
  isMissedCall?: boolean;
  missedCallType?: 'voice' | 'video';
} {
  const trimmed = content.trim();

  // Missed calls
  if (/^(panggilan suara tak terjawab|missed voice call)$/i.test(trimmed)) {
    return { isMedia: false, isMissedCall: true, missedCallType: 'voice' };
  }
  if (/^(panggilan video tak terjawab|missed video call)$/i.test(trimmed)) {
    return { isMedia: false, isMissedCall: true, missedCallType: 'video' };
  }

  // Omitted media markers
  if (/^<(media tidak disertakan|media omitted)>$/i.test(trimmed)) {
    return { isMedia: true, mediaType: 'unknown_media' };
  }
  if (/^(gambar tidak disertakan|image omitted)$/i.test(trimmed)) {
    return { isMedia: true, mediaType: 'image' };
  }
  if (/^(video tidak disertakan|video omitted)$/i.test(trimmed)) {
    return { isMedia: true, mediaType: 'video' };
  }
  if (/^(stiker tidak disertakan|sticker omitted)$/i.test(trimmed)) {
    return { isMedia: true, mediaType: 'sticker' };
  }
  if (/^(gif tidak disertakan|gif omitted)$/i.test(trimmed)) {
    return { isMedia: true, mediaType: 'gif' };
  }
  if (/^(audio tidak disertakan|audio omitted)$/i.test(trimmed)) {
    return { isMedia: true, mediaType: 'voice_note' };
  }
  if (/^(dokumen tidak disertakan|document omitted)$/i.test(trimmed)) {
    return { isMedia: true, mediaType: 'document' };
  }

  // Android attached file: "IMG-20240312-WA0001.jpg (file terlampir)" or "(file attached)"
  const androidAttach = /^(.+?)\s*\((?:file terlampir|file attached)\)$/i.exec(trimmed);
  if (androidAttach) {
    const filename = androidAttach[1].trim();
    return {
      isMedia: true,
      mediaFilename: filename,
      mediaType: inferMediaTypeFromFilename(filename),
    };
  }

  // iOS attached file: "<attached: 00000012-PHOTO-2024-03-12-21-45-10.jpg>" or "<terlampir: ...>"
  const iosAttach = /^<(?:attached|terlampir):\s*(.+?)>$/i.exec(trimmed);
  if (iosAttach) {
    const filename = iosAttach[1].trim();
    return {
      isMedia: true,
      mediaFilename: filename,
      mediaType: inferMediaTypeFromFilename(filename),
    };
  }

  return { isMedia: false };
}

export function parseWhatsAppChat(
  rawText: string,
  chatName = 'Chat WhatsApp',
  onProgress?: (percent: number) => void
): ParseResult {
  const lines = rawText.split(/\r?\n/);
  const dateFormat = detectDateFormat(lines);

  const messages: ParsedMessage[] = [];
  const participantSet = new Set<string>();
  const yearSet = new Set<number>();
  let skippedSystemMessages = 0;
  let currentMsg: ParsedMessage | null = null;
  let nextId = 1;

  const total = lines.length;
  const reportStep = Math.max(1, Math.floor(total / 50));

  for (let i = 0; i < total; i++) {
    if (onProgress && i % reportStep === 0) {
      onProgress(Math.round((i / total) * 100));
    }

    const line = lines[i].replace(CLEAN_LINE_REGEX, '');
    if (!line && !currentMsg) continue;

    const match = ANDROID_REGEX.exec(line) || IOS_REGEX.exec(line);
    if (match) {
      if (currentMsg) {
        messages.push(currentMsg);
        currentMsg = null;
      }

      const [, p1, p2, yearRaw, hourRaw, minRaw, secRaw, ampm, rest] = match;
      const colonIdx = rest.indexOf(': ');

      if (colonIdx === -1) {
        // System message without "Sender: "
        skippedSystemMessages++;
        continue;
      }

      const sender = rest.slice(0, colonIdx).trim();
      const content = rest.slice(colonIdx + 2);

      // Check if content is a system message disguised with colon
      if (SYSTEM_MESSAGE_PATTERNS.some((pat) => pat.test(content))) {
        skippedSystemMessages++;
        continue;
      }

      const timestamp = buildTimestamp(
        parseInt(p1, 10),
        parseInt(p2, 10),
        yearRaw,
        hourRaw,
        minRaw,
        secRaw,
        ampm,
        dateFormat
      );

      if (Number.isNaN(timestamp)) {
        skippedSystemMessages++;
        continue;
      }

      const year = new Date(timestamp).getFullYear();
      yearSet.add(year);
      participantSet.add(sender);

      const mediaInfo = parseMediaAndCall(content);

      currentMsg = {
        id: nextId++,
        timestamp,
        sender,
        content,
        ...mediaInfo,
      };
    } else if (currentMsg) {
      // Multi-line continuation
      currentMsg.content += '\n' + line;
    }
  }

  if (currentMsg) {
    messages.push(currentMsg);
  }

  if (onProgress) onProgress(100);

  return {
    messages,
    chatName,
    participants: Array.from(participantSet),
    availableYears: Array.from(yearSet).sort((a, b) => b - a),
    dateFormatDetected: dateFormat,
    totalRawLines: total,
    skippedSystemMessages,
  };
}
