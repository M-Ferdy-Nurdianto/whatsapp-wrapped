import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  FileArchive,
  FileText,
  Lock,
  MessageSquareText,
  MousePointerClick,
  Upload,
} from 'lucide-react';

interface UploadPageProps {
  onFileSelected: (file: File) => void;
  onLoadSample: () => void;
  isProcessing: boolean;
  progress: number;
  stage: string;
  error: string | null;
}

const TUTORIAL_STEPS: Record<'android' | 'ios', string[]> = {
  android: [
    'Buka chat atau grup di WhatsApp, lalu ketuk ikon titik tiga di pojok kanan atas.',
    'Pilih Lainnya > Ekspor chat.',
    'Pilih "Sertakan media" agar galeri foto/video ikut muncul (hasil berupa .zip), atau "Tanpa media" untuk .txt saja.',
    'Simpan file ke HP/Google Drive, lalu unggah di kolom sebelah.',
  ],
  ios: [
    'Buka chat atau grup di WhatsApp, lalu ketuk nama kontak/grup di bagian atas.',
    'Gulir ke bawah dan pilih Ekspor Chat.',
    'Pilih "Lampirkan Media" untuk hasil .zip (foto & video ikut terbaca) atau "Tanpa Media" untuk .txt.',
    'Pilih Simpan ke File (Save to Files), lalu unggah file tersebut di sini.',
  ],
};

export const UploadPage: React.FC<UploadPageProps> = ({
  onFileSelected,
  onLoadSample,
  isProcessing,
  progress,
  stage,
  error,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [platform, setPlatform] = useState<'android' | 'ios'>('android');
  const inputRef = useRef<HTMLInputElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <div className="min-h-screen bg-ink text-paper">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 sm:px-6 sm:py-8">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-signal text-ink">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg leading-none">Chat Wrapped</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                Cerita dari chat WhatsApp
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-muted">
            <Lock className="h-3 w-3 text-signal" aria-hidden="true" />
            Diproses di browser
          </span>
        </header>

        <main className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-10">
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-signal">
              Rekap chat, bukan laporan kerja
            </p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
              Chat kalian,
              <br />
              jadi cerita
              <br />
              <span className="text-signal">13 bagian.</span>
            </h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted sm:text-base">
              Unggah hasil export chat WhatsApp, lalu pilih sendiri bagian yang
              mau tampil: total pesan, jam rawan, leaderboard, sampai galeri
              foto dan stiker. Tidak ada yang dikirim ke server.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isProcessing}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-signal px-5 py-2.5 text-sm font-extrabold text-ink transition-colors hover:bg-[#3ee57c] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Pilih file chat
              </button>
              <button
                type="button"
                onClick={onLoadSample}
                disabled={isProcessing}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-bold text-paper transition-colors hover:border-signal/60 hover:text-signal disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <MousePointerClick className="h-4 w-4" aria-hidden="true" />
                Coba chat contoh
              </button>
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                  Tutorial export chat
                </p>
                <div className="inline-flex rounded-lg border border-line bg-surface p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPlatform('android')}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      platform === 'android'
                        ? 'bg-surface-2 text-paper'
                        : 'text-muted hover:text-paper'
                    }`}
                  >
                    Android
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlatform('ios')}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      platform === 'ios'
                        ? 'bg-surface-2 text-paper'
                        : 'text-muted hover:text-paper'
                    }`}
                  >
                    iOS
                  </button>
                </div>
              </div>
              <ol className="mt-3 space-y-2.5">
                {TUTORIAL_STEPS[platform].map((step, index) => (
                  <li key={step} className="flex gap-3 text-xs leading-relaxed text-muted">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-line bg-surface font-display text-[11px] text-paper">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section aria-label="Unggah file chat">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
              className="rounded-3xl border border-line bg-surface p-4 sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-paper">File export</p>
                <p className="text-[11px] font-semibold text-muted">.zip atau .txt</p>
              </div>

              <label
                htmlFor="chat-file"
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!isProcessing) setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex min-h-[280px] w-full flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-colors ${
                  isProcessing
                    ? 'cursor-wait border-line bg-surface-2/60'
                    : isDragging
                      ? 'border-signal bg-signal/10'
                      : 'cursor-pointer border-line bg-ink/40 hover:border-signal/60 hover:bg-ink/60'
                } has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal`}
              >
                <input
                  ref={inputRef}
                  id="chat-file"
                  type="file"
                  accept=".zip,.txt"
                  onChange={handleChange}
                  disabled={isProcessing}
                  className="sr-only"
                />

                {isProcessing ? (
                  <div className="flex w-full flex-col items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-signal/15 text-signal">
                      <FileArchive className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-bold text-paper" aria-live="polite">
                      {stage}
                    </p>
                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                      aria-label="Progres membaca chat"
                      className="h-2 w-full overflow-hidden rounded-full bg-surface-2"
                    >
                      <div
                        className="h-full rounded-full bg-signal transition-[width] duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="font-display text-sm text-muted">{progress}%</span>
                  </div>
                ) : (
                  <>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface-2 text-signal">
                      <FileArchive className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-base font-bold text-paper">
                        Tarik file ke sini
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        atau tekan untuk memilih dari perangkat
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-2 text-xs font-extrabold text-ink">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Pilih file
                    </span>
                    <p className="text-[11px] leading-relaxed text-muted">
                      Export dengan media menghasilkan .zip. Tanpa media tetap
                      bisa memakai .txt.
                    </p>
                  </>
                )}
              </label>

              {error && (
                <div
                  role="alert"
                  className="mt-3 rounded-xl border border-rose/40 bg-rose/10 px-3.5 py-3 text-xs font-medium leading-relaxed text-rose"
                >
                  {error}
                </div>
              )}

              <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
                File dibaca langsung di tab ini. Tidak ada unggahan ke server dan
                tidak ada akun yang diperlukan.
              </p>
            </motion.div>
          </section>
        </main>

        <footer className="border-t border-line pt-4 text-[11px] leading-relaxed text-muted">
          Chat Wrapped membaca format export WhatsApp Android dan iOS. Nama
          pengirim diambil apa adanya dari file, jadi pastikan file tidak
          dibagikan ke orang lain.
        </footer>
      </div>
    </div>
  );
};
