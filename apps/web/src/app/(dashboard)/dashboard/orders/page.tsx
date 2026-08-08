"use client";

import { ChevronDown, Download, Package, Search } from "lucide-react";
import { useMemo, useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { type OrderStatus, useOrderStore } from "@/stores/orders.store";

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-amber-100 text-amber-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
  REFUNDED: "bg-gray-100 text-gray-700",
};

const statusOptions: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

function formatDate(d?: string) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const PAGE_SIZES = [5, 10, 20];

export default function OrdersPage() {
  const orders = useOrderStore((s) => s.orders);
  const init = useOrderStore((s) => s.init);
  const { success, error } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "All">("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    init();
  }, [init]);

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        const matchSearch =
          o.recipientName.toLowerCase().includes(search.toLowerCase()) ||
          o.programName.toLowerCase().includes(search.toLowerCase()) ||
          (o.orderNumber ?? o.id).toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === "All" || o.status === statusFilter;
        return matchSearch && matchStatus;
      }),
    [orders, search, statusFilter],
  );

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const statuses: (OrderStatus | "All")[] = ["All", "PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

  async function handleStatusChange(id: string, newStatus: OrderStatus) {
    setUpdating(id);
    try {
      await api.orders.updateStatus(id, newStatus);
      success(`Order ${id} updated to ${newStatus}`);
    } catch {
      error("Failed to update order status");
    } finally {
      setUpdating(null);
    }
  }

  function exportCSV() {
    const rows = [["Order ID", "Recipient", "Program", "Gift", "Amount", "Status", "Created", "Delivered"]];
    filtered.forEach((o) =>
      rows.push([o.id, o.recipientName, o.programName, o.giftName, String(o.amount), o.status, o.createdAt, o.deliveredAt ?? ""]),
    );
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    success("CSV exported");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-charcoal-900">Orders</h1>
          <p className="mt-1 text-sm text-charcoal-500">{orders.length} total orders</p>
        </div>
        <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={exportCSV}>
          Export
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search orders..."
            className="flex h-10 w-full rounded-lg border border-charcoal-300/30 bg-white pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-150 ease-out ${
                statusFilter === s
                  ? "bg-brand text-white"
                  : "bg-white text-charcoal-600 hover:bg-charcoal-100"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-12 w-12" />}
          title="No orders found"
          description={search ? "Try a different search." : "Orders will appear here once programs are launched."}
          variant="no-orders"
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-charcoal-300/10 bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b border-charcoal-300/10 bg-cream-50/50 text-left text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                <th className="px-4 py-3 sm:px-6">Order ID</th>
                <th className="px-4 py-3 sm:px-6">Recipient</th>
                <th className="hidden px-4 py-3 sm:table-cell sm:px-6">Program</th>
                <th className="hidden px-4 py-3 md:table-cell md:px-6">Gift</th>
                <th className="px-4 py-3 sm:px-6">Amount</th>
                <th className="hidden px-4 py-3 lg:table-cell lg:px-6">Date</th>
                <th className="px-4 py-3 sm:px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/10">
              {paginated.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-cream-50/50">
                  <td className="px-4 py-3 text-sm font-medium text-charcoal-900 sm:px-6">{o.orderNumber || o.id}</td>
                  <td className="px-4 py-3 text-sm text-charcoal-700 sm:px-6">{o.recipientName}</td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-500 sm:table-cell sm:px-6">{o.programName}</td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-700 md:table-cell md:px-6">{o.giftName}</td>
                  <td className="px-4 py-3 text-sm font-medium text-charcoal-900 sm:px-6">
                    ₹{o.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-500 lg:table-cell lg:px-6">
                    {formatDate(o.createdAt)}
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="relative">
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                        disabled={updating === o.id}
                        className={`appearance-none rounded-lg border-0 px-2.5 py-1 pr-6 text-xs font-medium transition-colors ${
                          statusStyles[o.status]
                        } ${updating === o.id ? "opacity-50" : "cursor-pointer hover:opacity-80"}`}
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-current opacity-60" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-charcoal-300/10 px-6 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-charcoal-500">Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="rounded-lg border border-charcoal-300 px-2 py-1 text-xs text-charcoal-700"
              >
                {PAGE_SIZES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <Pagination current={page} total={filtered.length} pageSize={pageSize} onChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
