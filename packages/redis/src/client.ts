import Redis from "ioredis";

export interface RedisConfig {
  url?: string;
  host?: string;
  port?: number;
  password?: string;
  keyPrefix?: string;
  sentinels?: { host: string; port: number }[];
  name?: string;
  enableTls?: boolean;
  maxRetriesPerRequest?: number;
  retryStrategy?: (times: number) => number | null;
}

function createRetryStrategy(times: number): number | null {
  if (times > 10) return null;
  return Math.min(times * 100, 3000);
}

export function createRedisClient(config?: RedisConfig): Redis {
  if (config?.url) {
    return new Redis(config.url, {
      maxRetriesPerRequest: config.maxRetriesPerRequest ?? 3,
      retryStrategy: config.retryStrategy ?? createRetryStrategy,
      keyPrefix: config.keyPrefix,
      tls: config.enableTls ? {} : undefined,
    });
  }

  if (config?.sentinels && config.sentinels.length > 0) {
    return new Redis({
      sentinels: config.sentinels,
      name: config.name ?? "mymaster",
      password: config.password,
      maxRetriesPerRequest: config.maxRetriesPerRequest ?? 3,
      retryStrategy: config.retryStrategy ?? createRetryStrategy,
      keyPrefix: config.keyPrefix,
      tls: config.enableTls ? {} : undefined,
    });
  }

  return new Redis({
    host: config?.host ?? "localhost",
    port: config?.port ?? 6379,
    password: config?.password,
    maxRetriesPerRequest: config?.maxRetriesPerRequest ?? 3,
    retryStrategy: config?.retryStrategy ?? createRetryStrategy,
    keyPrefix: config?.keyPrefix,
    tls: config?.enableTls ? {} : undefined,
  });
}

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

export function getRedisClient(): Redis {
  if (!globalForRedis.redis) {
    const redisUrl = process.env.REDIS_URL;
    if (redisUrl) {
      globalForRedis.redis = createRedisClient({
        url: redisUrl,
        enableTls: redisUrl.startsWith("rediss://"),
      });
    } else {
      globalForRedis.redis = createRedisClient();
    }
  }
  return globalForRedis.redis;
}

export { Redis };
