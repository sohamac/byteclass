import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { env } from './env';

let ratelimit: Ratelimit | null = null;

if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
  ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(10, '1 m'),
    analytics: true,
    prefix: 'byteclass_ratelimit',
  });
} else if (process.env.NODE_ENV === 'development') {
  console.warn('⚠️  Redis not configured. Rate limiting is disabled in development.');
  ratelimit = {
    limit: async () => ({ success: true, limit: 10, remaining: 10, reset: 0 }),
  } as unknown as Ratelimit;
}

export { ratelimit };

export async function checkRateLimit(
  identifier: string
): Promise<{ allowed: boolean; remaining?: number }> {
  if (!ratelimit) {
    return { allowed: true };
  }

  try {
    const { success, remaining } = await ratelimit.limit(identifier);
    return { allowed: success, remaining };
  } catch (error) {
    console.error('[RateLimit Error]', error);
    return { allowed: true };
  }
}
