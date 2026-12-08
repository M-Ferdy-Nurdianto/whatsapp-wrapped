import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import {
  Calendar,
  Download,
  FolderDown,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../lib/audio';
import type { ChatStats } from '../lib/stats/types';
import { THEMES, type ThemeConfig, type ThemeId } from '../lib/themes';
import {
  activeSlideDefs,
  enabledMediaTypes,
  type SlideId,
  type WrappedOptions,
} from '../lib/slides';
import {
  SlideIntro,
  SlideTotalMessages,
  SlideBusiestDay,
  SlidePeakHour,
  SlideTopWords,
} from './slides/SlidesPart1';
import {
  SlideEmojis,
  SlideLeaderboard,
  SlideMediaStats,
  SlideMediaCollage,
} from './slides/SlidesPart2';
import {
  SlideStreak,
  SlideReplyAndStarter,
  SlideAwards,
  SlideSummary,
} from './slides/SlidesPart3';

interface StoryPlayerProps {
  stats: ChatStats;
  mediaUrls: Record<string, string>;
  availableYears: number[];
  selectedYear: number | 'all';
  options: WrappedOptions;
  onYearChange: (year: number | 'all') => void;
  onEditOptions: () => void;
  onReset: () => void;
}

const THEME_ORDER: ThemeId[] = ['ink', 'paper', 'signal', 'dusk'];

export const StoryPlayer: React.FC<StoryPlayerProps> = ({
  stats,
  mediaUrls,
  availableYears,
  selectedYear,
  options,
  onYearChange,
  onEditOptions,
  onReset,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundEngine.isMuted());
  const [progress, setProgress] = useState(0);
  const [themeId, setThemeId] = useState<ThemeId>('ink');
  const [isExporting, setIsExporting] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const slideRef = useRef<HTMLDivElement>(null);
  const theme = THEMES[themeId];

  const mediaAvailable = Object.keys(mediaUrls).length > 0;
  const slides = useMemo(
    () => activeSlideDefs(options, mediaAvailable),
    [options, mediaAvailable]
  );
  const totalSlides = slides.length;
  const visibleMedia = useMemo(() => enabledMediaTypes(options), [options]);

  const handleShare = async () => {
    const text = `Chat Wrapped "${stats.chatName}" (${stats.periodLabel}): ${stats.totalMessages.toLocaleString('id-ID')} pesan, streak ${stats.longestStreak.days} hari!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Chat Wrapped', text });
      } catch {
        // Pengguna membatalkan dialog bagikan.
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Clipboard bisa diblokir browser; tidak ada aksi lanjutan yang aman.
      }
    }
  };

  const renderSlide = (id: SlideId) => {
    const base = { stats, mediaUrls, isLight: theme.isLight, visibleMedia };
    switch (id) {
      case 'intro':
        return <SlideIntro {...base} />;
      case 'total':
        return <SlideTotalMessages {...base} />;
      case 'busiest':
        return <SlideBusiestDay {...base} />;
      case 'peakHour':
        return <SlidePeakHour {...base} />;
      case 'topWords':
        return <SlideTopWords {...base} />;
      case 'emojis':
        return <SlideEmojis {...base} />;
      case 'leaderboard':
        return <SlideLeaderboard {...base} />;
      case 'mediaStats':
        return <SlideMediaStats {...base} />;
      case 'mediaCollage':
        return <SlideMediaCollage {...base} />;
      case 'streak':
        return <SlideStreak {...base} />;
      case 'dynamics':
        return <SlideReplyAndStarter {...base} />;
      case 'awards':
        return <SlideAwards {...base} />;
      case 'summary':
        return <SlideSummary {...base} onShare={handleShare} />;
      default:
        return null;
    }
  };

  const goNext = useCallback(() => {
    soundEngine.startBacksound();
    soundEngine.playSlideChange('next');
    setCurrentIdx((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
    setProgress(0);
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    soundEngine.startBacksound();
    soundEngine.playSlideChange('prev');
    setCurrentIdx((prev) => (prev > 0 ? prev - 1 : 0));
    setProgress(0);
  }, []);

  const jumpTo = (index: number) => {
    soundEngine.startBacksound();
    soundEngine.playPop();
    setCurrentIdx(index);
    setProgress(0);
  };

  useEffect(() => {
    soundEngine.startBacksound();
    return () => {
      soundEngine.stopBacksound();
    };
  }, []);

  useEffect(() => {
    const id = slides[currentIdx]?.id;
    if (id === 'summary' || id === 'awards') {
      soundEngine.playChime();
    }
  }, [currentIdx, slides]);

  // Keep the index valid when the picker removes slides.
  useEffect(() => {
    setCurrentIdx((prev) => Math.min(prev, Math.max(0, totalSlides - 1)));
  }, [totalSlides]);

  // Auto-advance timer.
  useEffect(() => {
    if (isPaused || isExporting || prefersReducedMotion) return;
    const interval = 50;
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (interval / options.slideDurationMs) * 100;
        if (next >= 100) {
          if (currentIdx < totalSlides - 1) {
            setCurrentIdx((i) => i + 1);
            return 0;
          }
          return 100;
        }
        return next;
      });
    }, interval);
    return () => clearInterval(timer);
  }, [
    isPaused,
    isExporting,
    currentIdx,
    totalSlides,
    options.slideDurationMs,
    prefersReducedMotion,
  ]);

  // Keyboard: arrows move, space pauses, Escape returns to the picker.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === ' ') {
        event.preventDefault();
        setIsPaused((p) => !p);
      } else if (event.key === 'Escape') {
        onEditOptions();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, onEditOptions]);

  const captureSlide = async (): Promise<string | null> => {
    const node = slideRef.current;
    if (!node) return null;
    const scale = 1080 / node.offsetWidth;
    return toPng(node, {
      width: 1080,
      height: 1920,
      style: {
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        width: `${node.offsetWidth}px`,
        height: `${node.offsetHeight}px`,
      },
    });
  };

  // Export the current slide as a 1080x1920 PNG.
  const exportCurrentSlide = async () => {
    setIsExporting(true);
    try {
      const dataUrl = await captureSlide();
      if (!dataUrl) return;
      const link = document.createElement('a');
      link.download = `chat-wrapped-${String(currentIdx + 1).padStart(2, '0')}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsExporting(false);
    }
  };

  // Export every active slide as one ZIP.
  const exportAllSlides = async () => {
    setIsExporting(true);
    const savedIdx = currentIdx;
    try {
      const zip = new JSZip();
      for (let i = 0; i < totalSlides; i++) {
        setCurrentIdx(i);
        await new Promise((resolve) => setTimeout(resolve, 450));
        const dataUrl = await captureSlide();
        if (!dataUrl) continue;
        zip.file(`slide-${String(i + 1).padStart(2, '0')}.png`, dataUrl.split(',')[1], {
          base64: true,
        });
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `chat-wrapped-${stats.chatName.replace(/\s+/g, '-').toLowerCase()}.zip`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setCurrentIdx(savedIdx);
      setIsExporting(false);
    }
  };

  const background = theme.backgrounds[currentIdx % theme.backgrounds.length];
  const textColor = theme.isLight ? 'text-[#171512]' : 'text-paper';

  return (
    <div className="min-h-screen bg-ink text-paper">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center justify-center gap-3 px-3 py-4 sm:px-6 sm:py-8">
        {/* Control bar */}
        <div className="flex w-full max-w-[440px] flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold transition-colors hover:border-signal/60 hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Ganti file
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEditOptions}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-signal/50 bg-signal/10 px-3 py-1.5 text-xs font-semibold text-signal transition-colors hover:bg-signal/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Atur isi
            </button>

            <label className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold">
              <Calendar className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
              <span className="sr-only">Pilih periode</span>
              <select
                value={selectedYear}
                onChange={(event) => {
                  const value = event.target.value;
                  onYearChange(value === 'all' ? 'all' : Number(value));
                  setCurrentIdx(0);
                  setProgress(0);
                }}
                className="cursor-pointer bg-transparent text-xs font-semibold text-paper outline-none"
              >
                <option value="all" className="bg-surface text-paper">
                  Semua waktu
                </option>
                {availableYears.map((year) => (
                  <option key={year} value={year} className="bg-surface text-paper">
                    {year}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-4 lg:flex-row lg:items-start lg:justify-center lg:gap-8">
          {/* Story frame */}
          <div className="relative aspect-[9/16] w-full max-w-[400px] overflow-hidden border border-line shadow-2xl select-none sm:rounded-[2rem] lg:max-w-[380px]">
            <div
              role="group"
              aria-roledescription="cerita"
              aria-label={`Bagian ${currentIdx + 1} dari ${totalSlides}: ${slides[currentIdx]?.label ?? ''}`}
              className="absolute inset-x-3 top-3 z-30 flex gap-1"
            >
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => jumpTo(index)}
                  aria-label={`Ke bagian ${index + 1}: ${slide.label}`}
                  aria-current={index === currentIdx ? 'true' : undefined}
                  className="group flex-1 cursor-pointer py-2"
                >
                  <span className="block h-1 overflow-hidden rounded-full bg-white/25">
                    <span
                      className="block h-full bg-white transition-all duration-75 group-hover:bg-signal"
                      style={{
                        width:
                          index < currentIdx
                            ? '100%'
                            : index === currentIdx
                              ? `${Math.max(progress, 8)}%`
                              : '0%',
                      }}
                    />
                  </span>
                </button>
              ))}
            </div>

            <div
              ref={slideRef}
              className={`relative h-full w-full overflow-hidden pt-6 ${background} ${textColor}`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 top-8 font-display text-[7rem] leading-none opacity-[0.07]"
              >
                {String(currentIdx + 1).padStart(2, '0')}
              </span>

              <AnimatePresence mode="wait">
                <motion.div
                  key={slides[currentIdx]?.id ?? currentIdx}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                  className="relative h-full w-full"
                >
                  {slides[currentIdx] ? renderSlide(slides[currentIdx].id) : null}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Tap zones */}
            <div className="absolute inset-0 z-20 flex">
              <button
                type="button"
                aria-label="Bagian sebelumnya"
                onClick={goPrev}
                onPointerDown={() => setIsPaused(true)}
                onPointerUp={() => setIsPaused(false)}
                onPointerLeave={() => setIsPaused(false)}
                className="h-full w-1/3 cursor-pointer focus-visible:outline-none"
              />
              <button
                type="button"
                aria-label="Bagian berikutnya"
                onClick={goNext}
                onPointerDown={() => setIsPaused(true)}
                onPointerUp={() => setIsPaused(false)}
                onPointerLeave={() => setIsPaused(false)}
                className="h-full w-2/3 cursor-pointer focus-visible:outline-none"
              />
            </div>
          </div>

          {/* Side panel: desktop only, real content instead of decoration */}
          <aside className="hidden w-56 shrink-0 flex-col gap-4 pt-2 lg:flex">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                Sedang diputar
              </p>
              <p className="mt-1 font-display text-xl leading-tight">
                {slides[currentIdx]?.label ?? '-'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {slides[currentIdx]?.description}
              </p>
            </div>

            <p className="text-xs text-muted">
              Bagian {currentIdx + 1} dari {totalSlides}
            </p>

            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                Tema
              </p>
              <div className="grid grid-cols-2 gap-2">
                {THEME_ORDER.map((id) => {
                  const option: ThemeConfig = THEMES[id];
                  const selected = id === themeId;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setThemeId(id)}
                      aria-pressed={selected}
                      className={`flex items-center gap-2 rounded-xl border px-2 py-2 text-left text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-signal bg-surface text-paper'
                          : 'border-line bg-surface/50 text-muted hover:border-signal/50 hover:text-paper'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 rounded-full border ${option.swatch}`}
                      />
                      <span className="truncate">{option.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-line bg-surface px-3 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                Pintasan
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-muted">
                <li>Panah kiri / kanan: pindah bagian</li>
                <li>Spasi: pause</li>
                <li>Esc: atur isi</li>
              </ul>
            </div>
          </aside>
        </div>

        {/* Mobile theme row */}
        <div className="flex w-full max-w-[400px] flex-wrap items-center justify-center gap-2 lg:hidden">
          {THEME_ORDER.map((id) => {
            const option = THEMES[id];
            const selected = id === themeId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setThemeId(id)}
                aria-pressed={selected}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selected
                    ? 'border-signal bg-signal/10 text-paper'
                    : 'border-line bg-surface text-muted'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-3 w-3 rounded-full border ${option.swatch}`}
                />
                {option.name}
              </button>
            );
          })}
        </div>

        {/* Bottom action bar */}
        <div className="flex w-full max-w-[400px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.startBacksound();
                soundEngine.playPop();
                setIsPaused((p) => !p);
              }}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-bold transition-colors hover:border-signal/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              aria-pressed={isPaused}
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isPaused ? 'Lanjut' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.startBacksound();
                const nextMuted = soundEngine.toggleMute();
                setIsMuted(nextMuted);
                if (!nextMuted) soundEngine.playPop();
              }}
              aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
              aria-pressed={isMuted}
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-line bg-surface px-3 py-2 text-xs font-bold transition-colors hover:border-signal/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCurrentSlide}
              disabled={isExporting}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-bold transition-colors hover:border-signal/60 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Unduh bagian
            </button>
            <button
              type="button"
              onClick={exportAllSlides}
              disabled={isExporting}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-signal px-3.5 py-2 text-xs font-extrabold text-ink transition-colors hover:bg-[#3ee57c] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <FolderDown className="h-3.5 w-3.5" aria-hidden="true" />
              {isExporting ? 'Mengekspor...' : 'Unduh semua'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
