import type { MediaType } from './parser/types';

export type SlideId =
  | 'intro'
  | 'total'
  | 'busiest'
  | 'peakHour'
  | 'topWords'
  | 'emojis'
  | 'leaderboard'
  | 'mediaStats'
  | 'mediaCollage'
  | 'streak'
  | 'dynamics'
  | 'awards'
  | 'summary';

export interface SlideDef {
  id: SlideId;
  /** Short label used in the picker and the progress tooltip. */
  label: string;
  /** One line that explains what the slide contains. */
  description: string;
  /** Cannot be turned off, so the story always has an opening and an ending. */
  required?: boolean;
  /** Only offered when the chat export actually contains photos or videos. */
  requiresMedia?: boolean;
  /** Award ids that should be hidden when the slide is hidden. */
  relatedAwardIds?: string[];
}

/**
 * Order matters: it is the order the slides are played and exported in.
 */
export const SLIDES: SlideDef[] = [
  {
    id: 'intro',
    label: 'Pembuka',
    description: 'Nama chat, periode, dan jumlah peserta.',
    required: true,
  },
  {
    id: 'total',
    label: 'Total pesan',
    description: 'Jumlah pesan, kata, hari aktif, dan rentang waktu.',
  },
  {
    id: 'busiest',
    label: 'Hari tersibuk',
    description: 'Tanggal paling ramai dan hari favorit tiap minggu.',
  },
  {
    id: 'peakHour',
    label: 'Jam rawan',
    description: 'Grafik 24 jam dan jam paling sering kalian chat.',
  },
  {
    id: 'topWords',
    label: 'Kata andalan',
    description: 'Lima kata yang paling sering dipakai.',
  },
  {
    id: 'emojis',
    label: 'Emoji & tawa',
    description: 'Emoji juara dan total ketawa bareng.',
  },
  {
    id: 'leaderboard',
    label: 'Papan pengirim',
    description: 'Siapa yang paling banyak kirim pesan.',
  },
  {
    id: 'mediaStats',
    label: 'Statistik media',
    description: 'Hitung foto, video, stiker, dan voice note.',
  },
  {
    id: 'mediaCollage',
    label: 'Galeri kenangan',
    description: 'Kolase foto dan video dari export ZIP.',
    requiresMedia: true,
  },
  {
    id: 'streak',
    label: 'Streak & jeda',
    description: 'Streak harian terpanjang dan jeda diam terlama.',
  },
  {
    id: 'dynamics',
    label: 'Dinamika balas',
    description: 'Pembuka obrolan, respon tercepat, pesan terpanjang.',
  },
  {
    id: 'awards',
    label: 'Chat awards',
    description: 'Penghargaan lucu untuk kebiasaan chat kalian.',
    relatedAwardIds: ['sticker', 'vn'],
  },
  {
    id: 'summary',
    label: 'Penutup',
    description: 'Ringkasan angka utama dan tombol bagikan.',
    required: true,
  },
];

export interface MediaDef {
  type: MediaType;
  label: string;
  description: string;
  /** Award ids that depend on this media type being counted. */
  relatedAwardIds?: string[];
}

export const MEDIA_TYPES: MediaDef[] = [
  { type: 'image', label: 'Foto', description: 'Foto yang dikirim di chat.' },
  { type: 'video', label: 'Video', description: 'Video dan klip pendek.' },
  {
    type: 'sticker',
    label: 'Stiker',
    description: 'Jumlah stiker dan siapa yang paling sering kirim.',
    relatedAwardIds: ['sticker'],
  },
  {
    type: 'voice_note',
    label: 'Voice note',
    description: 'Pesan suara dan siapa yang paling rajin.',
    relatedAwardIds: ['vn'],
  },
  { type: 'document', label: 'Dokumen', description: 'File dan dokumen yang dilampirkan.' },
  { type: 'gif', label: 'GIF', description: 'GIF yang terkirim di chat.' },
];

export interface WrappedOptions {
  slides: Record<SlideId, boolean>;
  media: Record<MediaType, boolean>;
  /** Auto-advance duration per slide, in milliseconds. */
  slideDurationMs: number;
}

const ALL_MEDIA: MediaType[] = [
  'image',
  'video',
  'sticker',
  'voice_note',
  'document',
  'gif',
  'unknown_media',
];

export const DEFAULT_OPTIONS: WrappedOptions = {
  slides: SLIDES.reduce(
    (acc, slide) => ({ ...acc, [slide.id]: true }),
    {} as Record<SlideId, boolean>
  ),
  media: ALL_MEDIA.reduce(
    (acc, type) => ({ ...acc, [type]: true }),
    {} as Record<MediaType, boolean>
  ),
  slideDurationMs: 6000,
};

const STORAGE_KEY = 'chat-wrapped:options:v1';

export function loadOptions(): WrappedOptions {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_OPTIONS;
    const parsed = JSON.parse(raw) as Partial<WrappedOptions>;
    return {
      slides: { ...DEFAULT_OPTIONS.slides, ...(parsed.slides ?? {}) },
      media: { ...DEFAULT_OPTIONS.media, ...(parsed.media ?? {}) },
      slideDurationMs:
        typeof parsed.slideDurationMs === 'number' && parsed.slideDurationMs >= 3000
          ? parsed.slideDurationMs
          : DEFAULT_OPTIONS.slideDurationMs,
    };
  } catch {
    return DEFAULT_OPTIONS;
  }
}

export function saveOptions(options: WrappedOptions): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
  } catch {
    // Storage can be blocked (private mode). The picker still works for this session.
  }
}

export function hasPlayableMedia(mediaUrls: Record<string, string>): boolean {
  return Object.keys(mediaUrls).length > 0;
}

export function activeSlideDefs(
  options: WrappedOptions,
  mediaAvailable: boolean
): SlideDef[] {
  return SLIDES.filter((slide) => {
    if (slide.requiresMedia && !mediaAvailable) return false;
    if (slide.required) return true;
    return options.slides[slide.id] !== false;
  });
}

export function enabledMediaTypes(options: WrappedOptions): MediaType[] {
  return (Object.keys(options.media) as MediaType[]).filter(
    (type) => options.media[type] !== false
  );
}
