"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Minus, Plus, Send } from "lucide-react";
import { useState } from "react";

import { useToast } from "@/components/ui/toast";
import { useProductStore } from "@/stores/products.store";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay, duration: 0.8, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SelectedProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

type Step = "select" | "review" | "details";

export default function ContactContent() {
  const products = useProductStore((s) => s.products);
  const init = useProductStore((s) => s.init);
  const { success, error } = useToast();

  const [step, setStep] = useState<Step>("select");
  const [selected, setSelected] = useState<SelectedProduct[]>([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Load products on mount
  useState(() => { init(); });

  function toggleProduct(p: { id: string; name: string; price: number; images: string[] }) {
    setSelected((prev) => {
      const exists = prev.find((s) => s.id === p.id);
      if (exists) return prev.filter((s) => s.id !== p.id);
      return [...prev, { id: p.id, name: p.name, price: p.price, image: p.images[0] ?? "", quantity: 10 }];
    });
  }

  function updateQuantity(id: string, qty: number) {
    setSelected((prev) => prev.map((s) => (s.id === id ? { ...s, quantity: Math.max(1, qty) } : s)));
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setSending(true);
    try {
      const productLines = selected.map((p) => `- ${p.name} x${p.quantity} — ₹${(p.price * p.quantity).toLocaleString("en-IN")}`);
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          company: form.company,
          quantity: selected.reduce((sum, p) => sum + p.quantity, 0),
          message: [
            form.message && `${form.message}`,
            "",
            "Selected products:",
            ...productLines,
          ].filter(Boolean).join("\n"),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to send enquiry");
      }
      setSubmitted(true);
      success("Enquiry sent! We'll respond within 24 hours.");
    } catch (err) {
      error((err as Error).message || "Something went wrong.");
    } finally {
      setSending(false);
    }
  }

  const totalQty = selected.reduce((sum, p) => sum + p.quantity, 0);
  const totalValue = selected.reduce((sum, p) => sum + p.price * p.quantity, 0);

  if (submitted) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-bg-light px-6">
        <Reveal>
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="mt-6 text-2xl font-bold text-text-primary-light">Enquiry Sent!</h1>
            <p className="mt-3 text-sm text-text-secondary-light">
              We&apos;ll review your selection and respond within 24 hours with a custom quote.
            </p>
            <a href="/" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-7 text-sm font-semibold text-white transition-all hover:bg-brand-400">
              Back to Home
            </a>
          </div>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="bg-bg-light">

      {/* ═══ HEADER ═══ */}
      <section className="border-t border-border-light bg-bg-light pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-[120px]">
          <Reveal>
            <span className="text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">Get in Touch</span>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-6 font-display text-4xl font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl">
              Tell us what you<br />
              <span className="font-serif font-medium italic text-brand-500">need.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-4 max-w-lg text-base text-text-secondary-light">
              Select products, set quantities, and send your enquiry. We&apos;ll respond with a custom quote within 24 hours.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ═══ STEPPER ═══ */}
      <section className="border-y border-border-light bg-white">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-[120px]">
          <div className="flex items-center gap-0 py-5">
            {[
              { key: "select" as Step, label: "Select Products" },
              { key: "review" as Step, label: "Review" },
              { key: "details" as Step, label: "Your Details" },
            ].map((s, i) => {
              const isActive = step === s.key;
              const isDone = (step === "review" && i === 0) || (step === "details" && i <= 1);
              return (
                <button
                  key={s.key}
                  onClick={() => { if (isDone || isActive) setStep(s.key); }}
                  className={`flex flex-1 items-center gap-3 transition-all ${i > 0 ? "border-l border-border-light pl-6" : ""} ${isActive ? "opacity-100" : "opacity-50 hover:opacity-75"}`}
                  disabled={!isDone && !isActive}
                >
                  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${isDone ? "bg-green-500 text-white" : isActive ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-400"}`}>
                    {isDone ? <Check className="h-4 w-4" /> : i + 1}
                  </div>
                  <span className="hidden text-sm font-medium text-text-primary-light sm:block">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ STEP 1: SELECT PRODUCTS ═══ */}
      <AnimatePresence mode="wait">
        {step === "select" && (
          <motion.section
            key="select"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="py-12 lg:py-16"
          >
            <div className="mx-auto max-w-[1600px] px-6 lg:px-[120px]">
              <div className="flex items-center justify-between">
                <p className="text-sm text-text-secondary-light">Tap products to select. Tap again to deselect.</p>
                {selected.length > 0 && (
                  <button onClick={() => setStep("review")} className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-500 px-6 text-sm font-semibold text-white transition-all hover:bg-brand-400">
                    Review {selected.length} item{selected.length > 1 ? "s" : ""}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => {
                  const isSelected = selected.some((s) => s.id === p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => toggleProduct(p)}
                      className={`group relative overflow-hidden rounded-2xl border-2 bg-white text-left transition-all duration-300 ${isSelected ? "border-brand-500 shadow-[0_8px_32px_-8px_rgba(255,90,31,0.2)]" : "border-border-light hover:border-neutral-300 hover:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.08)]"}`}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
                        <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        {isSelected && (
                          <div className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg">
                            <Check className="h-4 w-4" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                      </div>
                      <div className="p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-500">{p.category}</p>
                        <h3 className="mt-1 text-sm font-semibold text-text-primary-light line-clamp-1">{p.name}</h3>
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-lg font-bold text-text-primary-light">₹{p.price.toLocaleString("en-IN")}</span>
                          {p.compareAtPrice && (
                            <span className="text-xs text-text-secondary-light line-through">₹{p.compareAtPrice.toLocaleString("en-IN")}</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.section>
        )}

        {/* ═══ STEP 2: REVIEW ═══ */}
        {step === "review" && (
          <motion.section
            key="review"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="py-12 lg:py-16"
          >
            <div className="mx-auto max-w-3xl px-6 lg:px-8">
              <h2 className="text-xl font-bold text-text-primary-light">Review your selection</h2>
              <p className="mt-1 text-sm text-text-secondary-light">Adjust quantities before sending.</p>

              <div className="mt-8 space-y-4">
                {selected.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 rounded-2xl border border-border-light bg-white p-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                      <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-text-primary-light">{p.name}</h3>
                      <p className="text-xs text-text-secondary-light">₹{p.price.toLocaleString("en-IN")} per unit</p>
                    </div>
                    <div className="flex items-center rounded-xl border border-border-light">
                      <button onClick={() => updateQuantity(p.id, p.quantity - 1)} className="flex h-9 w-9 items-center justify-center text-text-secondary-light hover:text-text-primary-light">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={p.quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (!isNaN(val) && val >= 1) updateQuantity(p.id, val);
                        }}
                        onBlur={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (isNaN(val) || val < 1) updateQuantity(p.id, 1);
                        }}
                        className="w-14 border-x border-border-light bg-transparent text-center text-sm font-semibold tabular-nums text-text-primary-light focus:outline-none focus:ring-1 focus:ring-brand-500 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-moz-appearance:textfield]"
                      />
                      <button onClick={() => updateQuantity(p.id, p.quantity + 1)} className="flex h-9 w-9 items-center justify-center text-text-secondary-light hover:text-text-primary-light">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="w-24 text-right text-sm font-bold text-text-primary-light">₹{(p.price * p.quantity).toLocaleString("en-IN")}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-2xl border border-border-light bg-bg-primary p-5">
                <div>
                  <p className="text-sm font-medium text-text-secondary-light">{totalQty} total units</p>
                  <p className="text-xs text-text-secondary-light/60">Shipping & GST quoted separately</p>
                </div>
                <p className="text-2xl font-bold text-text-primary-light">₹{totalValue.toLocaleString("en-IN")}</p>
              </div>

              <div className="mt-8 flex gap-3">
                <button onClick={() => setStep("select")} className="flex h-12 flex-1 items-center justify-center rounded-full border border-border-light text-sm font-semibold text-text-primary-light transition-all hover:bg-neutral-50">
                  Back
                </button>
                <button onClick={() => setStep("details")} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand-500 text-sm font-semibold text-white transition-all hover:bg-brand-400">
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.section>
        )}

        {/* ═══ STEP 3: DETAILS ═══ */}
        {step === "details" && (
          <motion.section
            key="details"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="py-12 lg:py-16"
          >
            <div className="mx-auto max-w-3xl px-6 lg:px-8">
              <div className="grid gap-8 lg:grid-cols-5">
                {/* Form */}
                <div className="lg:col-span-3">
                  <h2 className="text-xl font-bold text-text-primary-light">Your details</h2>
                  <p className="mt-1 text-sm text-text-secondary-light">We&apos;ll use this to send your quote.</p>

                  <div className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <input value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: "" }); }} placeholder="Your name *" className={`h-11 w-full rounded-xl border bg-white px-4 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 ${errors.name ? "border-red-400 focus:ring-red-400" : "border-border-light focus:ring-brand-500"}`} />
                        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                      </div>
                      <div>
                        <input value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: "" }); }} placeholder="Email *" type="email" className={`h-11 w-full rounded-xl border bg-white px-4 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 ${errors.email ? "border-red-400 focus:ring-red-400" : "border-border-light focus:ring-brand-500"}`} />
                        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className="h-11 w-full rounded-xl border border-border-light bg-white px-4 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                      <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company" className="h-11 w-full rounded-xl border border-border-light bg-white px-4 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                    </div>
                    <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Any specific requirements? (optional)" className="w-full rounded-xl border border-border-light bg-white px-4 py-3 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 focus:ring-brand-500" />
                  </div>

                  <div className="mt-8 flex gap-3">
                    <button onClick={() => setStep("review")} className="flex h-12 flex-1 items-center justify-center rounded-full border border-border-light text-sm font-semibold text-text-primary-light transition-all hover:bg-neutral-50">
                      Back
                    </button>
                    <button onClick={handleSubmit} disabled={sending} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand-500 text-sm font-semibold text-white transition-all hover:bg-brand-400 disabled:opacity-60">
                      {sending ? (
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Send Enquiry
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Summary */}
                <div className="lg:col-span-2">
                  <div className="sticky top-24 rounded-2xl border border-border-light bg-white p-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary-light">Your Selection</h3>
                    <div className="mt-4 space-y-3">
                      {selected.map((p) => (
                        <div key={p.id} className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                            <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-text-primary-light truncate">{p.name}</p>
                            <p className="text-[10px] text-text-secondary-light">x{p.quantity}</p>
                          </div>
                          <p className="text-xs font-bold text-text-primary-light">₹{(p.price * p.quantity).toLocaleString("en-IN")}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 border-t border-border-light pt-4">
                      <div className="flex justify-between">
                        <span className="text-xs font-medium text-text-secondary-light">{totalQty} units</span>
                        <span className="text-lg font-bold text-text-primary-light">₹{totalValue.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

    </div>
  );
}
