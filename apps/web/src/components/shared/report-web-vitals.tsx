"use client";

import { useReportWebVitals } from "next/web-vitals";

import { sendToAnalytics } from "@/lib/perf";

export function WebVitalsReporter() {
  useReportWebVitals(sendToAnalytics);
  return null;
}
