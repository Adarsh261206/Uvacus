import { describe, it, expect, vi, beforeEach } from "vitest";

import { startMeasure, endMeasure, createTimedFetch } from "..";

describe("perf utilities", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Set up performance.now mock
    let time = 0;
    vi.spyOn(performance, "now").mockImplementation(() => {
      time += 100;
      return time;
    });
  });

  it("measures duration between start and end", () => {
    startMeasure("test");
    const duration = endMeasure("test");
    expect(duration).toBeGreaterThanOrEqual(100);
  });

  it("returns null for unknown label", () => {
    const duration = endMeasure("nonexistent");
    expect(duration).toBeNull();
  });

  it("creates a timed fetch", async () => {
    const mockFetch = vi.fn().mockResolvedValue("result");
    const result = await createTimedFetch("test-fetch", mockFetch);
    expect(result).toBe("result");
    expect(mockFetch).toHaveBeenCalledOnce();
  });
});
