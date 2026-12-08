import type { ChatStats } from '../../lib/stats/types';
import type { MediaType } from '../../lib/parser/types';

export interface SlideProps {
  stats: ChatStats;
  mediaUrls: Record<string, string>;
  isLight: boolean;
  visibleMedia: MediaType[];
  onShare?: () => void;
}
