import type { MediaType, ParsedMessage } from '../parser/types';
import { STOPWORDS } from './stopwords';
import type {
  Award,
  ChatStats,
  EmojiCount,
  MediaStats,
  MediaTypeStat,
  ReplyTimeStat,
  SenderCount,
} from './types';

const WEEKDAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const URL_REGEX = /https?:\/\/\S+|www\.\S+/gi;
const EMOJI_REGEX = /\p{Extended_Pictographic}(?:\u200d\p{Extended_Pictographic}|\ufe0f)*/gu;
const LAUGHTER_REGEX = /\b(?:(?:wk){2,}w*|(?:ha){2,}h*|(?:he){2,}h*|(?:hi){2,}h*|lol+|lmao+|xixi+|awok+w*k*|kwkw+)\b/gi;

function toDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
}

function getPeakHourLabel(hour: number): string {
  if (hour >= 0 && hour < 5) return 'Kelelawar Malam (Night Owl) 🦉';
  if (hour >= 5 && hour < 9) return 'Si Paling Pagi (Early Bird) 🌅';
  if (hour >= 9 && hour < 15) return 'Pejuang Siang Bolong ☀️';
  if (hour >= 15 && hour < 19) return 'Anak Senja & Sore ☕';
  return 'Tim Begadang Santai 🌙';
}

