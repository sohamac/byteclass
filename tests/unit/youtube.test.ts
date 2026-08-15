import { describe, it, expect } from 'vitest';
import {
  formatTranscriptForAI,
  estimateDuration,
} from '@/lib/youtube';
import type { TranscriptSegment } from '@/lib/youtube';

describe('YouTube Utilities', () => {
  describe('formatTranscriptForAI()', () => {
    it('should format segments with timestamps', () => {
      const segments: TranscriptSegment[] = [
        { text: 'Hello world', offset: 0, duration: 3 },
        { text: 'Welcome to the course', offset: 5, duration: 4 },
        { text: 'Today we learn', offset: 72, duration: 3 },
      ];

      const result = formatTranscriptForAI(segments);
      expect(result).toContain('[0:00] Hello world');
      expect(result).toContain('[0:05] Welcome to the course');
      expect(result).toContain('[1:12] Today we learn');
    });

    it('should handle empty segments', () => {
      const result = formatTranscriptForAI([]);
      expect(result).toBe('');
    });
  });

  describe('estimateDuration()', () => {
    it('should calculate duration from last segment', () => {
      const segments: TranscriptSegment[] = [
        { text: 'A', offset: 0, duration: 5 },
        { text: 'B', offset: 60, duration: 10 },
        { text: 'C', offset: 300, duration: 15 },
      ];

      expect(estimateDuration(segments)).toBe(315);
    });

    it('should return 0 for empty segments', () => {
      expect(estimateDuration([])).toBe(0);
    });
  });
});
