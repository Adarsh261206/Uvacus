import { describe, it, expect } from "vitest";

describe("web cache module", () => {
  it("exports expected functions", async () => {
    const mod = await import("../index");
    expect(typeof mod.cacheGet).toBe("function");
    expect(typeof mod.cacheSet).toBe("function");
    expect(typeof mod.cacheFetch).toBe("function");
    expect(typeof mod.invalidateCache).toBe("function");
    expect(typeof mod.invalidateCacheTags).toBe("function");
  });

  it("cacheGet handles missing redis gracefully", async () => {
    const mod = await import("../index");
    const result = await mod.cacheGet("test-key");
    expect(result).toBeNull();
  });
});
