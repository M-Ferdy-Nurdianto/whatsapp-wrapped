import React, { useEffect, useMemo, useState } from 'react';
import { UploadPage } from './components/UploadPage';
import { ContentPicker } from './components/ContentPicker';
import { StoryPlayer } from './components/StoryPlayer';
import { computeChatStats } from './lib/stats';
import { parseWhatsAppChat } from './lib/parser';
import { DUMMY_ANDROID_CHAT } from './data/dummyChat';
import { loadOptions, saveOptions, type WrappedOptions } from './lib/slides';
import type { ParseResult } from './lib/parser/types';
import type {
  WorkerDoneMessage,
  WorkerErrorMessage,
  WorkerProgressMessage,
} from './workers/chatWorker';

type View = 'upload' | 'picker' | 'player';

export function App() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [view, setView] = useState<View>('upload');
  const [options, setOptions] = useState<WrappedOptions>(() => loadOptions());

  // Cleanup object URLs on reset or unmount
  useEffect(() => {
    return () => {
      Object.values(mediaUrls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [mediaUrls]);

  useEffect(() => {
    saveOptions(options);
  }, [options]);

  const goToPicker = (result: ParseResult, urls: Record<string, string>) => {
    if (result.messages.length === 0) {
      setError(
        'Tidak ada pesan yang bisa dibaca. Pastikan file export berisi percakapan WhatsApp, bukan hanya info grup.'
      );
      return;
    }
    setParseResult(result);
    setMediaUrls(urls);
    setSelectedYear('all');
    setView('picker');
  };

  const handleFileSelected = (file: File) => {
    setError(null);
    setIsProcessing(true);
    setProgress(0);
    setStage('Memulai...');

    const worker = new Worker(new URL('./workers/chatWorker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (
      e: MessageEvent<WorkerProgressMessage | WorkerDoneMessage | WorkerErrorMessage>
    ) => {
      const data = e.data;
      if (data.type === 'progress') {
        setProgress(data.percent);
        setStage(data.stage);
      } else if (data.type === 'done') {
        const urls: Record<string, string> = {};
        for (const [fname, blob] of Object.entries(data.mediaBlobs)) {
          urls[fname] = URL.createObjectURL(blob);
        }
        setIsProcessing(false);
        worker.terminate();
        goToPicker(data.parseResult, urls);
      } else if (data.type === 'error') {
        setError(data.message);
        setIsProcessing(false);
        worker.terminate();
      }
    };

    worker.onerror = () => {
      setError('Terjadi kesalahan saat memproses file.');
      setIsProcessing(false);
      worker.terminate();
    };

    worker.postMessage({ file });
  };

  const handleLoadSample = () => {
    setError(null);
    const result = parseWhatsAppChat(DUMMY_ANDROID_CHAT, 'Contoh: Budi & Ani');
    goToPicker(result, {});
  };

  const stats = useMemo(() => {
    if (!parseResult) return null;
    const filtered =
      selectedYear === 'all'
        ? parseResult.messages
        : parseResult.messages.filter(
            (m) => new Date(m.timestamp).getFullYear() === selectedYear
          );
    const label = selectedYear === 'all' ? 'Semua waktu' : `Tahun ${selectedYear}`;
    return computeChatStats(filtered, parseResult.chatName, label);
  }, [parseResult, selectedYear]);

  const handleReset = () => {
    Object.values(mediaUrls).forEach((url) => URL.revokeObjectURL(url));
    setMediaUrls({});
    setParseResult(null);
    setError(null);
    setView('upload');
  };

  if (!parseResult || !stats) {
    return (
      <UploadPage
        onFileSelected={handleFileSelected}
        onLoadSample={handleLoadSample}
        isProcessing={isProcessing}
        progress={progress}
        stage={stage}
        error={error}
      />
    );
  }

  if (view === 'picker') {
    return (
      <ContentPicker
        chatName={parseResult.chatName}
        totalMessages={parseResult.messages.length}
        participantCount={parseResult.participants.length}
        mediaAvailable={Object.keys(mediaUrls).length > 0}
        options={options}
        onChange={setOptions}
        onStart={() => setView('player')}
        onBack={handleReset}
      />
    );
  }

  return (
    <StoryPlayer
      stats={stats}
      mediaUrls={mediaUrls}
      availableYears={parseResult.availableYears}
      selectedYear={selectedYear}
      options={options}
      onYearChange={setSelectedYear}
      onEditOptions={() => setView('picker')}
      onReset={handleReset}
    />
  );
}

export default App;
