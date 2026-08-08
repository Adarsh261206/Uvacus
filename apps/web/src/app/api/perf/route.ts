import { NextResponse } from "next/server";

interface PerfMetric {
  id: string;
  name: string;
  value: number;
  label: string;
}

export async function POST(request: Request) {
  try {
    const metric = (await request.json()) as PerfMetric;

    if (process.env.NODE_ENV === "development") {
      console.warn(`[WebVital] ${metric.name}: ${metric.value} (${metric.label})`);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid metric" }, { status: 400 });
  }
}
