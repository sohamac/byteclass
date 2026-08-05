import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

describe('Utility Functions', () => {
  describe('cn()', () => {
    it('should merge class names correctly', () => {
      expect(cn('px-2', 'py-1')).toBe('px-2 py-1');
    });

    it('should resolve Tailwind conflicts', () => {
      expect(cn('px-2', 'px-4')).toBe('px-4');
    });

    it('should handle conditional classes', () => {
      const isActive = true;
      expect(cn('base', isActive && 'active')).toBe('base active');
    });
  });
});

describe('Environment Validation', () => {
  it('should have required env vars loaded', () => {
    expect(process.env.DATABASE_URL).toBeDefined();
    expect(process.env.NEXTAUTH_SECRET).toBeDefined();
    expect(process.env.OPENAI_API_KEY).toBeDefined();
  });
});
