import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple, transparent pricing for corporate gifting. Start with a free trial — no credit card required.",
};

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: null,
    description: "Perfect for small teams exploring corporate gifting.",
    features: [
      "Up to 50 recipients per program",
      "Basic gift catalogue",
      "Standard delivery",
      "Email support",
    ],
    cta: "Start free trial",
    href: "/register",
    popular: false,
  },
  {
    name: "Growth",
    price: "₹999",
    period: "/month",
    description: "For growing teams that need more scale and control.",
    features: [
      "Up to 500 recipients per program",
      "Full gift catalogue",
      "Branded packaging",
      "Bulk upload & scheduling",
      "Priority support",
    ],
    cta: "Start free trial",
    href: "/register",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: null,
    description: "For organisations with complex gifting needs at scale.",
    features: [
      "Unlimited recipients",
      "Dedicated account manager",
      "Custom onboarding & training",
      "Dedicated account manager",
      "Custom reporting & API access",
    ],
    cta: "Contact sales",
    href: "/contact",
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-neutral-900 py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-400">Pricing</span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Simple, transparent pricing
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/60">
            Start free. Scale as you grow. No hidden fees, no surprises.
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl border p-6 transition-all duration-300 hover:shadow-elevated ${
                  plan.popular
                    ? "border-brand-500/30 bg-white shadow-lg ring-1 ring-brand-500/10"
                    : "border-neutral-100 bg-white"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-4 py-1 text-xs font-semibold text-white">
                    Most popular
                  </div>
                )}
                <div className="pt-2">
                  <h2 className="text-xl font-bold text-neutral-900">{plan.name}</h2>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold tracking-tight text-neutral-900">{plan.price}</span>
                    {plan.period && <span className="text-sm text-neutral-400">{plan.period}</span>}
                  </div>
                  <p className="mt-2 text-sm text-neutral-500">{plan.description}</p>
                </div>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-neutral-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`mt-6 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all active:scale-[0.97] ${
                    plan.popular
                      ? "bg-neutral-900 text-white hover:bg-neutral-800"
                      : "border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  {plan.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-t border-neutral-100 bg-neutral-50/50 py-10">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">
            Trusted by 500+ enterprises across India
          </p>
        </div>
      </section>
    </div>
  );
}
