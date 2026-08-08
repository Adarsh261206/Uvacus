"use client";

import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useCartStore } from "@/stores/cart.store";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const subtotal = useCartStore((s) => s.subtotal());
  const { success, error } = useToast();
  const [requesting, setRequesting] = useState(false);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", company: "" });
  const [contactError, setContactError] = useState<string | null>(null);

  function validateContact() {
    if (!contact.name.trim()) return "Name is required";
    if (!contact.email.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) return "Invalid email address";
    return null;
  }

  async function handleRequestQuote() {
    const validationError = validateContact();
    setContactError(validationError);
    if (validationError) return;
    setRequesting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          company: contact.company,
          quantity: 1,
          message: `Quote requested by ${contact.name} (${contact.email}${contact.phone ? `, ${contact.phone}` : ""}) for cart:\n${items
            .map((i) => `- ${i.productName} (${i.variantName}) x${i.quantity} — ₹${(i.price * i.quantity).toLocaleString("en-IN")}`)
            .join("\n")}`,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to submit request");
      }
      success("Quote request sent! We'll respond within 24 hours.");
      clearCart();
      setContact({ name: "", email: "", phone: "", company: "" });
    } catch (err) {
      error((err as Error).message || "Something went wrong. Please try again.");
    } finally {
      setRequesting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-7xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100">
          <ShoppingBag className="h-7 w-7 text-neutral-400" />
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight text-neutral-900">Your cart is empty</h1>
        <p className="mt-2 max-w-sm text-sm text-neutral-500">
          Browse our catalog and add products you&apos;re interested in. Send a quote request when you&apos;re ready.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-neutral-900 px-7 text-sm font-semibold text-white transition-all hover:bg-neutral-800"
        >
          Browse Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Your Cart</h1>
      <p className="mt-2 text-sm text-neutral-500">{items.reduce((s, i) => s + i.quantity, 0)} items selected</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div key={item.variantId} className="flex gap-4 rounded-2xl border border-neutral-100 bg-white p-4">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.productName} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">No image</div>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between py-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={item.slug ? `/products/${item.slug}` : `/products/${item.id}`}
                      className="text-sm font-semibold text-neutral-900 transition-colors hover:text-brand-600"
                    >
                      {item.productName}
                    </Link>
                    <p className="mt-0.5 text-xs text-neutral-500">{item.variantName}</p>
                  </div>
                  <button
                    onClick={() => removeItem(item.variantId)}
                    aria-label="Remove item"
                    className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-neutral-200">
                    <button
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="flex h-8 w-8 items-center justify-center text-neutral-500 transition-colors hover:text-neutral-900"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold text-neutral-900 tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="flex h-8 w-8 items-center justify-center text-neutral-500 transition-colors hover:text-neutral-900"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-neutral-900">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-2xl border border-neutral-100 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="font-medium text-neutral-900">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Shipping</span>
              <span className="font-medium text-neutral-900">To be quoted</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>GST</span>
              <span className="font-medium text-neutral-900">To be quoted</span>
            </div>
          </div>
          <div className="mt-4 border-t border-neutral-100 pt-4">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-neutral-900">Estimated total</span>
              <span className="text-lg font-bold text-neutral-900">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-neutral-100 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Your details</p>
            <input
              value={contact.name}
              onChange={(e) => { setContact({ ...contact, name: e.target.value }); setContactError(null); }}
              placeholder="Your name *"
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
            <input
              value={contact.email}
              onChange={(e) => { setContact({ ...contact, email: e.target.value }); setContactError(null); }}
              placeholder="Email *"
              type="email"
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
            <input
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              placeholder="Phone"
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
            <input
              value={contact.company}
              onChange={(e) => setContact({ ...contact, company: e.target.value })}
              placeholder="Company"
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
            {contactError && <p className="text-xs text-red-500">{contactError}</p>}
          </div>

          <Button
            size="lg"
            className="mt-5 w-full"
            loading={requesting}
            onClick={handleRequestQuote}
          >
            Request Quote
          </Button>
          <p className="mt-3 text-center text-xs text-neutral-500">
            Bulk &amp; corporate pricing applied on quote — our team responds within 24 hours.
          </p>
          <button
            onClick={clearCart}
            className="mt-4 w-full text-center text-xs text-neutral-400 transition-colors hover:text-neutral-600"
          >
            Clear cart
          </button>
        </div>
      </div>
    </div>
  );
}
