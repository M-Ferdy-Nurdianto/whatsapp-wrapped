export type ThemeId = 'ink' | 'paper' | 'signal' | 'dusk';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  swatch: string;
  isLight: boolean;
  /**
   * One flat colour per slide. Deliberately solid blocks, not full-page
   * gradients: the colour change marks a new chapter instead of decorating.
   */
  backgrounds: string[];
}

const INK = [
  'bg-[#0B0F0E]',
  'bg-[#101816]',
  'bg-[#0D1211]',
  'bg-[#12100D]',
  'bg-[#0E1214]',
  'bg-[#120F12]',
  'bg-[#0A1410]',
  'bg-[#141210]',
  'bg-[#0C1113]',
  'bg-[#111014]',
  'bg-[#0B1311]',
  'bg-[#131110]',
  'bg-[#0A0D0C]',
];

const PAPER = [
  'bg-[#F5F1E6]',
  'bg-[#EFE9D9]',
  'bg-[#F7F3EA]',
  'bg-[#EDE6D6]',
  'bg-[#F3EEE0]',
  'bg-[#F0EADA]',
  'bg-[#F6F2E7]',
  'bg-[#ECE7D8]',
  'bg-[#F4EFE2]',
  'bg-[#EEE8D8]',
  'bg-[#F5F0E4]',
  'bg-[#EFE9DA]',
  'bg-[#F7F3EA]',
];

const SIGNAL = [
  'bg-[#0E3B24]',
  'bg-[#12492D]',
  'bg-[#0B3320]',
  'bg-[#155438]',
  'bg-[#0F4029]',
  'bg-[#124A31]',
  'bg-[#0C3623]',
  'bg-[#17512F]',
  'bg-[#0D3D26]',
  'bg-[#14452C]',
  'bg-[#0B3120]',
  'bg-[#134E34]',
  'bg-[#0A2B1C]',
];

const DUSK = [
  'bg-[#1D131C]',
  'bg-[#241621]',
  'bg-[#1A1526]',
  'bg-[#2A1720]',
  'bg-[#1F1420]',
  'bg-[#261626]',
  'bg-[#1C1424]',
  'bg-[#2B1A1E]',
  'bg-[#1A1220]',
  'bg-[#241523]',
  'bg-[#1D1428]',
  'bg-[#28161C]',
  'bg-[#171018]',
];

export const THEMES: Record<ThemeId, ThemeConfig> = {
  ink: {
    id: 'ink',
    name: 'Tinta',
    description: 'Hitam kehijauan dengan aksen signal green.',
    swatch: 'bg-[#0B0F0E] border-[#25D366]',
    isLight: false,
    backgrounds: INK,
  },
  paper: {
    id: 'paper',
    name: 'Kertas',
    description: 'Krem hangat, seperti halaman buku catatan.',
    swatch: 'bg-[#F5F1E6] border-[#0B0F0E]',
    isLight: true,
    backgrounds: PAPER,
  },
  signal: {
    id: 'signal',
    name: 'Signal',
    description: 'Hijau pekat untuk yang suka kontras tegas.',
    swatch: 'bg-[#0E3B24] border-[#25D366]',
    isLight: false,
    backgrounds: SIGNAL,
  },
  dusk: {
    id: 'dusk',
    name: 'Senja',
    description: 'Ungu gelap dan marun untuk cerita malam.',
    swatch: 'bg-[#1D131C] border-[#F0B24A]',
    isLight: false,
    backgrounds: DUSK,
  },
};
