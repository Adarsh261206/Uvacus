"use client";

import { Download, Gift, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useEffect } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { type ProgramStatus, useProgramStore } from "@/stores/programs.store";

const statusStyles: Record<ProgramStatus, string> = {
  Draft: "bg-charcoal-100 text-charcoal-700",
  Active: "bg-blue-100 text-blue-800",
  "In Progress": "bg-brand/10 text-brand",
  Completed: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

const statusOptions: ProgramStatus[] = ["Draft", "Active", "In Progress", "Completed", "Cancelled"];

function formatCurrency(amount: number) {
  return "₹" + amount.toLocaleString("en-IN");
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const PAGE_SIZES = [5, 10, 20];

export default function ProgramsPage() {
  const programs = useProgramStore((s) => s.programs);
  const init = useProgramStore((s) => s.init);
  const { success, error } = useToast();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteIds, setDeleteIds] = useState<Set<string> | null>(null);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", description: "", recipients: 0, budget: 0, status: "Draft" as ProgramStatus });

  useEffect(() => {
    init();
  }, [init]);

  const filtered = useMemo(
    () =>
      programs.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase()),
      ),
    [programs, search],
  );

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const allSelected = filtered.length > 0 && selected.size === filtered.length;

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map((p) => p.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openEdit(p: (typeof programs)[0]) {
    setEditing(p.id);
    setEditForm({ name: p.name, description: p.description, recipients: p.recipients, budget: p.budget, status: p.status });
  }

  async function handleEdit(id: string) {
    if (!editForm.name.trim()) return;
    if (editForm.recipients < 1) return;
    if (editForm.budget < 1) return;
    setSaving(true);
    try {
      await api.programs.update(id, editForm);
      success("Program updated successfully");
      setEditing(null);
    } catch {
      error("Failed to update program");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setSaving(true);
    try {
      await api.programs.delete(id);
      success("Program deleted");
      setDeleteId(null);
      setSelected((prev) => { const n = new Set(prev); n.delete(id); return n; });
    } catch {
      error("Failed to delete program");
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkDelete() {
    const ids = Array.from(selected);
    setSaving(true);
    try {
      await api.programs.deleteMany(ids);
      success(`${ids.length} program${ids.length > 1 ? "s" : ""} deleted`);
      setSelected(new Set());
      setDeleteIds(null);
    } catch {
      error("Failed to delete programs");
    } finally {
      setSaving(false);
    }
  }

  function exportCSV() {
    const rows = [["Name", "Description", "Recipients", "Delivered", "Budget", "Status", "Created"]];
    filtered.forEach((p) => rows.push([p.name, p.description, String(p.recipients), String(p.giftsDelivered), String(p.budget), p.status, p.createdAt]));
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `programs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    success("CSV exported");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-charcoal-900">Programs</h1>
          <p className="mt-1 text-sm text-charcoal-500">{programs.length} total programs</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={exportCSV}>
            Export
          </Button>
          {selected.size > 0 && (
            <Button variant="danger" size="sm" onClick={() => setDeleteIds(selected)}>
              Delete ({selected.size})
            </Button>
          )}
          <Link href="/dashboard/programs/new">
            <Button icon={<Plus className="h-4 w-4" />}>New program</Button>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search programs..."
            className="flex h-10 w-full rounded-lg border border-charcoal-300/30 bg-white pl-9 pr-3 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Gift className="h-12 w-12" />}
          title="No programs found"
          description={search ? "Try a different search term." : "Create your first gifting program to get started."}
          variant="no-programs"
          action={
            !search ? (
              <Link href="/dashboard/programs/new">
                <Button>Create your first program</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-charcoal-300/10 bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b border-charcoal-300/10 bg-cream-50/50 text-left text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                <th className="w-10 px-4 py-3 sm:px-6">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-charcoal-300"
                  />
                </th>
                <th className="px-4 py-3 sm:px-6">Program</th>
                <th className="px-4 py-3 sm:px-6">Recipients</th>
                <th className="hidden px-4 py-3 sm:table-cell sm:px-6">Budget</th>
                <th className="hidden px-4 py-3 md:table-cell md:px-6">Created</th>
                <th className="px-4 py-3 sm:px-6">Status</th>
                <th className="w-24 px-4 py-3 sm:px-6" />
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/10">
              {paginated.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-cream-50/50">
                  <td className="px-4 py-3 sm:px-6">
                    <input
                      type="checkbox"
                      checked={selected.has(p.id)}
                      onChange={() => toggleOne(p.id)}
                      className="h-4 w-4 rounded border-charcoal-300"
                    />
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <p className="text-sm font-medium text-charcoal-900">{p.name}</p>
                    <p className="mt-0.5 text-xs text-charcoal-500 line-clamp-1">{p.description}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-charcoal-700 sm:px-6">
                    {p.recipients}
                    <span className="ml-1 text-xs text-charcoal-400">({p.giftsDelivered} delivered)</span>
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-700 sm:table-cell sm:px-6">
                    {formatCurrency(p.budget)}
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-500 md:table-cell md:px-6">
                    {formatDate(p.createdAt)}
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <Badge variant="default" size="sm" className={statusStyles[p.status]}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-lg p-1.5 text-charcoal-400 transition-colors hover:bg-brand/10 hover:text-brand"
                        title="Edit program"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(p.id)}
                        className="rounded-lg p-1.5 text-charcoal-400 transition-colors hover:bg-red-50 hover:text-red-500"
                        title="Delete program"
                      >
                        <Trash2 className="h-4 w-4" />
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

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent title="Edit Program" className="sm:max-w-lg">
          <div className="mt-4 space-y-4">
            <Input label="Program name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} error={editForm.name.trim() ? undefined : "Required"} />
            <div>
              <label className="block text-sm font-medium text-charcoal-700">Description</label>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="mt-1 flex w-full rounded-lg border border-charcoal-300 px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Recipients" type="number" min={1} value={editForm.recipients || ""} onChange={(e) => setEditForm({ ...editForm, recipients: parseInt(e.target.value) || 0 })} error={editForm.recipients < 1 ? "Min 1" : undefined} />
              <Input label="Budget (₹)" type="number" min={1} step={100} value={editForm.budget || ""} onChange={(e) => setEditForm({ ...editForm, budget: parseInt(e.target.value) || 0 })} error={editForm.budget < 1 ? "Required" : undefined} />
            </div>
            <div>
              <label className="block text-sm font-medium text-charcoal-700">Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value as ProgramStatus })}
                className="mt-1 flex h-10 w-full rounded-lg border border-charcoal-300 px-3 text-sm text-charcoal-900"
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={() => editing && handleEdit(editing)} loading={saving}>
              Save changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete single confirm */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => { if (!o) setDeleteId(null); }}
        title="Delete Program"
        description="Are you sure you want to delete this program? This will remove all associated data."
        confirmLabel="Delete"
        loading={saving}
        onConfirm={() => deleteId && handleDelete(deleteId)}
      />

      {/* Bulk delete confirm */}
      <ConfirmDialog
        open={!!deleteIds}
        onOpenChange={(o) => { if (!o) setDeleteIds(null); }}
        title={`Delete ${deleteIds?.size ?? 0} Programs`}
        description={`Are you sure you want to delete ${deleteIds?.size ?? 0} programs? This cannot be undone.`}
        confirmLabel={`Delete ${deleteIds?.size ?? 0}`}
        loading={saving}
        onConfirm={handleBulkDelete}
      />
    </div>
  );
}
