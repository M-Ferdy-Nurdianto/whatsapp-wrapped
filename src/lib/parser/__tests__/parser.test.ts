import { describe, expect, it } from 'vitest';
import { parseWhatsAppChat } from '../index';
import { DUMMY_ANDROID_CHAT, DUMMY_IOS_CHAT } from '../../../data/dummyChat';

describe('parseWhatsAppChat', () => {
  it('parses Android format, multi-line, media, and skips system messages', () => {
    const result = parseWhatsAppChat(DUMMY_ANDROID_CHAT, 'Budi & Ani');
    expect(result.dateFormatDetected).toBe('DD/MM');
    expect(result.skippedSystemMessages).toBe(1);
    expect(result.participants).toEqual(['Budi', 'Ani']);
    expect(result.messages.length).toBe(11);

    // Multi-line check
    const multi = result.messages[2];
    expect(multi.content).toContain('lumayan seru sih ternyata');

    // Media checks
    expect(result.messages[3].isMedia).toBe(true);
    expect(result.messages[3].mediaType).toBe('image');
    expect(result.messages[3].mediaFilename).toBe('IMG-20240312-WA0001.jpg');

    expect(result.messages[8].mediaType).toBe('sticker');
    expect(result.messages[9].mediaType).toBe('voice_note');
    expect(result.messages[10].isMissedCall).toBe(true);
    expect(result.messages[10].missedCallType).toBe('voice');
  });

  it('parses iOS format and attached media', () => {
    const result = parseWhatsAppChat(DUMMY_IOS_CHAT, 'Grup Kantor');
    expect(result.participants).toEqual(['Rina', 'Doni', 'Sari']);
    expect(result.messages.length).toBe(4);
    expect(result.messages[2].isMedia).toBe(true);
    expect(result.messages[2].mediaType).toBe('image');
    expect(result.messages[2].mediaFilename).toBe('00000012-PHOTO-2024-03-15-10-17-00.jpg');
  });
});
