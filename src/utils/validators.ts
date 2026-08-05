import { z } from 'zod';

export const youtubeIdSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9_-]{11}$/,
    'Invalid YouTube video ID. Must be exactly 11 characters.'
  );

export const youtubeUrlSchema = z
  .string()
  .url()
  .refine(
    (url) => {
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
      ];
      return patterns.some((p) => p.test(url));
    },
    { message: 'Invalid YouTube URL' }
  )
  .transform((url) => {
    const match = url.match(/([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : url;
  });

export const createVideoSchema = z.object({
  youtubeUrl: youtubeUrlSchema,
});

export const submitAnswerSchema = z.object({
  videoId: z.string().cuid(),
  chunkIndex: z.number().int().min(0),
  selectedIndex: z.number().int().min(0).max(3),
});

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export type CreateVideoInput = z.infer<typeof createVideoSchema>;
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
