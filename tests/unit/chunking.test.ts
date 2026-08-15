// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { validateChunkCoverage } from '@/utils/chunking';
import type { ProcessedChunk } from '@/utils/chunking';

describe('Chunking Utilities', () => {
  describe('validateChunkCoverage()', () => {
    it('should pass for perfect contiguous chunks', () => {
      const chunks: ProcessedChunk[] = [
        {
          startTime: 0,
          endTime: 60,
          transcript: '...',
          summary: '...',
          questions: [],
        },
        {
          startTime: 60,
          endTime: 120,
          transcript: '...',
          summary: '...',
          questions: [],
        },
      ];

      const result = validateChunkCoverage(chunks, 120);
      expect(result.valid).toBe(true);
      expect(result.issues).toHaveLength(0);
    });

    it('should detect gaps between chunks', () => {
      const chunks: ProcessedChunk[] = [
        {
          startTime: 0,
          endTime: 60,
          transcript: '...',
          summary: '...',
          questions: [],
        },
        {
          startTime: 70,
          endTime: 120,
          transcript: '...',
          summary: '...',
          questions: [],
        },
      ];

      const result = validateChunkCoverage(chunks, 120);
      expect(result.valid).toBe(false);
      expect(result.issues.some((i) => i.includes('Gap'))).toBe(true);
    });

    it('should detect when first chunk does not start at 0', () => {
      const chunks: ProcessedChunk[] = [
        {
          startTime: 5,
          endTime: 60,
          transcript: '...',
          summary: '...',
          questions: [],
        },
      ];

      const result = validateChunkCoverage(chunks, 60);
      expect(result.valid).toBe(false);
      expect(result.issues.some((i) => i.includes('start at 0'))).toBe(true);
    });

    it('should detect missing trailing content', () => {
      const chunks: ProcessedChunk[] = [
        {
          startTime: 0,
          endTime: 60,
          transcript: '...',
          summary: '...',
          questions: [],
        },
      ];

      const result = validateChunkCoverage(chunks, 600);
      expect(result.valid).toBe(false);
      expect(result.issues.some((i) => i.includes('missing'))).toBe(true);
    });

    it('should fail for empty chunks array', () => {
      const result = validateChunkCoverage([], 0);
      expect(result.valid).toBe(false);
      expect(result.issues).toContain('No chunks generated');
    });
  });
});
