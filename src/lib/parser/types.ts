export type MediaType =
  | 'image'
  | 'video'
  | 'sticker'
  | 'gif'
  | 'voice_note'
  | 'document'
  | 'unknown_media';

export interface ParsedMessage {
  id: number;
  timestamp: number; // epoch ms
  sender: string;
  content: string;
  isMedia: boolean;
  mediaType?: MediaType;
  mediaFilename?: string;
  isMissedCall?: boolean;
  missedCallType?: 'voice' | 'video';
}

export interface ParseResult {
  messages: ParsedMessage[];
  chatName: string;
  participants: string[];
  availableYears: number[];
  dateFormatDetected: 'DD/MM' | 'MM/DD';
  totalRawLines: number;
  skippedSystemMessages: number;
}
