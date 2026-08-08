"use client";

import { ArrowLeft, Gift, Package, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useOrderStore } from "@/stores/orders.store";
import { useProgramStore, type ProgramStatus } from "@/stores/programs.store";

const statusColors: Record<ProgramStatus, string> = {
  Draft: "bg-charcoal-300",
  Active: "bg-blue-500",
  "In Progress": "bg-brand",
  Completed: "bg-green-500",
  Cancelled: "bg-red-400",
};

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Bar({ value, max, label, color }: { value: number; max: number; label: string; color: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-xs font-medium text-charcoal-700">{value}</span>
      <div className="flex h-32 w-8 items-end rounded-full bg-charcoal-100">
        <div
          className={`w-full rounded-full transition-all duration-500 ease-out ${color}`}
          style={{ height: `${Math.max(pct, 2)}%` }}
        />
      </div>
      <span className="text-xs text-charcoal-500">{label}</span>
    </div>
  );
}

function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  if (total === 0) return <div className="py-8 text-center text-sm text-charcoal-400">No data</div>;

  let cumulative = 0;
  const pieces = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const start = cumulative;
      cumulative += (s.value / total) * 100;
      return { ...s, pct: (s.value / total) * 100, start };
    });

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 100 100" className="h-32 w-32 shrink-0">
        {pieces.map((s) => {
          const r = 40;
          const cx = 50, cy = 50;
          const pct = s.pct;
          const offset = (s.start / 100) * 360;
          const angle = (pct / 100) * 360;
          const startAngle = ((offset - 90) * Math.PI) / 180;
          const endAngle = ((offset + angle - 90) * Math.PI) / 180;
          const x1 = cx + r * Math.cos(startAngle);
          const y1 = cy + r * Math.sin(startAngle);
          const x2 = cx + r * Math.cos(endAngle);
          const y2 = cy + r * Math.sin(endAngle);
          const largeArc = angle > 180 ? 1 : 0;
          return (
            <path
              key={s.label}
              d={`M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`}
              fill={s.color}
            />
          );
        })}
        <circle cx="50" cy="50" r="25" fill="white" />
      </svg>
      <div className="space-y-2">
        {pieces.map((s) => (
          <div key={s.label} className="flex items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="text-charcoal-600">{s.label}</span>
            <span className="font-medium text-charcoal-900">{Math.round(s.pct)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const programs = useProgramStore((s) => s.programs);
  const orders = useOrderStore((s) => s.orders);
  const initPrograms = useProgramStore((s) => s.init);
  const initOrders = useOrderStore((s) => s.init);

  useEffect(() => {
    initPrograms();
    initOrders();
  }, [initPrograms, initOrders]);

  const totalSpend = programs.reduce((s, p) => s + p.budget, 0);
  const totalDelivered = programs.reduce((s, p) => s + p.giftsDelivered, 0);
  const totalRecipients = programs.reduce((s, p) => s + p.recipients, 0);
  const avgGiftValue = totalDelivered > 0 ? Math.round(totalSpend / totalDelivered) : 0;
  const satisfaction = totalRecipients > 0 ? Math.round((totalDelivered / totalRecipients) * 100) : 0;

  const statusCounts = {
    Draft: programs.filter((p) => p.status === "Draft").length,
    Active: programs.filter((p) => p.status === "Active").length,
    "In Progress": programs.filter((p) => p.status === "In Progress").length,
    Completed: programs.filter((p) => p.status === "Completed").length,
    Cancelled: programs.filter((p) => p.status === "Cancelled").length,
  };

  const maxStatusCount = Math.max(...Object.values(statusCounts), 1);

  const orderStatusCounts: Record<string, number> = {};
  for (const status of ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"] as const) {
    orderStatusCounts[status] = orders.filter((o) => o.status === status).length;
  }

  const currentYear = new Date().getFullYear();
  const monthlyGifts = months.map((m, i) => {
    const monthStr = String(i + 1).padStart(2, "0");
    const delivered = orders.filter((o) => o.deliveredAt?.startsWith(`${currentYear}-${monthStr}`)).length;
    return { month: m, delivered };
  });
  const maxMonthly = Math.max(...monthlyGifts.map((m) => m.delivered), 1);

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-500 transition-colors hover:text-charcoal-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-charcoal-900">Analytics</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          Track your gifting program performance across {programs.length} programs and {orders.length} orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: <TrendingUp className="h-5 w-5 text-brand" />, label: "Total spend", value: "₹" + totalSpend.toLocaleString("en-IN") },
          { icon: <Package className="h-5 w-5 text-brand" />, label: "Gifts delivered", value: String(totalDelivered) },
          { icon: <Gift className="h-5 w-5 text-brand" />, label: "Avg. gift value", value: "₹" + avgGiftValue.toLocaleString("en-IN") },
          { icon: <Users className="h-5 w-5 text-brand" />, label: "Delivery rate", value: satisfaction + "%" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-charcoal-300/10 bg-white p-5 transition-all duration-200 ease-out hover:shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10">{s.icon}</div>
              <div>
                <p className="text-xs text-charcoal-500">{s.label}</p>
                <p className="text-lg font-bold text-charcoal-900">{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Program Status" description="Breakdown of programs by current status" />
          <CardContent>
            <div className="flex items-end justify-center gap-4 py-4">
              {(Object.entries(statusCounts) as [ProgramStatus, number][]).map(([status, count]) => (
                <Bar key={status} value={count} max={maxStatusCount} label={status} color={statusColors[status]} />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Order Status" description="Distribution of order statuses" />
          <CardContent>
            <div className="flex justify-center py-4">
              <DonutChart
                segments={[
                  { label: "Pending", value: orderStatusCounts.PENDING ?? 0, color: "#eab308" },
                  { label: "Confirmed", value: orderStatusCounts.CONFIRMED ?? 0, color: "#f97316" },
                  { label: "Processing", value: orderStatusCounts.PROCESSING ?? 0, color: "#a855f7" },
                  { label: "Shipped", value: orderStatusCounts.SHIPPED ?? 0, color: "#3b82f6" },
                  { label: "Delivered", value: orderStatusCounts.DELIVERED ?? 0, color: "#22c55e" },
                  { label: "Cancelled", value: orderStatusCounts.CANCELLED ?? 0, color: "#ef4444" },
                  { label: "Refunded", value: orderStatusCounts.REFUNDED ?? 0, color: "#6b7280" },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Monthly Delivery Trend" description={`Gifts delivered per month in ${currentYear}`} />
          <CardContent>
            <div className="flex items-end justify-center gap-2 py-4 sm:gap-4">
              {monthlyGifts.map((m) => (
                <Bar key={m.month} value={m.delivered} max={maxMonthly} label={m.month} color="bg-brand" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
