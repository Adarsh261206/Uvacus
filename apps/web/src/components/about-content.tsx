"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Gift,
  Heart,
  Package,
  Shield,
  Sparkles,
  Target,
  Truck,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

import { CountUp } from "@/components/shared/count-up";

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

const STATS = [
  { value: 500, suffix: "+", label: "Enterprise clients" },
  { value: 29000, suffix: "+", label: "Deliveries made" },
  { value: 98, suffix: "%", label: "Client retention" },
  { value: 8, suffix: " yrs", label: "In business" },
];

const PROCESS = [
  { step: "01", icon: Gift, title: "Discover", desc: "Brand, audience, occasion — we map it all." },
  { step: "02", icon: Sparkles, title: "Curate", desc: "Handpicked picks from 9 categories. Mock-ups in 48h." },
  { step: "03", icon: Package, title: "Produce & Pack", desc: "Branded, packed, inspected. Every single unit." },
  { step: "04", icon: Truck, title: "Deliver", desc: "29,000+ pin codes. Real-time tracking. On time." },
];

const VALUES = [
  { icon: Heart, title: "Thoughtful Gifting", desc: "Every gift is a moment. We make it count." },
  { icon: Shield, title: "Reliability", desc: "50 units or 50,000. Same quality. Same deadline." },
  { icon: Target, title: "Data-Driven", desc: "Track satisfaction. Measure ROI. Refine strategy." },
  { icon: Trophy, title: "Quality Promise", desc: "If it doesn't meet our bar, it doesn't ship." },
];

