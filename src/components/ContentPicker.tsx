import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Lock, Play } from 'lucide-react';
import type { MediaType } from '../lib/parser/types';
import {
  MEDIA_TYPES,
  SLIDES,
  activeSlideDefs,
  type WrappedOptions,
} from '../lib/slides';

interface ContentPickerProps {
  chatName: string;
  totalMessages: number;
  participantCount: number;
  mediaAvailable: boolean;
  options: WrappedOptions;
  onChange: (options: WrappedOptions) => void;
  onStart: () => void;
  onBack: () => void;
}

const rowBase =
  'group flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal';

export const ContentPicker: React.FC<ContentPickerProps> = ({
  chatName,
  totalMessages,
  participantCount,
  mediaAvailable,
  options,
  onChange,
  onStart,
  onBack,
}) => {
  const active = activeSlideDefs(options, mediaAvailable);

  const toggleSlide = (id: keyof WrappedOptions['slides']) => {
    onChange({
      ...options,
      slides: { ...options.slides, [id]: !options.slides[id] },
    });
  };

  const toggleMedia = (type: MediaType) => {
    onChange({
      ...options,
      media: { ...options.media, [type]: !options.media[type] },
    });
  };

  return (
    <div className="min-h-screen bg-ink text-paper">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10">
        <header className="flex flex-col gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-paper transition-colors hover:border-signal/60 hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Ganti file
          </button>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-signal">
              Atur isi wrapped
            </p>
            <h1 className="font-display text-3xl leading-tight sm:text-4xl">
              Pilih apa yang mau tampil
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              Semua bagian aktif secara default. Matikan bagian yang tidak perlu,
              termasuk stiker, lalu mulai ceritanya. Pilihan ini tersimpan di
              browser kamu.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Chat', value: chatName },
              { label: 'Pesan', value: totalMessages.toLocaleString('id-ID') },
              { label: 'Peserta', value: String(participantCount) },
              { label: 'Bagian aktif', value: `${active.length} / ${SLIDES.length}` },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-line bg-surface px-3.5 py-3"
              >
                <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  {item.label}
                </dt>
                <dd className="mt-0.5 truncate font-display text-lg text-paper">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 flex w-full items-center justify-between gap-2">
              <span className="text-sm font-bold uppercase tracking-[0.18em] text-muted">
                Bagian cerita
              </span>
              <span className="text-xs text-muted">{active.length} dipilih</span>
            </legend>

            {SLIDES.map((slide, index) => {
              const locked = Boolean(slide.required);
              const missingMedia = Boolean(slide.requiresMedia) && !mediaAvailable;
              const checked = options.slides[slide.id] !== false;
              const disabled = locked || missingMedia;
              const dimmed = missingMedia;

              return (
                <label
                  key={slide.id}
                  className={`${rowBase} ${
                    dimmed
                      ? 'border-line/60 bg-surface/40'
                      : checked
                        ? 'border-signal/50 bg-surface'
                        : 'border-line bg-surface/60 hover:border-line'
                  } ${locked ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => toggleSlide(slide.id)}
                  />
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-sm ${
                      dimmed
                        ? 'bg-surface-2 text-muted/60'
                        : checked
                          ? 'bg-signal text-ink'
                          : 'bg-surface-2 text-muted'
                    }`}
                    aria-hidden="true"
                  >
                    {checked ? <Check className="h-4 w-4" /> : String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-paper">{slide.label}</span>
                      {locked && (
                        <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
                          Wajib
                        </span>
                      )}
                      {missingMedia && (
                        <span className="rounded-full border border-amber/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber">
                          Butuh media
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                      {slide.description}
                    </span>
                  </span>
                  {locked ? (
                    <span className="mt-1.5 flex h-6 w-6 shrink-0 items-center justify-center text-muted/70">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  ) : (
                    <span
                      className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors ${
                        dimmed ? 'bg-surface-2' : checked ? 'bg-signal' : 'bg-line'
                      }`}
                      aria-hidden="true"
                    >
                      <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-paper transition-[left] ${
                          checked ? 'left-6' : 'left-1'
                        }`}
                      />
                    </span>
                  )}
                </label>
              );
            })}
          </fieldset>

          <div className="flex flex-col gap-6">
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-1 text-sm font-bold uppercase tracking-[0.18em] text-muted">
                Detail media
              </legend>
              <p className="-mt-2 text-xs leading-relaxed text-muted">
                Dipakai untuk slide statistik media dan penghargaan chat.
              </p>

              {MEDIA_TYPES.map((media) => {
                const checked = options.media[media.type] !== false;
                return (
                  <label
                    key={media.type}
                    className={`${rowBase} cursor-pointer ${
                      checked
                        ? 'border-line bg-surface'
                        : 'border-line/60 bg-surface/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={checked}
                      onChange={() => toggleMedia(media.type)}
                    />
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                        checked
                          ? 'border-signal bg-signal text-ink'
                          : 'border-line bg-transparent text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-paper">
                        {media.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                        {media.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <fieldset className="flex flex-col gap-2 rounded-2xl border border-line bg-surface px-4 py-4">
              <legend className="px-1 text-sm font-bold text-paper">
                Durasi tiap bagian
              </legend>
              <p className="text-xs leading-relaxed text-muted">
                Berlaku saat cerita berjalan otomatis. Kamu tetap bisa pause.
              </p>
              <div className="mt-1 grid grid-cols-3 gap-2">
                {[4000, 6000, 8000].map((ms) => {
                  const selected = options.slideDurationMs === ms;
                  return (
                    <button
                      key={ms}
                      type="button"
                      onClick={() => onChange({ ...options, slideDurationMs: ms })}
                      aria-pressed={selected}
                      className={`rounded-xl border px-2 py-2 text-xs font-bold transition-colors ${
                        selected
                          ? 'border-signal bg-signal text-ink'
                          : 'border-line bg-surface-2 text-paper hover:border-signal/60'
                      }`}
                    >
                      {ms / 1000} detik
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="rounded-2xl border border-line bg-surface px-4 py-4">
              <p className="text-sm font-bold text-paper">Mulai dari sini</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {active.length} bagian siap diputar. Kamu bisa ubah pilihan ini
                kapan saja lewat tombol "Atur isi" di dalam cerita.
              </p>
              <motion.button
                type="button"
                onClick={onStart}
                whileTap={{ scale: 0.98 }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-signal px-4 py-3 text-sm font-extrabold text-ink transition-colors hover:bg-[#3ee57c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Mulai Wrapped
              </motion.button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...options,
                    slides: Object.fromEntries(
                      SLIDES.map((slide) => [slide.id, true])
                    ) as WrappedOptions['slides'],
                    media: Object.fromEntries(
                      Object.keys(options.media).map((key) => [key, true])
                    ) as WrappedOptions['media'],
                  })
                }
                className="mt-2 w-full rounded-xl border border-line px-4 py-2.5 text-xs font-semibold text-muted transition-colors hover:border-signal/50 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                Aktifkan semua lagi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
