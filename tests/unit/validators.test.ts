import { describe, it, expect } from 'vitest';
import {
  youtubeUrlSchema,
  youtubeIdSchema,
  createVideoSchema,
  registerSchema,
} from '@/utils/validators';

describe('Validators', () => {
  describe('youtubeUrlSchema', () => {
    it('should extract ID from standard watch URL', () => {
      const result = youtubeUrlSchema.safeParse(
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
      );
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBe('dQw4w9WgXcQ');
    });

    it('should extract ID from youtu.be short URL', () => {
      const result = youtubeUrlSchema.safeParse('https://youtu.be/dQw4w9WgXcQ');
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBe('dQw4w9WgXcQ');
    });

    it('should extract ID from embed URL', () => {
      const result = youtubeUrlSchema.safeParse(
        'https://www.youtube.com/embed/dQw4w9WgXcQ'
      );
      expect(result.success).toBe(true);
      if (result.success) expect(result.data).toBe('dQw4w9WgXcQ');
    });

    it('should reject non-YouTube URLs', () => {
      const result = youtubeUrlSchema.safeParse('https://vimeo.com/123456');
      expect(result.success).toBe(false);
    });

    it('should reject malformed URLs', () => {
      const result = youtubeUrlSchema.safeParse('not-a-url');
      expect(result.success).toBe(false);
    });
  });

  describe('youtubeIdSchema', () => {
    it('should accept valid 11-char ID', () => {
      const result = youtubeIdSchema.safeParse('dQw4w9WgXcQ');
      expect(result.success).toBe(true);
    });

    it('should reject IDs that are too short', () => {
      const result = youtubeIdSchema.safeParse('short');
      expect(result.success).toBe(false);
    });

    it('should reject IDs with invalid characters', () => {
      const result = youtubeIdSchema.safeParse('dQw4w9WgXc!');
      expect(result.success).toBe(false);
    });
  });

  describe('createVideoSchema', () => {
    it('should accept valid YouTube URL', () => {
      const result = createVideoSchema.safeParse({
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      });
      expect(result.success).toBe(true);
    });

    it('should reject missing URL', () => {
      const result = createVideoSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('should accept valid registration data', () => {
      const result = registerSchema.safeParse({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'securePass123',
      });
      expect(result.success).toBe(true);
    });

    it('should reject short password', () => {
      const result = registerSchema.safeParse({
        name: 'John',
        email: 'john@example.com',
        password: '123',
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid email', () => {
      const result = registerSchema.safeParse({
        name: 'John',
        email: 'not-an-email',
        password: 'securePass123',
      });
      expect(result.success).toBe(false);
    });
  });
});
