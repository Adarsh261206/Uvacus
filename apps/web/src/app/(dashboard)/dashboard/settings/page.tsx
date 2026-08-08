"use client";

import { Building2, Mail, Save, User } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

interface TeamMember {
  name: string;
  email: string;
  role: string;
}

export default function SettingsPage() {
  const { success, error } = useToast();
  const [form, setForm] = useState({
    companyName: "",
    email: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [members, setMembers] = useState<TeamMember[]>([]);

  useEffect(() => {
    fetch("/api/company")
      .then((r) => r.json())
      .then((data) => {
        if (data.name) {
          setForm({ companyName: data.name, email: data.email, phone: data.phone, address: data.address });
        }
      })
      .catch(() => {});
    fetch("/api/users")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setMembers(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.companyName.trim()) errs.companyName = "Company name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email format";
    if (!form.phone.trim()) errs.phone = "Phone is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to save");
      success("Settings saved successfully");
    } catch {
      error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-charcoal-900">Settings</h1>
        <p className="mt-1 text-sm text-charcoal-500">Manage your company profile and preferences.</p>
      </div>

      <div className="space-y-5 rounded-xl border border-charcoal-300/10 bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-charcoal-900">
          <Building2 className="h-5 w-5 text-brand" /> Company Profile
        </h2>

        <Input
          label="Company name"
          value={form.companyName}
          onChange={(e) => update("companyName", e.target.value)}
          error={errors.companyName}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            error={errors.email}
            icon={<Mail className="h-4 w-4" />}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            error={errors.phone}
          />
        </div>

        <Input
          label="Address"
          value={form.address}
          onChange={(e) => update("address", e.target.value)}
        />

        <div className="flex items-center gap-3">
          <Button onClick={handleSave} loading={saving} icon={<Save className="h-4 w-4" />}>
            Save changes
          </Button>
        </div>
      </div>

      <div className="space-y-5 rounded-xl border border-charcoal-300/10 bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-charcoal-900">
          <User className="h-5 w-5 text-brand" /> Team Members
        </h2>
        <p className="text-sm text-charcoal-500">People with access to your UVACAS account.</p>

        <div className="space-y-3">
          {members.length === 0 ? (
            <p className="py-4 text-center text-sm text-charcoal-400">No team members found.</p>
          ) : (
            members.map((m) => (
              <div
                key={m.email}
                className="flex items-center justify-between rounded-lg border border-charcoal-300/10 p-3"
              >
                <div>
                  <p className="text-sm font-medium text-charcoal-900">{m.name}</p>
                  <p className="text-xs text-charcoal-500">{m.email}</p>
                </div>
                <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">
                  {m.role}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
