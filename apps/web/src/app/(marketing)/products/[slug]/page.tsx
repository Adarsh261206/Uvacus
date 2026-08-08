"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft, Check, ChevronDown, Clock, Heart, Send, Shield, ShoppingBag, Star, Truck,
} from "lucide-react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useCartStore } from "@/stores/cart.store";
import { useEnquiryStore } from "@/stores/enquiries.store";
import { useProductStore } from "@/stores/products.store";
import { useWishlistStore } from "@/stores/wishlist.store";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = useProductStore((s) => s.getBySlug(slug));
  const products = useProductStore((s) => s.products);
  const loaded = useProductStore((s) => s.loaded);
  const init = useProductStore((s) => s.init);
  const addEnquiry = useEnquiryStore((s) => s.addEnquiry);
  const addToCart = useCartStore((s) => s.addItem);
  const isWishlisted = useWishlistStore((s) => (product ? s.has(product.id) : false));
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const { success, error } = useToast();

  useEffect(() => { if (!loaded) init(); }, [init, loaded]);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(product?.minOrder ?? 10);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", message: "" });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  const heroRef = useRef<HTMLDivElement>(null);
  const enquiryRef = useRef<HTMLDivElement>(null);

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-bg-light">
        <svg className="h-8 w-8 animate-spin text-brand-500" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }
  if (!product) notFound();
  const p = product;

  const related = products.filter((r) => r.category === p.category && r.id !== p.id).slice(0, 4);

  function validateForm() {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email";
    if (!form.phone.trim()) errs.phone = "Phone is required";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit() {
    if (!validateForm()) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    try {
      addEnquiry({
        productId: p.id,
        productName: p.name,
        name: form.name,
        email: form.email,
        phone: form.phone,
        company: form.company,
        quantity,
        message: form.message,
      });
      success("Enquiry submitted! We'll respond within 24 hours.");
      setShowForm(false);
      setForm({ name: "", email: "", phone: "", company: "", message: "" });
    } catch {
      error("Failed to submit enquiry. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>

      {/* ═══════════════════════════════════════════════════════
          HERO — Cinematic Product
      ═══════════════════════════════════════════════════════ */}
      <section ref={heroRef} className="relative h-[55vh] min-h-[400px] overflow-hidden bg-[#0F0F10]">
        <div className="absolute inset-0">
          <img
            src={p.images[selectedImage]}
            alt={p.name}
            className="h-full w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F10] via-[#0F0F10]/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F10]/60 via-transparent to-[#0F0F10]/30" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,90,31,0.06),transparent_60%)]" />
          <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(0,0,0,0.5)]" />
        </div>
        <div className="absolute inset-0 bg-noise opacity-[0.03]" />

        {/* Back */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/40 transition-colors hover:text-white/80"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Products
          </Link>
        </div>

        {/* Name overlay */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-[11px] font-semibold uppercase tracking-[0.15em] text-brand-400"
            >
              {p.category}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 font-condensed text-[2.5rem] leading-[0.9] tracking-[-0.02em] text-white sm:text-5xl md:text-6xl lg:text-[5rem]"
              style={{ textShadow: "0 4px 24px rgba(0,0,0,0.5)" }}
            >
              {p.name}
            </motion.h1>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          CONTENT
      ═══════════════════════════════════════════════════════ */}
      <section className="relative bg-bg-light">
        <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-16">
          <div className="lg:grid lg:grid-cols-12 lg:gap-10">

            {/* Left — Gallery */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 lg:mt-8"
              >
                <div className="relative overflow-hidden rounded-2xl bg-bg-primary shadow-[0_8px_32px_-8px_rgba(0,0,0,0.12)]">
                  <div className="aspect-[4/3]">
                    <img
                      src={p.images[selectedImage]}
                      alt={p.name}
                      className="h-full w-full object-cover transition-all duration-700"
                    />
                  </div>
                  {p.compareAtPrice && (
                    <div className="absolute left-4 top-4 inline-flex items-center rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold text-white shadow-lg">
                      {Math.round((1 - p.price / p.compareAtPrice) * 100)}% OFF
                    </div>
                  )}
                  <div className="absolute right-4 top-4 flex gap-2">
                    <button
                      onClick={() => toggleWishlist(p.id)}
                      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 backdrop-blur-sm text-neutral-700 transition-all hover:bg-white hover:shadow-md active:scale-95"
                    >
                      <Heart className={`h-4 w-4 ${isWishlisted ? "fill-brand-500 text-brand-500" : ""}`} />
                    </button>
                    <button
                      onClick={() => enquiryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
                      aria-label="Jump to enquiry form"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 backdrop-blur-sm text-neutral-700 transition-all hover:bg-white hover:shadow-md active:scale-95"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {p.images.length > 1 && (
                  <div className="mt-3 flex gap-3">
                    {p.images.map((img, i) => (
                      <button
                        key={img}
                        onClick={() => setSelectedImage(i)}
                        className={`h-14 w-14 overflow-hidden rounded-xl border-2 transition-all ${
                          i === selectedImage
                            ? "border-brand-500 shadow-md"
                            : "border-transparent opacity-50 hover:opacity-100"
                        }`}
                      >
                        <img src={img} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Right — Details */}
            <div className="mt-16 lg:col-span-7 lg:mt-0">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="pt-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-brand-500">
                  {p.category}
                </p>
                <h1 className="mt-2 font-condensed text-3xl leading-[0.92] tracking-[-0.02em] text-text-primary-light sm:text-4xl">
                  {p.name}
                </h1>

                {/* Rating & Price row */}
                <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-4 w-4 ${n <= Math.round(p.rating) ? "fill-brand-400 text-brand-400" : "text-neutral-200"}`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium text-text-primary-light">{p.rating}</span>
                    <span className="text-sm text-text-secondary-light">({p.reviewCount} reviews)</span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-3xl font-bold tracking-tight text-text-primary-light sm:text-4xl">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                    {p.compareAtPrice && (
                      <span className="text-base text-text-secondary-light line-through">
                        ₹{p.compareAtPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                    {p.compareAtPrice && (
                      <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-[11px] font-semibold text-green-700 border border-green-200">
                        Save ₹{(p.compareAtPrice - p.price).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>

                {/* Divider */}
                <div className="mt-6 h-px bg-border-light" />

                {/* Description */}
                <p className="mt-6 text-base leading-relaxed text-text-secondary-light">
                  {p.description}
                </p>
              </motion.div>

              {/* Features */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="mt-10"
              >
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border-light" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-text-secondary-light/60">
                    What&apos;s Included
                  </span>
                  <div className="h-px flex-1 bg-border-light" />
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {p.features.map((f, i) => (
                    <motion.div
                      key={f}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="flex items-start gap-3 rounded-xl bg-white px-4 py-3.5 transition-all duration-300 hover:shadow-sm"
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/10">
                        <Check className="h-3.5 w-3.5 text-brand-500" />
                      </div>
                      <span className="text-sm leading-snug text-text-secondary-light">{f}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Specifications */}
              {p.specs && (
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-10"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-border-light" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-text-secondary-light/60">
                      Specifications
                    </span>
                    <div className="h-px flex-1 bg-border-light" />
                  </div>
                  <dl className="mt-5 divide-y divide-border-light rounded-2xl bg-white">
                    {Object.entries(p.specs).map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between px-5 py-3.5">
                        <dt className="text-sm text-text-secondary-light">{k}</dt>
                        <dd className="text-sm font-medium text-text-primary-light">{String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              )}

              {/* Enquiry */}
              <motion.div
                ref={enquiryRef}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="mt-12"
              >
                <div className="relative overflow-hidden rounded-2xl border border-brand-500/10 bg-gradient-to-br from-brand-500/[0.03] to-transparent p-6 sm:p-8">
                  <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />
                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <div className="h-px flex-1 bg-border-light" />
                      <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-text-secondary-light/60">
                        Place an Enquiry
                      </span>
                      <div className="h-px flex-1 bg-border-light" />
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <span className="text-sm font-medium text-text-primary-light">Quantity:</span>
                      <div className="flex items-center rounded-xl border border-border-light bg-white">
                        <button
                          onClick={() => setQuantity(Math.max(p.minOrder, quantity - 1))}
                          className="flex h-10 w-10 items-center justify-center text-text-secondary-light transition-colors hover:text-text-primary-light"
                        >
                          <span className="text-lg font-medium leading-none">−</span>
                        </button>
                        <span className="flex h-10 w-16 items-center justify-center text-sm font-semibold text-text-primary-light tabular-nums">
                          {quantity}
                        </span>
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          className="flex h-10 w-10 items-center justify-center text-text-secondary-light transition-colors hover:text-text-primary-light"
                        >
                          <span className="text-lg font-medium leading-none">+</span>
                        </button>
                      </div>
                      <span className="text-xs text-text-secondary-light/60">Min: {p.minOrder}</span>
                    </div>

                    {!showForm ? (
                      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        <Button
                          size="lg"
                          className="flex-1"
                          icon={<Send className="h-4 w-4" />}
                          onClick={() => setShowForm(true)}
                        >
                          Send Enquiry
                        </Button>
                        <Button
                          variant="outline"
                          size="lg"
                          className="flex-1"
                          icon={<ShoppingBag className="h-4 w-4" />}
                          onClick={() => {
                            addToCart({
                              id: p.id,
                              variantId: p.id,
                              productId: p.id,
                              slug: p.slug,
                              productName: p.name,
                              variantName: p.category,
                              price: p.price,
                              imageUrl: p.images[0],
                              quantity,
                            });
                            success(`${p.name} added to cart.`);
                          }}
                        >
                          Add to Cart
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-5 space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <input
                              placeholder="Your name *"
                              value={form.name}
                              onChange={(e) => { setForm({ ...form, name: e.target.value }); setFormErrors({ ...formErrors, name: "" }); }}
                              className={`h-11 w-full rounded-xl border bg-white px-4 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 ${
                                formErrors.name ? "border-red-400 focus:ring-red-400" : "border-border-light focus:ring-brand-500"
                              }`}
                            />
                            {formErrors.name && <p className="mt-1 text-xs text-red-500">{formErrors.name}</p>}
                          </div>
                          <div>
                            <input
                              placeholder="Email *"
                              type="email"
                              value={form.email}
                              onChange={(e) => { setForm({ ...form, email: e.target.value }); setFormErrors({ ...formErrors, email: "" }); }}
                              className={`h-11 w-full rounded-xl border bg-white px-4 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 ${
                                formErrors.email ? "border-red-400 focus:ring-red-400" : "border-border-light focus:ring-brand-500"
                              }`}
                            />
                            {formErrors.email && <p className="mt-1 text-xs text-red-500">{formErrors.email}</p>}
                          </div>
                          <div>
                            <input
                              placeholder="Phone *"
                              value={form.phone}
                              onChange={(e) => { setForm({ ...form, phone: e.target.value }); setFormErrors({ ...formErrors, phone: "" }); }}
                              className={`h-11 w-full rounded-xl border bg-white px-4 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 ${
                                formErrors.phone ? "border-red-400 focus:ring-red-400" : "border-border-light focus:ring-brand-500"
                              }`}
                            />
                            {formErrors.phone && <p className="mt-1 text-xs text-red-500">{formErrors.phone}</p>}
                          </div>
                          <div>
                            <input
                              placeholder="Company"
                              value={form.company}
                              onChange={(e) => setForm({ ...form, company: e.target.value })}
                              className="h-11 w-full rounded-xl border border-border-light bg-white px-4 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 focus:ring-brand-500"
                            />
                          </div>
                        </div>
                        <textarea
                          rows={3}
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          placeholder="Additional requirements or message..."
                          className="w-full rounded-xl border border-border-light bg-white px-4 py-3 text-sm text-text-primary-light placeholder:text-text-secondary-light/50 focus:outline-none focus:ring-1 focus:ring-brand-500"
                        />
                        <div className="flex gap-3">
                          <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                            Cancel
                          </Button>
                          <Button onClick={handleSubmit} loading={sending} className="flex-1">
                            Submit Enquiry
                          </Button>
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-4 text-xs text-text-secondary-light/50">
                      <span className="inline-flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5" /> Pan-India Delivery
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" /> Response within 24h
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Shield className="h-3.5 w-3.5" /> Quality Guaranteed
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          RELATED PRODUCTS
      ═══════════════════════════════════════════════════════ */}
      {related.length > 0 && (
        <section className="border-t border-border-light bg-[#FAF9F7] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-end justify-between"
            >
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-text-primary-light sm:text-3xl">
                  More in {p.category}
                </h2>
                <p className="mt-1 text-sm text-text-secondary-light">Explore similar products</p>
              </div>
              <Link
                href="/products"
                className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-brand-500 transition-colors hover:text-brand-400"
              >
                View All <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
              </Link>
            </motion.div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((rp, i) => (
                <motion.div
                  key={rp.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={`/products/${rp.slug}`}
                    className="group block rounded-2xl border border-border-light bg-white p-3 transition-all duration-300 hover:shadow-elevated hover:-translate-y-0.5"
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-xl bg-bg-primary">
                      <img
                        src={rp.images[0]}
                        alt={rp.name}
                        className="h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="mt-3 px-0.5">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-500">
                        {rp.category}
                      </p>
                      <h3 className="mt-1 text-sm font-semibold text-text-primary-light transition-colors group-hover:text-brand-600">
                        {rp.name}
                      </h3>
                      <p className="mt-1 text-lg font-bold text-text-primary-light">
                        ₹{rp.price.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
