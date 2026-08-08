"use client";

import { Download, MessageSquare, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";


import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { useEnquiryStore, type EnquiryStatus } from "@/stores/enquiries.store";

const statusStyles: Record<EnquiryStatus, string> = {
  New: "bg-blue-100 text-blue-800",
  Contacted: "bg-yellow-100 text-yellow-800",
  Quoted: "bg-purple-100 text-purple-800",
  Closed: "bg-green-100 text-green-800",
};

const PAGE_SIZES = [5, 10, 20];

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function EnquiriesPage() {
  const enquiries = useEnquiryStore((s) => s.enquiries);
  const init = useEnquiryStore((s) => s.init);
  const updateStatus = useEnquiryStore((s) => s.updateStatus);
  const removeEnquiry = useEnquiryStore((s) => s.removeEnquiry);
  const { success, error } = useToast();

  useEffect(() => { init(); }, [init]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | "All">("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      enquiries.filter((e) => {
        const matchSearch =
          e.name.toLowerCase().includes(search.toLowerCase()) ||
          e.email.toLowerCase().includes(search.toLowerCase()) ||
          e.productName.toLowerCase().includes(search.toLowerCase()) ||
          e.company.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === "All" || e.status === statusFilter;
        return matchSearch && matchStatus;
      }),
    [enquiries, search, statusFilter],
  );

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function handleStatusChange(id: string, status: EnquiryStatus) {
    setBusy(id);
    try {
      await updateStatus(id, status);
      success(`Enquiry marked as ${status}`);
    } catch {
      error("Failed to update enquiry status");
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete(id: string) {
    setBusy(id);
    try {
      const res = await fetch(`/api/enquiries/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      removeEnquiry(id);
      success("Enquiry deleted");
    } catch {
      error("Failed to delete enquiry");
    } finally {
      setBusy(null);
    }
  }

  function exportCSV() {
    const rows = [["Date", "Name", "Email", "Phone", "Company", "Product", "Quantity", "Message", "Status"]];
    filtered.forEach((e) =>
      rows.push([e.createdAt, e.name, e.email, e.phone, e.company, e.productName, String(e.quantity), e.message, e.status]),
    );
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    success("CSV exported");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-charcoal-900">Enquiries</h1>
          <p className="mt-1 text-sm text-charcoal-500">{enquiries.length} total enquiries</p>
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
            placeholder="Search enquiries..."
            className="flex h-10 w-full rounded-lg border border-charcoal-300/30 bg-white pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {(["All", "New", "Contacted", "Quoted", "Closed"] as const).map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                statusFilter === s ? "bg-brand text-white" : "bg-white text-charcoal-600 hover:bg-charcoal-100"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-12 w-12" />}
          title="No enquiries yet"
          description="Enquiries from customers will appear here once they submit the form on product pages."
          variant="no-orders"
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-charcoal-300/10 bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b border-charcoal-300/10 bg-cream-50/50 text-left text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                <th className="px-4 py-3 sm:px-6">Date</th>
                <th className="px-4 py-3 sm:px-6">Customer</th>
                <th className="hidden px-4 py-3 sm:table-cell sm:px-6">Product</th>
                <th className="hidden px-4 py-3 md:table-cell md:px-6">Qty</th>
                <th className="px-4 py-3 sm:px-6">Status</th>
                <th className="w-10 px-4 py-3 sm:px-6" />
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/10">
              {paginated.map((e) => (
                <tr key={e.id} className="transition-colors hover:bg-cream-50/50 cursor-pointer" onClick={() => setSelected(e.id)}>
                  <td className="px-4 py-3 text-sm text-charcoal-500 sm:px-6">{formatDate(e.createdAt)}</td>
                  <td className="px-4 py-3 sm:px-6">
                    <p className="text-sm font-medium text-charcoal-900">{e.name}</p>
                    <p className="text-xs text-charcoal-500">{e.email}</p>
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-700 sm:table-cell sm:px-6">{e.productName}</td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-500 md:table-cell md:px-6">{e.quantity}</td>
                  <td className="px-4 py-3 sm:px-6">
                    <select
                      value={e.status}
                      disabled={busy === e.id}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(ev) => handleStatusChange(e.id, ev.target.value as EnquiryStatus)}
                      className={`rounded-lg border-0 px-2.5 py-1 text-xs font-medium ${statusStyles[e.status]} ${busy === e.id ? "opacity-50" : "cursor-pointer"}`}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Quoted">Quoted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(ev) => { ev.stopPropagation(); setSelected(e.id); }}
                        className="text-xs text-brand hover:underline"
                      >
                        View
                      </button>
                      <button
                        onClick={(ev) => { ev.stopPropagation(); handleDelete(e.id); }}
                        disabled={busy === e.id}
                        aria-label="Delete enquiry"
                        className="text-xs text-charcoal-400 transition-colors hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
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

      {/* Detail Dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) setSelected(null); }}>
        <DialogContent title="Enquiry Details" className="sm:max-w-lg">
          {selected && (() => {
            const e = enquiries.find((x) => x.id === selected);
            if (!e) return null;
            return (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-charcoal-500">Name</p>
                    <p className="text-sm font-medium text-charcoal-900">{e.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-charcoal-500">Email</p>
                    <p className="text-sm text-charcoal-900">{e.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-charcoal-500">Phone</p>
                    <p className="text-sm text-charcoal-900">{e.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-charcoal-500">Company</p>
                    <p className="text-sm text-charcoal-900">{e.company || "—"}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-charcoal-500">Product</p>
                  <p className="text-sm font-medium text-charcoal-900">{e.productName}</p>
                </div>
                <div>
                  <p className="text-xs text-charcoal-500">Quantity</p>
                  <p className="text-sm text-charcoal-900">{e.quantity}</p>
                </div>
                {e.message && (
                  <div>
                    <p className="text-xs text-charcoal-500">Message</p>
                    <p className="text-sm text-charcoal-700 whitespace-pre-wrap rounded-lg bg-cream-50 p-3">{e.message}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-charcoal-500">Status</p>
                  <select
                    value={e.status}
                    disabled={busy === e.id}
                    onChange={(ev) => handleStatusChange(e.id, ev.target.value as EnquiryStatus)}
                    className={`mt-1 rounded-lg border px-2.5 py-1 text-sm font-medium ${statusStyles[e.status]} ${busy === e.id ? "opacity-50" : ""}`}
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Quoted">Quoted</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <DialogClose asChild>
                    <Button variant="outline">Close</Button>
                  </DialogClose>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
