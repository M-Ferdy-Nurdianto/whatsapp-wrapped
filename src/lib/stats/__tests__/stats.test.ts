import { describe, expect, it } from 'vitest';
import { parseWhatsAppChat } from '../../parser';
import { computeChatStats } from '../index';
import { DUMMY_ANDROID_CHAT } from '../../../data/dummyChat';

describe('computeChatStats', () => {
  it('computes all core statistics accurately from dummy chat', () => {
    const parsed = parseWhatsAppChat(DUMMY_ANDROID_CHAT, 'Budi & Ani');
    const stats = computeChatStats(parsed.messages, 'Budi & Ani', 'Semua Waktu');

    expect(stats.totalMessages).toBe(11);
    expect(stats.activeDays).toBe(3);
    expect(stats.longestStreak.days).toBe(3);
    expect(stats.missedCalls.voice).toBe(1);
    expect(stats.laughterTotal).toBe(2); // Wkwkwk + hehe
    expect(stats.mediaStats.image.total).toBe(1);
    expect(stats.mediaStats.sticker.total).toBe(1);
    expect(stats.mediaStats.voice_note.total).toBe(1);
    expect(stats.awards.length).toBeGreaterThan(0);
    expect(stats.topEmojis.length).toBeGreaterThan(0);
  });
});
