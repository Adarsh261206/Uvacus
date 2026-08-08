const measurements = new Map<string, number>();

export function startMeasure(label: string): void {
  if (typeof performance === "undefined") return;
  measurements.set(label, performance.now());
}

export function endMeasure(label: string): number | null {
  if (typeof performance === "undefined") return null;
  const start = measurements.get(label);
  if (start === undefined) return null;
  const duration = performance.now() - start;
  measurements.delete(label);

  if (process.env.NODE_ENV === "development") {
    console.warn(`[Perf] ${label}: ${duration.toFixed(2)}ms`);
  }

  return Math.round(duration);
}

export function createTimedFetch<T>(label: string, fetchFn: () => Promise<T>): Promise<T> {
  const key = `fetch:${label}`;
  startMeasure(key);
  return fetchFn().finally(() => {
    endMeasure(key);
  });
}

export interface WebVitalMetric {
  id: string;
  name: string;
  value: number;
  rating: string;
  delta: number;
  entries: PerformanceEntry[];
  navigationType: string;
}

export function sendToAnalytics(metric: WebVitalMetric): void {
  if (process.env.NODE_ENV !== "production") return;

  try {
    fetch("/api/perf", {
      method: "POST",
      body: JSON.stringify({
        id: metric.id,
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
      }),
      headers: { "Content-Type": "application/json" },
      keepalive: true,
    });
  } catch {
    // Fire-and-forget; failures are non-critical
  }
}
