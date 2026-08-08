import { createRedisClient, createSessionStore, createRateLimiter } from "@uvacas/redis";

let redisClient: ReturnType<typeof createRedisClient>;

export function getRedis() {
  if (!redisClient) {
    redisClient = createRedisClient();
  }
  return redisClient;
}

export function getSessionStore() {
  return createSessionStore(getRedis());
}

export function getRateLimiter() {
  return createRateLimiter(getRedis());
}
