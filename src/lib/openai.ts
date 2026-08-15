import OpenAI from 'openai';
import { env } from './env';

/**
 * Singleton OpenAI client.
 * Initialized once and reused across the application.
 */
export const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
  timeout: 30000, // 30 seconds
  maxRetries: 2,
});
