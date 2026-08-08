"use client";

import { Download, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { useMemo, useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useRecipientStore } from "@/stores/recipients.store";

const PAGE_SIZES = [5, 10, 20];

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function RecipientsPage() {
  const recipients = useRecipientStore((s) => s.recipients);
  const init = useRecipientStore((s) => s.init);
  const { success, error, warning } = useToast();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", department: "" });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", department: "" });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteIds, setDeleteIds] = useState<Set<string> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    init();
  }, [init]);

  const filtered = useMemo(
    () =>
      recipients.filter(
        (r) =>
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.email.toLowerCase().includes(search.toLowerCase()) ||
          r.department.toLowerCase().includes(search.toLowerCase()),
      ),
    [recipients, search],
  );

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const allSelected = filtered.length > 0 && selected.size === filtered.length;

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map((r) => r.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function validateAndSave() {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!validateEmail(form.email)) errs.email = "Invalid email format";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleAdd() {
    if (!validateAndSave()) return;
    setSaving(true);
    try {
      await api.recipients.create(form);
      success(`${form.name} added as recipient`);
      setForm({ name: "", email: "", phone: "", department: "" });
      setShowForm(false);
    } catch {
      error("Failed to add recipient");
    } finally {
      setSaving(false);
    }
  }

  function openEdit(r: (typeof recipients)[0]) {
    setEditing(r.id);
    setEditForm({ name: r.name, email: r.email, phone: r.phone, department: r.department });
  }

  async function handleEdit(id: string) {
    if (!editForm.name.trim() || !editForm.email.trim() || !validateEmail(editForm.email)) {
      warning("Please fill in all fields correctly");
      return;
    }
    setSaving(true);
    try {
      await api.recipients.update(id, editForm);
      success("Recipient updated");
      setEditing(null);
    } catch {
      error("Failed to update recipient");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setSaving(true);
    try {
      await api.recipients.delete(id);
      success("Recipient removed");
      setDeleteId(null);
      setSelected((prev) => { const n = new Set(prev); n.delete(id); return n; });
    } catch {
      error("Failed to remove recipient");
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkDelete() {
    const ids = Array.from(selected);
    setSaving(true);
    try {
      await api.recipients.deleteMany(ids);
      success(`${ids.length} recipient${ids.length > 1 ? "s" : ""} removed`);
      setSelected(new Set());
      setDeleteIds(null);
    } catch {
      error("Failed to remove recipients");
    } finally {
      setSaving(false);
    }
  }

  function exportCSV() {
    const rows = [["Name", "Email", "Phone", "Department"]];
    filtered.forEach((r) => rows.push([r.name, r.email, r.phone, r.department]));
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recipients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    success("CSV exported");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-charcoal-900">Recipients</h1>
          <p className="mt-1 text-sm text-charcoal-500">{recipients.length} recipients in directory</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={exportCSV}>
            Export
          </Button>
          {selected.size > 0 && (
            <Button variant="danger" size="sm" onClick={() => setDeleteIds(selected)}>
              Remove ({selected.size})
            </Button>
          )}
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setShowForm(!showForm)}>
            {showForm ? "Close" : "Add recipient"}
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="rounded-xl border border-charcoal-300/10 bg-white p-5">
          <h3 className="mb-4 text-sm font-semibold text-charcoal-900">New Recipient</h3>
          <div className="grid gap-4 sm:grid-cols-4">
            <Input
              placeholder="Full name"
              value={form.name}
              onChange={(e) => { setForm({ ...form, name: e.target.value }); setFormErrors({ ...formErrors, name: "" }); }}
              error={formErrors.name}
            />
            <Input
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => { setForm({ ...form, email: e.target.value }); setFormErrors({ ...formErrors, email: "" }); }}
              error={formErrors.email}
            />
            <Input
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <div className="flex gap-2">
              <Input
                placeholder="Department"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                wrapperClassName="flex-1"
              />
              <Button onClick={handleAdd} loading={saving}>Add</Button>
            </div>
          </div>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search recipients..."
          className="flex h-10 w-full rounded-lg border border-charcoal-300/30 bg-white pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-12 w-12" />}
          title="No recipients found"
          description={search ? "Try a different search." : "Add your first recipient to get started."}
          variant="no-recipients"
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
                <th className="px-4 py-3 sm:px-6">Name</th>
                <th className="hidden px-4 py-3 sm:table-cell sm:px-6">Email</th>
                <th className="hidden px-4 py-3 md:table-cell md:px-6">Phone</th>
                <th className="px-4 py-3 sm:px-6">Department</th>
                <th className="w-20 px-4 py-3 sm:px-6" />
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/10">
              {paginated.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-cream-50/50">
                  <td className="px-4 py-3 sm:px-6">
                    <input
                      type="checkbox"
                      checked={selected.has(r.id)}
                      onChange={() => toggleOne(r.id)}
                      className="h-4 w-4 rounded border-charcoal-300"
                    />
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-charcoal-900 sm:px-6">{r.name}</td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-700 sm:table-cell sm:px-6">{r.email}</td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-500 md:table-cell md:px-6">{r.phone}</td>
                  <td className="px-4 py-3 text-sm text-charcoal-700 sm:px-6">{r.department}</td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(r)}
                        className="rounded-lg p-1.5 text-charcoal-400 transition-colors hover:bg-brand/10 hover:text-brand"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteId(r.id)}
                        className="rounded-lg p-1.5 text-charcoal-400 transition-colors hover:bg-red-50 hover:text-red-500"
                        title="Remove"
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
        <DialogContent title="Edit Recipient" className="sm:max-w-md">
          <div className="mt-4 space-y-4">
            <Input label="Full name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} error={editForm.name.trim() ? undefined : "Required"} />
            <Input label="Email" type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} error={editForm.email && !validateEmail(editForm.email) ? "Invalid email" : undefined} />
            <Input label="Phone" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
            <Input label="Department" value={editForm.department} onChange={(e) => setEditForm({ ...editForm, department: e.target.value })} />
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
        title="Remove Recipient"
        description="Are you sure you want to remove this recipient from your directory?"
        confirmLabel="Remove"
        loading={saving}
        onConfirm={() => deleteId && handleDelete(deleteId)}
      />

      {/* Bulk delete confirm */}
      <ConfirmDialog
        open={!!deleteIds}
        onOpenChange={(o) => { if (!o) setDeleteIds(null); }}
        title={`Remove ${deleteIds?.size ?? 0} Recipients`}
        description={`Are you sure you want to remove ${deleteIds?.size ?? 0} recipients?`}
        confirmLabel={`Remove ${deleteIds?.size ?? 0}`}
        loading={saving}
        onConfirm={handleBulkDelete}
      />
    </div>
  );
}
