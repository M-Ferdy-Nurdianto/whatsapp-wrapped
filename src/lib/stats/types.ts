export interface SenderCount {
  sender: string;
  count: number;
  percentage: number;
}

export interface WordCount {
  word: string;
  count: number;
}

export interface EmojiCount {
  emoji: string;
  count: number;
}

export interface SenderEmojiStat {
  sender: string;
  total: number;
  topEmojis: EmojiCount[];
}

export interface MediaTypeStat {
  total: number;
  topSender: string | null;
  topSenderCount: number;
}

export interface MediaStats {
  image: MediaTypeStat;
  video: MediaTypeStat;
  sticker: MediaTypeStat;
  voice_note: MediaTypeStat;
  document: MediaTypeStat;
  gif: MediaTypeStat;
  totalMedia: number;
}

export interface ReplyTimeStat {
  sender: string;
  avgMinutes: number;
  replyCount: number;
}

export interface Award {
  id: string;
  title: string;
  emoji: string;
  winner: string;
  description: string;
  statLabel: string;
}

export interface ChatStats {
  chatName: string;
  periodLabel: string;
  isGroup: boolean;
  participantCount: number;
  totalMessages: number;
  totalWords: number;
  activeDays: number;
  firstMessageDate: number;
  lastMessageDate: number;
  durationDays: number;

  leaderboard: SenderCount[];

  hourlyCounts: number[]; // length 24
  peakHour: number;
  peakHourLabel: string;
  weekdayCounts: number[]; // 0=Minggu .. 6=Sabtu
  peakWeekday: string;

  busiestDate: {
    dateStr: string;
    displayDate: string;
    count: number;
  };

  topWords: WordCount[];

  topEmojis: EmojiCount[];
  totalEmojis: number;
  emojisBySender: SenderEmojiStat[];

  laughterTotal: number;
  laughterBySender: SenderCount[];

  mediaStats: MediaStats;
  highlightMediaFilenames: string[];

  longestStreak: {
    days: number;
    startDate: string;
    endDate: string;
  };

  conversationStarters: SenderCount[];
  replyTimes: ReplyTimeStat[];
  fastestResponder: ReplyTimeStat | null;
  slowestResponder: ReplyTimeStat | null;

  longestSilence: {
    durationHours: number;
    fromDate: string;
    toDate: string;
  };

  longestMessage: {
    sender: string;
    preview: string;
    charCount: number;
    wordCount: number;
    dateStr: string;
  } | null;

  missedCalls: {
    voice: number;
    video: number;
    total: number;
  };

  awards: Award[];
}
