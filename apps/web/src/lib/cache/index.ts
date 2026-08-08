import { CacheService, getRedisClient } from "@uvacas/redis";

let cacheInstance: CacheService | null = null;

function getCache(): CacheService {
  if (!cacheInstance) {
    const redis = getRedisClient();
    cacheInstance = new CacheService(redis);
  }
  return cacheInstance;
}

export interface CacheOptions {
  tags?: string[];
  ttl?: number;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    return await getCache().get<T>(key);
  } catch {
    return null;
  }
}

export async function cacheSet<T>(key: string, value: T, options?: CacheOptions): Promise<void> {
  try {
    await getCache().set(key, value, options?.tags, options?.ttl ?? 300);
  } catch {
    // Cache write failures are non-critical
  }
}

export async function cacheFetch<T>(
  key: string,
  fetch: () => Promise<T>,
  options?: CacheOptions,
): Promise<T> {
  try {
    return await getCache().getOrSet(key, fetch, options?.tags, options?.ttl ?? 300);
  } catch {
    return fetch();
  }
}

export async function invalidateCache(tag: string): Promise<void> {
  try {
    await getCache().invalidateByTag(tag);
  } catch {
    // Invalidation failures are non-critical
  }
}

export async function invalidateCacheTags(tags: string[]): Promise<void> {
  try {
    await getCache().invalidateByTags(tags);
  } catch {
    // Invalidation failures are non-critical
  }
}
