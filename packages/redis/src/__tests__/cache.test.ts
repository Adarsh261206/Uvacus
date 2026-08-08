import type { Redis } from "ioredis";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { CacheService } from "../cache.js";

function createMockRedis() {
  const store = new Map<string, string>();
  const tagStore = new Map<string, Set<string>>();

  function addToTagStore(key: string, member: string) {
    const set = tagStore.get(key) ?? new Set();
    set.add(member);
    tagStore.set(key, set);
  }

  return {
    get: vi.fn(async (key: string) => store.get(key) ?? null),
    setex: vi.fn(async (key: string, _ttl: number, value: string) => {
      store.set(key, value);
    }),
    set: vi.fn(),
    del: vi.fn(async (...keys: string[]) => {
      for (const key of keys) {
        store.delete(key);
        tagStore.delete(key);
      }
      return keys.length;
    }),
    exists: vi.fn(async (key: string) => (store.has(key) ? 1 : 0)),
    mget: vi.fn(async (keys: string[]) => keys.map((k) => store.get(k) ?? null)),
    sadd: vi.fn(async (key: string, member: string) => {
      addToTagStore(key, member);
      return 1;
    }),
    smembers: vi.fn(async (key: string) => {
      const set = tagStore.get(key);
      return set ? Array.from(set) : [];
    }),
    expire: vi.fn(),
    pipeline: vi.fn(() => {
      const ops: Array<() => void> = [];
      return {
        sadd: vi.fn((key: string, member: string) => {
          ops.push(() => {
            addToTagStore(key, member);
          });
        }),
        expire: vi.fn(() => {
          ops.push(() => {});
        }),
        exec: vi.fn(async () => {
          for (const op of ops) op();
          return [];
        }),
      };
    }),
  };
}

type MockRedis = ReturnType<typeof createMockRedis>;

describe("CacheService", () => {
  let redis: MockRedis;
  let cache: CacheService;

  beforeEach(() => {
    redis = createMockRedis();
    cache = new CacheService(redis as unknown as Redis);
  });

  it("stores and retrieves values", async () => {
    await cache.set("key1", { hello: "world" });
    const result = await cache.get<{ hello: string }>("key1");
    expect(result).toEqual({ hello: "world" });
  });

  it("returns null for missing keys", async () => {
    const result = await cache.get("nonexistent");
    expect(result).toBeNull();
  });

  it("deletes keys", async () => {
    await cache.set("key1", "value");
    await cache.delete("key1");
    const result = await cache.get("key1");
    expect(result).toBeNull();
  });

  it("checks existence", async () => {
    await cache.set("key1", "value");
    expect(await cache.exists("key1")).toBe(true);
    expect(await cache.exists("nonexistent")).toBe(false);
  });

  it("invalidates by tag", async () => {
    await cache.set("key1", "value1", ["tag1"]);
    await cache.set("key2", "value2", ["tag1"]);

    await cache.invalidateByTag("tag1");

    expect(await cache.get("key1")).toBeNull();
    expect(await cache.get("key2")).toBeNull();
  });

  it("invalidates by multiple tags", async () => {
    await cache.set("key1", "value1", ["tag1"]);
    await cache.set("key2", "value2", ["tag2"]);

    await cache.invalidateByTags(["tag1", "tag2"]);

    expect(await cache.get("key1")).toBeNull();
    expect(await cache.get("key2")).toBeNull();
  });

  it("getOrSet fetches and caches on miss", async () => {
    const fetcher = vi.fn(async () => "computed");
    const result = await cache.getOrSet("key1", fetcher);
    expect(result).toBe("computed");
    expect(fetcher).toHaveBeenCalledOnce();

    const cached = await cache.getOrSet("key1", fetcher);
    expect(cached).toBe("computed");
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("bulk gets multiple keys", async () => {
    await cache.set("a", 1);
    await cache.set("b", 2);
    const results = await cache.mget<number>(["a", "b", "c"]);
    expect(results).toEqual([1, 2, null]);
  });
});
