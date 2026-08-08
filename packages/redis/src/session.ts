import type { Redis } from "ioredis";

const REFRESH_TOKEN_PREFIX = "refresh_tokens";
const FAILED_LOGIN_PREFIX = "failed_login";
const LOCKOUT_PREFIX = "account_lockout";

export function createSessionStore(redis: Redis) {
  return {
    async storeRefreshToken(userId: string, token: string, ttl: number = 604800): Promise<void> {
      await redis.sadd(`${REFRESH_TOKEN_PREFIX}:${userId}`, token);
      await redis.expire(`${REFRESH_TOKEN_PREFIX}:${userId}`, ttl);
    },

    async validateRefreshToken(userId: string, token: string): Promise<boolean> {
      const result = await redis.sismember(`${REFRESH_TOKEN_PREFIX}:${userId}`, token);
      return result === 1;
    },

    async revokeRefreshToken(userId: string, token: string): Promise<void> {
      await redis.srem(`${REFRESH_TOKEN_PREFIX}:${userId}`, token);
    },

    async revokeAllRefreshTokens(userId: string): Promise<void> {
      await redis.del(`${REFRESH_TOKEN_PREFIX}:${userId}`);
    },

    async countRefreshTokens(userId: string): Promise<number> {
      return redis.scard(`${REFRESH_TOKEN_PREFIX}:${userId}`);
    },

    async incrementFailedLogin(email: string, windowSeconds: number = 900): Promise<number> {
      const attempts = await redis.incr(`${FAILED_LOGIN_PREFIX}:${email}`);
      if (attempts === 1) {
        await redis.expire(`${FAILED_LOGIN_PREFIX}:${email}`, windowSeconds);
      }
      return attempts;
    },

    async getFailedLoginAttempts(email: string): Promise<number> {
      const val = await redis.get(`${FAILED_LOGIN_PREFIX}:${email}`);
      return val ? parseInt(val, 10) : 0;
    },

    async resetFailedLogin(email: string): Promise<void> {
      await redis.del(`${FAILED_LOGIN_PREFIX}:${email}`);
    },

    async lockAccount(email: string, ttlSeconds: number = 900): Promise<void> {
      await redis.setex(`${LOCKOUT_PREFIX}:${email}`, ttlSeconds, "locked");
      await redis.del(`${FAILED_LOGIN_PREFIX}:${email}`);
    },

    async isAccountLocked(email: string): Promise<boolean> {
      const exists = await redis.exists(`${LOCKOUT_PREFIX}:${email}`);
      return exists === 1;
    },

    async getLockoutTtl(email: string): Promise<number> {
      return redis.ttl(`${LOCKOUT_PREFIX}:${email}`);
    },

    async unlockAccount(email: string): Promise<void> {
      await redis.del(`${LOCKOUT_PREFIX}:${email}`);
    },
  };
}

export type SessionStore = ReturnType<typeof createSessionStore>;