export default function AboutContent() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <div className="bg-bg-light">

      {/* ═══ HERO ═══ */}
      <section ref={heroRef} className="relative min-h-[80vh] overflow-hidden bg-[#0F0F10]">
        <div className="absolute inset-0">
          <div className="absolute left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-brand-500/[0.04] blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-brand-500/[0.03] blur-[100px]" />
        </div>
        <div className="absolute inset-0 bg-noise opacity-[0.03]" />

        <motion.div
          style={{ opacity: heroOpacity, y: heroTextY }}
          className="relative z-10 mx-auto flex min-h-[80vh] max-w-[1600px] flex-col items-center justify-center px-6 pt-[140px] pb-20 text-center lg:px-[120px]"
        >
          <Reveal delay={0.1}>
            <span className="text-[10px] font-semibold tracking-[0.32em] text-brand-400 uppercase">About Us</span>
          </Reveal>
          <Reveal delay={0.2}>
            <h1 className="mt-6 font-display text-[11vw] leading-[0.92] font-bold tracking-[-0.02em] text-white sm:text-7xl lg:text-8xl xl:text-[7rem]">
              We make gifting<br />
              <span className="text-brand-500">effortless.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.4}>
            <p className="mx-auto mt-8 max-w-lg text-base text-white/40">
              Corporate gifting shouldn&apos;t be a logistics project. We made it effortless for 500+ enterprises.
            </p>
          </Reveal>
          <Reveal delay={0.55}>
            <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row">
              <Link href="/products" className="group inline-flex h-13 items-center gap-3 rounded-full bg-brand-500 px-8 text-[13px] font-semibold tracking-[0.12em] text-white uppercase transition-all duration-300 hover:-translate-y-[2px] hover:bg-brand-400 hover:shadow-[0_16px_40px_-10px_rgba(255,90,31,0.5)]">
                Explore Collection
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link href="/contact" className="inline-flex h-13 items-center gap-2 rounded-full border border-white/15 px-8 text-[13px] font-semibold tracking-[0.12em] text-white/70 uppercase transition-all duration-300 hover:border-white/30 hover:text-white">
                Talk to Sales
              </Link>
            </div>
          </Reveal>
        </motion.div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="border-y border-border-light bg-bg-light">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 lg:grid-cols-4 px-6 lg:px-[120px]">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.1} className={`py-10 ${i < 3 ? "border-r border-border-light" : ""} ${i < 2 ? "border-b lg:border-b-0" : ""}`}>
              <p className="font-display text-4xl font-bold tracking-tight text-text-primary-light sm:text-5xl">
                <CountUp end={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-[9px] font-medium tracking-[0.24em] text-text-secondary-light uppercase">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ STORY ═══ */}
      <section className="flex min-h-[80vh] flex-col justify-center border-t border-border-light bg-bg-light py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <div className="grid items-center gap-16 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal>
                <span className="text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">Our Story</span>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="mt-6 font-display text-4xl font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl lg:text-6xl">
                  Born from<span className="font-serif font-medium italic text-brand-500"> frustration.</span>
                </h2>
              </Reveal>
              <Reveal delay={0.2}>
                <p className="mt-8 max-w-md text-base text-text-secondary-light">
                  HR teams spent months sourcing gifts that arrived late and looked generic. We built something better.
                </p>
              </Reveal>
              <Reveal delay={0.3}>
                <p className="mt-4 max-w-md text-sm text-text-secondary-light/60">
                  Today, 500+ companies across India trust UVACAS for employee gifting, client appreciation, and festival celebrations.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <Reveal delay={0.2}>
                <div className="relative overflow-hidden rounded-2xl bg-bg-primary p-10 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.12)]">
                  <div className="absolute inset-0 bg-noise opacity-[0.015] pointer-events-none" />
                  <div className="relative">
                    <p className="font-serif text-lg italic text-text-secondary-light">
                      &ldquo;A gift is the only conversation that needs no words.&rdquo;
                    </p>
                    <div className="mt-6 h-px bg-border-light" />
                    <div className="mt-6 grid grid-cols-3 gap-px border border-border-light bg-border-light">
                      {[
                        { uid: "w1", end: 29000, suffix: "+", label: "Gifts delivered" },
                        { uid: "w2", end: 24, suffix: "h", label: "Brief to shortlist" },
                        { uid: "w3", end: 5, suffix: "d", label: "Avg. dispatch" },
                      ].map((s) => (
                        <div key={s.uid} className="bg-bg-light px-5 py-7">
                          <p className="font-display text-2xl font-bold tracking-tight text-text-primary-light sm:text-3xl">
                            <CountUp end={s.end} suffix={s.suffix} />
                          </p>
                          <p className="mt-2 text-[9px] font-medium tracking-[0.22em] text-text-secondary-light uppercase">{s.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ PROCESS ═══ */}
      <section className="border-t border-border-light bg-bg-light-alt py-28 lg:py-36">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-[120px]">
          <Reveal>
            <span className="text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">How We Work</span>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-display text-4xl font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl">
              Four steps.<span className="font-serif font-medium italic text-brand-500"> Zero hassle.</span>
            </h2>
          </Reveal>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((p, i) => (
              <Reveal key={p.step} delay={i * 0.1}>
                <div className="group rounded-2xl border border-border-light bg-white p-6 transition-all duration-500 hover:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.08)] hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-900 text-white transition-transform duration-300 group-hover:scale-110">
                      <p.icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-3xl font-bold text-neutral-100 transition-colors duration-300 group-hover:text-brand-500/20">{p.step}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-text-primary-light">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary-light">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ VALUES ═══ */}
      <section className="border-t border-border-light bg-bg-light py-28 lg:py-36">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-[120px]">
          <Reveal>
            <span className="text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">Our Values</span>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-display text-4xl font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl">
              What drives us<span className="font-serif font-medium italic text-brand-500"> every day.</span>
            </h2>
          </Reveal>

          <div className="mt-16 grid gap-6 sm:grid-cols-2">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.1}>
                <div className="group flex gap-5 rounded-2xl border border-border-light bg-white p-7 transition-all duration-500 hover:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.08)]">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500 transition-all duration-300 group-hover:bg-brand-500 group-hover:text-white">
                    <v.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-text-primary-light">{v.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary-light">{v.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="relative overflow-hidden border-t border-border-light bg-[#0F0F10] py-28 lg:py-36">
        <div className="absolute inset-0">
          <div className="absolute left-1/3 top-1/2 h-[400px] w-[400px] -translate-y-1/2 rounded-full bg-brand-500/[0.06] blur-[100px]" />
        </div>
        <div className="relative z-10 mx-auto max-w-2xl px-6 text-center lg:px-8">
          <Reveal>
            <h2 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Ready to transform your gifting?
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-6 text-sm text-white/40">
              500+ companies. One platform. Zero hassle.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link href="/contact" className="group inline-flex h-13 items-center gap-3 rounded-full bg-brand-500 px-8 text-[13px] font-semibold tracking-[0.12em] text-white uppercase transition-all duration-300 hover:-translate-y-[2px] hover:bg-brand-400 hover:shadow-[0_16px_40px_-10px_rgba(255,90,31,0.5)]">
                Talk to Sales
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link href="/products" className="inline-flex h-13 items-center gap-2 rounded-full border border-white/15 px-8 text-[13px] font-semibold tracking-[0.12em] text-white/70 uppercase transition-all duration-300 hover:border-white/30 hover:text-white">
                Browse Products
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

    </div>
  );
}
