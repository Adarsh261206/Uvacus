import type { Redis } from "ioredis";

export class CacheService {
  private readonly redis: Redis;

  constructor(redis: Redis) {
    this.redis = redis;
  }

  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    if (data === null) return null;
    try {
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, tags: string[] = [], ttl: number = 300): Promise<void> {
    const ttlWithJitter = ttl + this.randomJitter(ttl);
    await this.redis.setex(key, ttlWithJitter, JSON.stringify(value));

    if (tags.length > 0) {
      const pipeline = this.redis.pipeline();
      for (const tag of tags) {
        pipeline.sadd(`tag:${tag}`, key);
        pipeline.expire(`tag:${tag}`, ttl * 2);
      }
      await pipeline.exec();
    }
  }

  async invalidateByTag(tag: string): Promise<void> {
    const keys = await this.redis.smembers(`tag:${tag}`);
    if (keys.length > 0) {
      await this.redis.del(...keys);
      await this.redis.del(`tag:${tag}`);
    }
  }

  async invalidateByTags(tags: string[]): Promise<void> {
    await Promise.all(tags.map((tag) => this.invalidateByTag(tag)));
  }

  async delete(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.redis.exists(key);
    return result === 1;
  }

  async getOrSet<T>(
    key: string,
    fetch: () => Promise<T>,
    tags: string[] = [],
    ttl: number = 300,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;

    const value = await fetch();
    await this.set(key, value, tags, ttl);
    return value;
  }

  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    const data = await this.redis.mget(keys);
    return data.map((d) => {
      if (d === null) return null;
      try {
        return JSON.parse(d) as T;
      } catch {
        return null;
      }
    });
  }

  private randomJitter(ttl: number): number {
    return Math.floor(ttl * (Math.random() * 0.2 - 0.1));
  }
}
