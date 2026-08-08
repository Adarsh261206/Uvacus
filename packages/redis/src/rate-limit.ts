import type { Redis } from "ioredis";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  reset: number;
  total: number;
}

export function createRateLimiter(redis: Redis) {
  async function fixedWindow(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, windowSeconds);
    }
    const ttl = await redis.ttl(key);
    const reset =
      ttl > 0 ? Math.floor(Date.now() / 1000) + ttl : Math.floor(Date.now() / 1000) + windowSeconds;

    return {
      allowed: current <= limit,
      remaining: Math.max(0, limit - current),
      reset,
      total: limit,
    };
  }

  async function slidingWindow(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - windowSeconds * 1000;

    await redis.zremrangebyscore(key, 0, windowStart);
    await redis.zadd(key, now, `${now}:${Math.random()}`);
    await redis.expire(key, windowSeconds);

    const count = await redis.zcard(key);
    const oldest = await redis.zrange(key, 0, 0, "WITHSCORES");
    const oldestScore = oldest.length >= 2 ? oldest[1] : undefined;
    const reset =
      oldestScore !== undefined
        ? Math.floor((parseInt(oldestScore, 10) + windowSeconds * 1000) / 1000)
        : Math.floor(now / 1000) + windowSeconds;

    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      reset,
      total: limit,
    };
  }

  return {
    fixedWindow,
    slidingWindow,
  };
}

export type RateLimiter = ReturnType<typeof createRateLimiter>;