function sortCounts(map: Map<string, number>, total: number, limit?: number): SenderCount[] {
  const arr = Array.from(map.entries())
    .map(([sender, count]) => ({
      sender,
      count,
      percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count);
  return limit ? arr.slice(0, limit) : arr;
}

export function computeChatStats(
  messages: ParsedMessage[],
  chatName = 'Chat WhatsApp',
  periodLabel = 'Semua Waktu'
): ChatStats {
  if (messages.length === 0) {
    const emptyMedia: MediaTypeStat = { total: 0, topSender: null, topSenderCount: 0 };
    return {
      chatName,
      periodLabel,
      isGroup: false,
      participantCount: 0,
      totalMessages: 0,
      totalWords: 0,
      activeDays: 0,
      firstMessageDate: 0,
      lastMessageDate: 0,
      durationDays: 0,
      leaderboard: [],
      hourlyCounts: new Array(24).fill(0),
      peakHour: 0,
      peakHourLabel: 'Belum ada data',
      weekdayCounts: new Array(7).fill(0),
      peakWeekday: '-',
      busiestDate: { dateStr: '-', displayDate: '-', count: 0 },
      topWords: [],
      topEmojis: [],
      totalEmojis: 0,
      emojisBySender: [],
      laughterTotal: 0,
      laughterBySender: [],
      mediaStats: {
        image: emptyMedia,
        video: emptyMedia,
        sticker: emptyMedia,
        voice_note: emptyMedia,
        document: emptyMedia,
        gif: emptyMedia,
        totalMedia: 0,
      },
      highlightMediaFilenames: [],
      longestStreak: { days: 0, startDate: '-', endDate: '-' },
      conversationStarters: [],
      replyTimes: [],
      fastestResponder: null,
      slowestResponder: null,
      longestSilence: { durationHours: 0, fromDate: '-', toDate: '-' },
      longestMessage: null,
      missedCalls: { voice: 0, video: 0, total: 0 },
      awards: [],
    };
  }

  const sorted = [...messages].sort((a, b) => a.timestamp - b.timestamp);
  const senderCounts = new Map<string, number>();
  const hourlyCounts = new Array(24).fill(0);
  const weekdayCounts = new Array(7).fill(0);
  const dailyCounts = new Map<string, number>();
  const wordCounts = new Map<string, number>();
  const emojiCounts = new Map<string, number>();
  const senderEmojiCounts = new Map<string, Map<string, number>>();
  const senderEmojiTotals = new Map<string, number>();
  const laughterBySenderMap = new Map<string, number>();
  const nightOwlCounts = new Map<string, number>();
  const starterCounts = new Map<string, number>();

  const mediaByType: Record<MediaType, Map<string, number>> = {
    image: new Map(),
    video: new Map(),
    sticker: new Map(),
    voice_note: new Map(),
    document: new Map(),
    gif: new Map(),
    unknown_media: new Map(),
  };

  const replySum = new Map<string, number>();
  const replyCount = new Map<string, number>();

  let totalWords = 0;
  let totalEmojis = 0;
  let laughterTotal = 0;
  let missedVoice = 0;
  let missedVideo = 0;

  let longestMsg: ParsedMessage | null = null;
  let longestMsgWords = 0;

  let longestSilenceMs = 0;
  let silenceFromTs = sorted[0].timestamp;
  let silenceToTs = sorted[0].timestamp;

  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

  for (let i = 0; i < sorted.length; i++) {
    const msg = sorted[i];
    const date = new Date(msg.timestamp);
    const hour = date.getHours();
    const weekday = date.getDay();
    const dateKey = toDateKey(msg.timestamp);

    senderCounts.set(msg.sender, (senderCounts.get(msg.sender) || 0) + 1);
    hourlyCounts[hour]++;
    weekdayCounts[weekday]++;
    dailyCounts.set(dateKey, (dailyCounts.get(dateKey) || 0) + 1);

    if (hour >= 0 && hour < 4) {
      nightOwlCounts.set(msg.sender, (nightOwlCounts.get(msg.sender) || 0) + 1);
    }

    if (msg.isMissedCall) {
      if (msg.missedCallType === 'voice') missedVoice++;
      if (msg.missedCallType === 'video') missedVideo++;
    }

    if (msg.isMedia && msg.mediaType) {
      const mMap = mediaByType[msg.mediaType];
      mMap.set(msg.sender, (mMap.get(msg.sender) || 0) + 1);
    }

    // Text analysis (skip pure media/call markers)
    if (!msg.isMedia && !msg.isMissedCall) {
      const cleanText = msg.content.replace(URL_REGEX, ' ');

      // Emojis
      const emojis = cleanText.match(EMOJI_REGEX);
      if (emojis) {
        totalEmojis += emojis.length;
        senderEmojiTotals.set(msg.sender, (senderEmojiTotals.get(msg.sender) || 0) + emojis.length);
        let sMap = senderEmojiCounts.get(msg.sender);
        if (!sMap) {
          sMap = new Map();
          senderEmojiCounts.set(msg.sender, sMap);
        }
        for (const em of emojis) {
          emojiCounts.set(em, (emojiCounts.get(em) || 0) + 1);
          sMap.set(em, (sMap.get(em) || 0) + 1);
        }
      }

      // Laughter
      const laughs = cleanText.match(LAUGHTER_REGEX);
      if (laughs) {
        laughterTotal += laughs.length;
        laughterBySenderMap.set(msg.sender, (laughterBySenderMap.get(msg.sender) || 0) + laughs.length);
      }

      // Words
      const rawWords = cleanText
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2);

      totalWords += rawWords.length;

      if (!longestMsg || msg.content.length > longestMsg.content.length) {
        longestMsg = msg;
        longestMsgWords = rawWords.length;
      }

      for (const w of rawWords) {
        if (!STOPWORDS.has(w) && !/^\d+$/.test(w)) {
          wordCounts.set(w, (wordCounts.get(w) || 0) + 1);
        }
      }
    }

    // Gaps, starters, reply times
    if (i === 0) {
      starterCounts.set(msg.sender, 1);
    } else {
      const prev = sorted[i - 1];
      const gap = msg.timestamp - prev.timestamp;

      if (gap > longestSilenceMs) {
        longestSilenceMs = gap;
        silenceFromTs = prev.timestamp;
        silenceToTs = msg.timestamp;
      }

      if (gap > SIX_HOURS_MS) {
        starterCounts.set(msg.sender, (starterCounts.get(msg.sender) || 0) + 1);
      }

      if (msg.sender !== prev.sender && gap > 0 && gap <= TWELVE_HOURS_MS) {
        replySum.set(msg.sender, (replySum.get(msg.sender) || 0) + gap);
        replyCount.set(msg.sender, (replyCount.get(msg.sender) || 0) + 1);
      }
    }
  }

  const participants = Array.from(senderCounts.keys());
  const isGroup = participants.length > 2;
  const leaderboard = sortCounts(senderCounts, sorted.length, isGroup ? 10 : undefined);

  // Peak hour & weekday
  let peakHour = 0;
  for (let h = 1; h < 24; h++) {
    if (hourlyCounts[h] > hourlyCounts[peakHour]) peakHour = h;
  }
  let peakWeekdayIdx = 0;
  for (let w = 1; w < 7; w++) {
    if (weekdayCounts[w] > weekdayCounts[peakWeekdayIdx]) peakWeekdayIdx = w;
  }

  // Busiest date
  let busiestDateStr = '';
  let busiestCount = 0;
  for (const [dStr, cnt] of dailyCounts.entries()) {
    if (cnt > busiestCount) {
      busiestCount = cnt;
      busiestDateStr = dStr;
    }
  }

  // Highlight media from busiest day (fallback to any media)
  const highlightMediaFilenames: string[] = [];
  for (const msg of sorted) {
    if (
      msg.mediaFilename &&
      (msg.mediaType === 'image' || msg.mediaType === 'video') &&
      toDateKey(msg.timestamp) === busiestDateStr
    ) {
      highlightMediaFilenames.push(msg.mediaFilename);
    }
  }
  if (highlightMediaFilenames.length < 6) {
    for (const msg of sorted) {
      if (
        msg.mediaFilename &&
        (msg.mediaType === 'image' || msg.mediaType === 'video') &&
        !highlightMediaFilenames.includes(msg.mediaFilename)
      ) {
        highlightMediaFilenames.push(msg.mediaFilename);
        if (highlightMediaFilenames.length >= 9) break;
      }
    }
  }

  // Longest streak
  const sortedDateKeys = Array.from(dailyCounts.keys()).sort();
  let bestStreak = 0;
  let bestStart = sortedDateKeys[0] || '-';
  let bestEnd = sortedDateKeys[0] || '-';
  let curStreak = 0;
  let curStart = sortedDateKeys[0] || '-';

  for (let i = 0; i < sortedDateKeys.length; i++) {
    if (i === 0) {
      curStreak = 1;
      curStart = sortedDateKeys[0];
    } else {
      const prevD = new Date(sortedDateKeys[i - 1] + 'T00:00:00');
      const curD = new Date(sortedDateKeys[i] + 'T00:00:00');
      const diffDays = Math.round((curD.getTime() - prevD.getTime()) / (24 * 60 * 60 * 1000));
      if (diffDays === 1) {
        curStreak++;
      } else {
        curStreak = 1;
        curStart = sortedDateKeys[i];
      }
    }
    if (curStreak > bestStreak) {
      bestStreak = curStreak;
      bestStart = curStart;
      bestEnd = sortedDateKeys[i];
    }
  }

  // Top words & emojis
  const topWords = Array.from(wordCounts.entries())
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const topEmojis: EmojiCount[] = Array.from(emojiCounts.entries())
    .map(([emoji, count]) => ({ emoji, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const emojisBySender = Array.from(senderEmojiTotals.entries())
    .map(([sender, total]) => {
      const sMap = senderEmojiCounts.get(sender) || new Map();
      const top = Array.from(sMap.entries())
        .map(([emoji, count]) => ({ emoji, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);
      return { sender, total, topEmojis: top };
    })
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  // Media stats helper
  const buildMediaTypeStat = (type: MediaType): MediaTypeStat => {
    const map = mediaByType[type];
    let total = 0;
    let topSender: string | null = null;
    let topSenderCount = 0;
    for (const [s, c] of map.entries()) {
      total += c;
      if (c > topSenderCount) {
        topSenderCount = c;
        topSender = s;
      }
    }
    return { total, topSender, topSenderCount };
  };

  const imgStat = buildMediaTypeStat('image');
  const vidStat = buildMediaTypeStat('video');
  const stkStat = buildMediaTypeStat('sticker');
  const vnStat = buildMediaTypeStat('voice_note');
  const docStat = buildMediaTypeStat('document');
  const gifStat = buildMediaTypeStat('gif');
  const totalMedia =
    imgStat.total +
    vidStat.total +
    stkStat.total +
    vnStat.total +
    docStat.total +
    gifStat.total +
    buildMediaTypeStat('unknown_media').total;

  const mediaStats: MediaStats = {
    image: imgStat,
    video: vidStat,
    sticker: stkStat,
    voice_note: vnStat,
    document: docStat,
    gif: gifStat,
    totalMedia,
  };

  // Reply times
  const replyTimes: ReplyTimeStat[] = Array.from(replyCount.entries())
    .map(([sender, cnt]) => ({
      sender,
      avgMinutes: Math.round((replySum.get(sender)! / cnt / 60000) * 10) / 10,
      replyCount: cnt,
    }))
    .sort((a, b) => a.avgMinutes - b.avgMinutes);

  const fastestResponder = replyTimes.length > 0 ? replyTimes[0] : null;
  const slowestResponder = replyTimes.length > 1 ? replyTimes[replyTimes.length - 1] : null;

  // Awards
  const awards: Award[] = [];
  if (leaderboard[0]) {
    awards.push({
      id: 'cerewet',
      title: 'Si Paling Cerewet',
      emoji: '🗣️',
      winner: leaderboard[0].sender,
      description: 'Ngetik tanpa henti, jari udah kayak mesin tik.',
      statLabel: `${leaderboard[0].count.toLocaleString('id-ID')} pesan`,
    });
  }
  if (stkStat.topSender) {
    awards.push({
      id: 'sticker',
      title: 'Raja Sticker',
      emoji: '🎭',
      winner: stkStat.topSender,
      description: 'Ngomong pakai kata-kata? Nggak level, stiker aja.',
      statLabel: `${stkStat.topSenderCount.toLocaleString('id-ID')} stiker`,
    });
  }
  if (slowestResponder) {
    awards.push({
      id: 'ghosting',
      title: 'Tukang Ghosting',
      emoji: '👻',
      winner: slowestResponder.sender,
      description: 'Balesnya nunggu mood atau nunggu lebaran?',
      statLabel: `Rata-rata ${slowestResponder.avgMinutes} menit`,
    });
  }
  if (vnStat.topSender) {
    awards.push({
      id: 'vn',
      title: 'Penyebar Voice Note',
      emoji: '🎙️',
      winner: vnStat.topSender,
      description: 'Bikin podcast pribadi di dalam ruang chat.',
      statLabel: `${vnStat.topSenderCount.toLocaleString('id-ID')} voice note`,
    });
  }
  const topNightOwl = sortCounts(nightOwlCounts, sorted.length, 1)[0];
  if (topNightOwl && topNightOwl.count > 0) {
    awards.push({
      id: 'night_owl',
      title: 'Kelelawar Malam',
      emoji: '🦇',
      winner: topNightOwl.sender,
      description: 'Jam 00.00–04.00 bukannya tidur malah masih online.',
      statLabel: `${topNightOwl.count.toLocaleString('id-ID')} pesan tengah malam`,
    });
  }
  const topLaugher = sortCounts(laughterBySenderMap, laughterTotal, 1)[0];
  if (topLaugher && topLaugher.count > 0) {
    awards.push({
      id: 'ketawa',
      title: 'Si Paling Ketawa',
      emoji: '🤣',
      winner: topLaugher.sender,
      description: 'Apa aja diketawain, hidupnya penuh kebahagiaan.',
      statLabel: `${topLaugher.count.toLocaleString('id-ID')}x tawa`,
    });
  }
  if (fastestResponder) {
    awards.push({
      id: 'fast',
      title: 'Fast Responder',
      emoji: '⚡',
      winner: fastestResponder.sender,
      description: 'Notif baru bunyi, balesan udah meluncur.',
      statLabel: `Rata-rata ${fastestResponder.avgMinutes} menit`,
    });
  }

  const firstTs = sorted[0].timestamp;
  const lastTs = sorted[sorted.length - 1].timestamp;
  const durationDays = Math.max(1, Math.ceil((lastTs - firstTs) / (24 * 60 * 60 * 1000)));

  return {
    chatName,
    periodLabel,
    isGroup,
    participantCount: participants.length,
    totalMessages: sorted.length,
    totalWords,
    activeDays: dailyCounts.size,
    firstMessageDate: firstTs,
    lastMessageDate: lastTs,
    durationDays,
    leaderboard,
    hourlyCounts,
    peakHour,
    peakHourLabel: getPeakHourLabel(peakHour),
    weekdayCounts,
    peakWeekday: WEEKDAY_NAMES[peakWeekdayIdx],
    busiestDate: {
      dateStr: busiestDateStr,
      displayDate: busiestDateStr ? formatDisplayDate(busiestDateStr) : '-',
      count: busiestCount,
    },
    topWords,
    topEmojis,
    totalEmojis,
    emojisBySender,
    laughterTotal,
    laughterBySender: sortCounts(laughterBySenderMap, laughterTotal, isGroup ? 10 : undefined),
    mediaStats,
    highlightMediaFilenames: highlightMediaFilenames.slice(0, 9),
    longestStreak: {
      days: bestStreak,
      startDate: bestStart !== '-' ? formatDisplayDate(bestStart) : '-',
      endDate: bestEnd !== '-' ? formatDisplayDate(bestEnd) : '-',
    },
    conversationStarters: sortCounts(starterCounts, sorted.length, isGroup ? 10 : undefined),
    replyTimes,
    fastestResponder,
    slowestResponder,
    longestSilence: {
      durationHours: Math.round((longestSilenceMs / (60 * 60 * 1000)) * 10) / 10,
      fromDate: formatDisplayDate(toDateKey(silenceFromTs)),
      toDate: formatDisplayDate(toDateKey(silenceToTs)),
    },
    longestMessage: longestMsg
      ? {
          sender: longestMsg.sender,
          preview:
            longestMsg.content.length > 220
              ? longestMsg.content.slice(0, 220) + '...'
              : longestMsg.content,
          charCount: longestMsg.content.length,
          wordCount: longestMsgWords,
          dateStr: formatDisplayDate(toDateKey(longestMsg.timestamp)),
        }
      : null,
    missedCalls: {
      voice: missedVoice,
      video: missedVideo,
      total: missedVoice + missedVideo,
    },
    awards,
  };
}
