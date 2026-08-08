"use client";

import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";

const steps = ["Program Details", "Recipients", "Review & Launch"];

export default function NewProgramPage() {
  const router = useRouter();
  const { success, error } = useToast();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "",
    description: "",
    recipients: 0,
    budget: 0,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function update(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function validateStep(): boolean {
    const newErrors: Record<string, string> = {};
    if (step === 0) {
      if (!form.name.trim()) newErrors.name = "Program name is required";
      if (!form.description.trim()) newErrors.description = "Description is required";
    }
    if (step === 1) {
      if (form.recipients < 1) newErrors.recipients = "Must have at least 1 recipient";
      if (form.budget < 1) newErrors.budget = "Budget must be greater than 0";
    }
    setErrors(newErrors);
    return Object.values(newErrors).every((e) => !e);
  }

  function nextStep() {
    if (validateStep()) setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function prevStep() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function handleLaunch() {
    if (!validateStep()) return;
    setSaving(true);
    try {
      await api.programs.create({
        name: form.name,
        description: form.description,
        recipients: form.recipients,
        budget: form.budget,
      });
      success("Program created successfully");
      router.push("/dashboard/programs");
    } catch {
      error("Failed to create program");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <Link
          href="/dashboard/programs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-500 transition-colors hover:text-charcoal-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to programs
        </Link>
      </div>

      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all duration-150 ease-out ${
                i < step
                  ? "bg-green-500 text-white"
                  : i === step
                    ? "bg-brand text-white"
                    : "bg-charcoal-100 text-charcoal-500"
              }`}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={`hidden text-sm font-medium sm:inline ${
                i === step ? "text-charcoal-900" : "text-charcoal-400"
              }`}
            >
              {s}
            </span>
            {i < steps.length - 1 && <div className="h-px w-8 bg-charcoal-200 sm:w-12" />}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-5 rounded-xl border border-charcoal-300/10 bg-white p-6">
          <h2 className="text-lg font-semibold text-charcoal-900">Program Details</h2>
          <Input
            label="Program name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g. Diwali 2025 Hampers"
            error={errors.name}
          />
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-charcoal-700">
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Describe the purpose of this program..."
              className="mt-1 flex w-full rounded-lg border border-charcoal-300 px-3 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
            />
            {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5 rounded-xl border border-charcoal-300/10 bg-white p-6">
          <h2 className="text-lg font-semibold text-charcoal-900">Recipients & Budget</h2>
          <Input
            label="Number of recipients"
            type="number"
            min={1}
            value={form.recipients || ""}
            onChange={(e) => update("recipients", parseInt(e.target.value) || 0)}
            placeholder="e.g. 100"
            error={errors.recipients}
          />
          <Input
            label="Total budget (₹)"
            type="number"
            min={1}
            step={100}
            value={form.budget || ""}
            onChange={(e) => update("budget", parseInt(e.target.value) || 0)}
            placeholder="e.g. 500000"
            error={errors.budget}
          />
          {form.budget > 0 && form.recipients > 0 && (
            <p className="text-sm text-charcoal-500">
              Per-recipient budget:{" "}
              <span className="font-medium text-charcoal-900">
                ₹{Math.round(form.budget / form.recipients).toLocaleString("en-IN")}
              </span>
            </p>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5 rounded-xl border border-charcoal-300/10 bg-white p-6">
          <h2 className="text-lg font-semibold text-charcoal-900">Review & Launch</h2>
          <div className="space-y-3 rounded-lg bg-cream-50 p-4">
            {[
              { label: "Program", value: form.name },
              { label: "Description", value: form.description },
              { label: "Recipients", value: String(form.recipients) },
              { label: "Total budget", value: "₹" + form.budget.toLocaleString("en-IN") },
            ].map((r) => (
              <div key={r.label} className="flex justify-between text-sm">
                <span className="text-charcoal-500">{r.label}</span>
                <span className="max-w-xs text-right font-medium text-charcoal-900">{r.value}</span>
              </div>
            ))}
            {form.recipients > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-charcoal-500">Per recipient</span>
                <span className="font-medium text-charcoal-900">
                  ₹{Math.round(form.budget / form.recipients).toLocaleString("en-IN")}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={prevStep} disabled={step === 0}>
          Previous
        </Button>
        {step < steps.length - 1 ? (
          <Button onClick={nextStep}>Next</Button>
        ) : (
          <Button onClick={handleLaunch} loading={saving}>
            Launch program
          </Button>
        )}
      </div>
    </div>
  );
}
