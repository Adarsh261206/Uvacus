"use client"

import { motion, useMotionValue, useScroll, useSpring, useTransform, AnimatePresence } from "framer-motion"
import { ArrowRight, ArrowUpRight, Plus, Quote } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { BrandLogo } from "@/components/shared/brand-logo"
import { CountUp } from "@/components/shared/count-up"
import { Preloader } from "@/components/shared/preloader"
import { cn } from "@/lib/utils"
import { useProductStore } from "@/stores/products.store"

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1]

/* ─────────────────────────── Animation primitives ─────────────────────────── */

function SplitWords({
  text,
  className,
  delay = 0,
  mount = false,
}: {
  text: string
  className?: string
  delay?: number
  mount?: boolean
}) {
  const words = useMemo(
    () => text.split(" ").map((w, i) => ({ word: w, uid: `${w}-${i}` })),
    [text],
  )
  return (
    <span className={className}>
      {words.map(({ word, uid }) => (
        <span
          key={uid}
          className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-top"
        >
          <motion.span
            initial={{ y: "115%" }}
            animate={mount ? { y: 0 } : undefined}
            whileInView={mount ? undefined : { y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: delay + 0.08, duration: 1, ease: EASE }}
            className="inline-block will-change-transform"
          >
            {word}
            {"\u00A0"}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  blur = true,
  mount = false,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
  blur?: boolean
  mount?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: blur ? "blur(8px)" : "blur(0px)" }}
      animate={mount ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
      whileInView={mount ? undefined : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ delay, duration: 1, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function ImageReveal({
  src,
  alt,
  className,
  imgClassName,
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  priority?: boolean
  sizes?: string
}) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <motion.div
        initial={{ scale: 1.15, opacity: 0.9 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 1.4, ease: EASE }}
        className="absolute inset-0 will-change-transform"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("h-full w-full object-cover", imgClassName)}
        />
      </motion.div>
    </div>
  )
}

function Magnetic({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 16, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 200, damping: 16, mass: 0.4 })

  const onMove = useCallback(
    (e: React.MouseEvent) => {
      const rect = ref.current?.getBoundingClientRect()
      if (!rect) return
      x.set((e.clientX - rect.left - rect.width / 2) * 0.32)
      y.set((e.clientY - rect.top - rect.height / 2) * 0.32)
    },
    [x, y],
  )
  const onLeave = useCallback(() => {
    x.set(0)
    y.set(0)
  }, [x, y])

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  )
}

function SectionHead({
  index,
  label,
  title,
  desc,
}: {
  index: string
  label: string
  title: React.ReactNode
  desc?: string
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-7">
        <Reveal>
          <p className="flex items-center gap-4 text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">
            <span className="font-serif text-sm font-normal italic lowercase text-text-secondary-light">{index}</span>
            <span className="h-px w-10 bg-text-primary-light/20" />
            {label}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-7 font-display text-4xl leading-[0.98] font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl lg:text-6xl">
            {title}
          </h2>
        </Reveal>
      </div>
      {desc && (
        <div className="lg:col-span-4 lg:col-start-9">
          <Reveal delay={0.2}>
            <p className="text-sm leading-relaxed text-text-secondary-light">{desc}</p>
          </Reveal>
        </div>
      )}
    </div>
  )
}

const BRANDS_ROW1 = [
  { name: "Tata Group", color: "#1B3A5C" },
  { name: "Reliance", color: "#003366" },
  { name: "Infosys", color: "#007CC3" },
  { name: "Wipro", color: "#005597" },
  { name: "HDFC Bank", color: "#004C8F" },
  { name: "Mahindra", color: "#E4002B" },
]

const BRANDS_ROW2 = [
  { name: "ITC", color: "#0066B3" },
  { name: "Bajaj", color: "#003580" },
  { name: "Godrej", color: "#00843D" },
  { name: "Asian Paints", color: "#ED1C24" },
  { name: "L&T", color: "#1A3668" },
  { name: "Maruti Suzuki", color: "#1C305B" },
]

const BRANDS_ROW3 = [
  { name: "SBI", color: "#220066" },
  { name: "Adani", color: "#003366" },
  { name: "TCS", color: "#0066CC" },
  { name: "HCL", color: "#0066B3" },
  { name: "Bharti Airtel", color: "#ED1C24" },
  { name: "Nestle", color: "#7B0046" },
]

const BRANDS_ROW4 = [
  { name: "Samsung", color: "#034EA2" },
  { name: "Unilever", color: "#1F36C7" },
  { name: "PepsiCo", color: "#004B93" },
  { name: "Nokia", color: "#005AFF" },
  { name: "Siemens", color: "#009999" },
  { name: "Coca-Cola", color: "#F40009" },
]

const IMG = (name: string) => `/images/products/${name.replace(/\s+/g, "%20")}`

const FAQ_ITEMS = [
  {
    q: "What is the minimum order quantity?",
    a: "There is none. Programmes start from a single sample box and scale to 50,000+ units. Our structure adapts to your volume — never the other way around.",
  },
  {
    q: "How fast can you deliver?",
    a: "Physical samples reach you within 48 hours. Bulk programmes dispatch within 5–10 working days across 29,000+ pincodes, with individual tracking and proof of delivery.",
  },
  {
    q: "Can everything be branded?",
    a: "Yes. Products, packaging, tissue, ribbon, inserts, and even the courier box can carry your identity. Digital mockups are approved before any bulk commitment.",
  },
  {
    q: "Do you manage logistics end to end?",
    a: "Fully. Address validation, individual dispatch, real-time tracking, and automatic delivery reports — one team owns the journey until every box is in hand.",
  },
  {
    q: "Can we see samples before committing?",
    a: "Every programme begins with physical samples and approved mockups. No bulk production happens until your team has held the product in hand.",
  },
]

function FaqItem({
  q,
  a,
  open,
  onToggle,
}: {
  q: string
  a: string
  open: boolean
  onToggle: () => void
}) {
  return (
    <div className="border-t border-border-light last:border-b">
      <button
        onClick={onToggle}
        className="group flex w-full items-center justify-between gap-8 py-7 text-left"
      >
        <span className="font-display text-lg font-semibold tracking-tight text-text-primary-light sm:text-xl">
          {q}
        </span>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="shrink-0 text-text-secondary-light"
        >
          <Plus className="h-5 w-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="max-w-xl pb-7 text-sm leading-relaxed text-text-secondary-light">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────── */

export default function HomePage() {
  const products = useProductStore((s) => s.products)
  const init = useProductStore((s) => s.init)
  const [booted, setBooted] = useState(false)
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const featured = useMemo(() => {
    const rated = products.filter((p) => p.rating >= 4.5)
    return rated.length >= 4 ? rated.slice(0, 4) : products.slice(0, 4)
  }, [products])

  useEffect(() => {
    init()
  }, [init])

  useEffect(() => {
    const t = setTimeout(() => setBooted(true), 4500)
    return () => clearTimeout(t)
  }, [])

  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] })
  const heroScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.15])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, -80])

  const ctaRef = useRef<HTMLElement>(null)
  const { scrollYProgress: ctaProgress } = useScroll({ target: ctaRef, offset: ["start end", "end end"] })
  const ctaScale = useTransform(ctaProgress, [0, 1], [1, 1.08])

  return (
    <div className="bg-bg-light">
      <AnimatePresence mode="wait">
        {!booted && <Preloader onDone={() => setBooted(true)} />}
      </AnimatePresence>

      {/* ── 01 · HERO ─────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden bg-bg-light">
        {/* Oversized background type */}
        <div className="pointer-events-none absolute top-1/2 -right-24 z-0 hidden -translate-y-1/2 select-none lg:block">
          <span className="font-condensed text-[340px] leading-none tracking-[-0.02em] text-text-primary-light opacity-[0.04]">
            GIFT
          </span>
        </div>

        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1600px] flex-col px-6 pt-[140px] pb-10 lg:px-[120px]">
          {/* Split: left 42% / right 58% */}
          <div className="grid flex-1 items-center gap-16 lg:grid-cols-12">
            {/* Left column */}
            <motion.div style={{ opacity: heroOpacity, y: heroTextY }} className="pt-16 lg:col-span-5 lg:pt-0">
              <Reveal delay={0.3} y={18} mount>
                <div className="flex items-center gap-4">
                  <span className="h-px w-12 bg-text-primary-light/25" />
                  <span className="text-[10px] font-semibold tracking-[0.32em] text-text-secondary-light uppercase">
                    The art of corporate gifting
                  </span>
                </div>
              </Reveal>

              <h1 className="mt-8 font-display text-[13vw] leading-[0.94] font-bold tracking-[-0.02em] text-text-primary-light sm:text-8xl lg:text-[5.5rem] xl:text-7xl">
                <SplitWords text="THE ART" delay={0.35} mount />
                <br />
                <SplitWords text="OF" delay={0.42} mount />
                <br />
                <span className="text-brand-500">
                  <SplitWords text="CORPORATE" delay={0.49} mount />
                </span>
                <br />
                <SplitWords text="GIFTING" delay={0.56} mount />
              </h1>

              <Reveal delay={0.85} y={22} className="mt-10" mount>
                <p className="max-w-[420px] text-base leading-relaxed text-text-secondary-light">
                  Curating premium gifting experiences for enterprises across India — from concept
                  and sourcing to packaging and nationwide delivery.
                </p>
              </Reveal>

              <Reveal delay={1} y={22} className="mt-12" mount>
                <div className="flex flex-col items-start gap-7 sm:flex-row sm:items-center">
                  <Magnetic>
                    <Link
                      href="/products"
                      className="group inline-flex h-14 items-center gap-3 rounded-full bg-brand-500 px-8 text-[13px] font-semibold tracking-[0.12em] text-white uppercase transition-all duration-300 hover:-translate-y-[3px] hover:bg-brand-400 hover:shadow-[0_16px_40px_-10px_rgba(255,90,31,0.5)]"
                    >
                      Explore Collection
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </Magnetic>
                  <Magnetic>
                    <Link
                      href="/contact"
                      className="group inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.12em] text-text-primary-light uppercase"
                    >
                      Book Private Demo
                      <ArrowRight className="h-4 w-4 text-brand-500 transition-transform duration-300 group-hover:translate-x-1.5" />
                    </Link>
                  </Magnetic>
                </div>
              </Reveal>
            </motion.div>

            {/* Right column — oversized image */}
            <div className="relative lg:col-span-7">
              <div className="relative h-[49vh] overflow-hidden sm:h-[54vh] lg:h-[72vh]">
                <motion.div
                  style={{ scale: heroScale }}
                  className="absolute -top-[5%] -right-[6%] -bottom-[5%] left-[2%] will-change-transform"
                >
                  <Image
                    src="/images/hero/hero-b.jpg"
                    alt="Signature corporate gift — studio photography"
                    fill
                    priority
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    fetchPriority="high"
                    className="object-cover"
                  />
                </motion.div>
                {/* soft shadow */}
                <div className="pointer-events-none absolute bottom-[-6%] left-[10%] right-[20%] h-28 rounded-full bg-black/15 blur-3xl" />
              </div>

              {/* Bottom-right micro detail */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6, duration: 0.8 }}
                className="absolute right-0 bottom-10 flex items-center gap-3 lg:right-6"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                <span className="text-[9px] font-medium tracking-[0.28em] text-text-secondary-light uppercase">
                  Current Collection — Signature Series
                </span>
              </motion.div>
            </div>
          </div>

          {/* Bottom row: scroll cue + stats bar */}
          <Reveal delay={1.15} y={16} mount>
            <div className="flex items-end justify-between gap-10">
              <div className="flex items-center gap-4 pb-1">
                <motion.span
                  animate={{ scaleY: [0, 1, 0], y: [0, 10, 0] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  className="h-12 w-px origin-top bg-gradient-to-b from-brand-500 to-transparent"
                />
                <span className="text-[9px] font-medium tracking-[0.36em] text-text-secondary-light uppercase">
                  Scroll
                </span>
              </div>

              <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-6 border-t border-border-light pt-6 sm:grid-cols-4">
                {[
                  { uid: "st1", end: 500, suffix: "+", label: "Enterprise Clients" },
                  { uid: "st2", end: 29000, suffix: "+", label: "Deliveries" },
                  { uid: "st3", end: 98, suffix: "%", label: "Repeat Customers" },
                  { uid: "st4", value: "4.9\u2605", label: "Client Satisfaction" },
                ].map((s) => (
                  <div key={s.uid} className="flex flex-col gap-1.5">
                    <p className="font-display text-2xl font-bold tracking-tight text-text-primary-light sm:text-3xl">
                      {s.value ?? <CountUp end={s.end} suffix={s.suffix} />}
                    </p>
                    <p className="text-[9px] font-medium tracking-[0.24em] text-text-secondary-light uppercase">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 02 · WHY UVACAS ───────────────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <div className="grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="flex items-center gap-4 text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">
                  <span className="font-serif text-sm font-normal italic lowercase text-text-secondary-light">02</span>
                  <span className="h-px w-10 bg-text-primary-light/20" />
                  Why UVACAS
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="mt-8 font-display text-4xl leading-[1.02] font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl lg:text-6xl">
                  A gift is the only conversation
                  <span className="font-serif font-medium italic text-brand-500"> that needs no words.</span>
                </h2>
              </Reveal>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <Reveal delay={0.2}>
                <p className="max-w-xl text-lg leading-relaxed text-text-secondary-light">
                  For eight years we have helped over 500 enterprises say what words cannot — with
                  objects chosen carefully, wrapped beautifully, and delivered on time.
                </p>
              </Reveal>
              <Reveal delay={0.3}>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-text-secondary-light/80">
                  Every programme is treated as a brand moment: the anticipation, the reveal, the
                  gratitude. These are the details our clients never have to think about.
                </p>
              </Reveal>

              <Reveal delay={0.4} className="mt-16">
                <div className="grid grid-cols-3 gap-px border border-border-light bg-border-light">
                  {[
                    { uid: "wy1", end: 98, suffix: "%", label: "Repeat rate" },
                    { uid: "wy2", end: 24, suffix: "h", label: "Brief to shortlist" },
                    { uid: "wy3", end: 5, suffix: "d", label: "Avg. dispatch" },
                  ].map((s) => (
                    <div key={s.uid} className="bg-bg-light px-5 py-7">
                      <p className="font-display text-3xl font-bold tracking-tight text-text-primary-light">
                        <CountUp end={s.end} suffix={s.suffix} />
                      </p>
                      <p className="mt-2 text-[9px] font-medium tracking-[0.22em] text-text-secondary-light uppercase">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── 03 · COLLECTIONS ──────────────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <SectionHead
            index="03"
            label="Collections"
            title="Crafted for the moment."
            desc="Four signature programmes. Each one built around a real ritual — onboarding, appreciation, festivals, recognition."
          />

          <div className="mt-20 space-y-24">
            {featured.slice(0, 3).map((p, i) => (
              <Link key={p.id} href={`/products/${p.slug}`} className="group block">
                <div className={cn("grid items-center gap-10 lg:grid-cols-12 lg:gap-16", i % 2 === 1 && "lg:[direction:rtl]")}>
                  <div className="lg:col-span-7 lg:[direction:ltr]">
                    <div className="relative aspect-[16/11] w-full overflow-hidden">
                      <ImageReveal src={p.images[0] ?? IMG("Elevate kit.jpeg")} alt={p.name} className="h-full w-full" />
                      <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-700 group-hover:bg-black/[0.04]" />
                    </div>
                  </div>
                  <div className="lg:col-span-4 lg:col-start-9 lg:[direction:ltr]">
                    <p className="font-serif text-lg italic text-text-secondary-light">
                      {String(i + 1).padStart(2, "0")} — {p.category}
                    </p>
                    <h3 className="mt-4 font-display text-3xl font-bold tracking-tight text-text-primary-light transition-colors duration-500 group-hover:text-brand-500 sm:text-4xl">
                      {p.name}
                    </h3>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-text-secondary-light">
                      {p.shortDescription}
                    </p>
                    <div className="mt-8 flex items-center gap-10 border-t border-border-light pt-6">
                      <div>
                        <p className="text-[9px] font-medium tracking-[0.24em] text-text-secondary-light uppercase">From</p>
                        <p className="mt-1.5 font-display text-xl font-bold text-text-primary-light">
                          ₹{p.price.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-medium tracking-[0.24em] text-text-secondary-light uppercase">Min. order</p>
                        <p className="mt-1.5 font-display text-xl font-bold text-text-primary-light">{p.minOrder ?? "Custom"}</p>
                      </div>
                      <span className="ml-auto inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-text-primary-light uppercase transition-colors group-hover:text-brand-500">
                        View kit
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 04 · FEATURED SIGNATURE KIT ───────────────────────────── */}
      {featured[3] && (
        <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light-alt py-28 lg:py-36">
          <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
            <div className="grid items-center gap-16 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:h-[76vh]">
                  <ImageReveal
                    src={featured[3].images[0] ?? IMG("Elevate kit.jpeg")}
                    alt={featured[3].name}
                    className="h-full w-full"
                    sizes="(min-width: 1024px) 58vw, 100vw"
                  />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-black/[0.06] ring-inset" />
                </div>
              </div>
              <div className="order-1 lg:order-2 lg:col-span-4 lg:col-start-9">
                <Reveal>
                  <p className="flex items-center gap-4 text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">
                    <span className="font-serif text-sm font-normal italic lowercase text-text-secondary-light">04</span>
                    <span className="h-px w-10 bg-text-primary-light/20" />
                    Signature
                  </p>
                </Reveal>
                <Reveal delay={0.1}>
                  <h2 className="mt-7 font-display text-4xl leading-[0.98] font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl">
                    {featured[3].name}
                  </h2>
                </Reveal>
                <Reveal delay={0.2}>
                  <p className="mt-6 max-w-md text-base leading-relaxed text-text-secondary-light">
                    {featured[3].shortDescription}
                  </p>
                </Reveal>
                <Reveal delay={0.3}>
                  <div className="mt-10 flex items-center gap-12 border-t border-border-light pt-8">
                    <div>
                      <p className="text-[9px] font-medium tracking-[0.24em] text-text-secondary-light uppercase">From</p>
                      <p className="mt-1.5 font-display text-3xl font-bold text-text-primary-light">
                        ₹{featured[3].price.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] font-medium tracking-[0.24em] text-text-secondary-light uppercase">Min. order</p>
                      <p className="mt-1.5 font-display text-3xl font-bold text-text-primary-light">{featured[3].minOrder ?? "Custom"}</p>
                    </div>
                  </div>
                </Reveal>
                <Reveal delay={0.4}>
                  <Link
                    href={`/products/${featured[3].slug}`}
                    className="group mt-10 inline-flex h-14 items-center gap-3 rounded-full bg-brand-500 px-8 text-[13px] font-semibold tracking-[0.12em] text-white uppercase transition-all duration-300 hover:-translate-y-[3px] hover:bg-brand-400"
                  >
                    Explore this kit
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </Reveal>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 05 · INDUSTRIES SERVED ────────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <SectionHead
            index="05"
            label="Industries Served"
            title="Trusted across every sector."
            desc="From national banks to Series-C startups — gifting programmes that fit the culture of your industry."
          />

          <div className="mt-16">
            {[
              { name: "BFSI & Fintech", count: "180+ enterprises" },
              { name: "SaaS & Technology", count: "240+ enterprises" },
              { name: "Manufacturing & Automotive", count: "95+ enterprises" },
              { name: "Pharmaceuticals & Healthcare", count: "120+ enterprises" },
              { name: "FMCG & Retail", count: "110+ enterprises" },
              { name: "Consulting & Professional Services", count: "90+ enterprises" },
              { name: "E-commerce & Logistics", count: "75+ enterprises" },
              { name: "Education & Non-profits", count: "60+ enterprises" },
            ].map((ind, i) => (
              <Link
                key={ind.name}
                href="/contact"
                className="group flex items-center justify-between gap-6 border-t border-border-light py-7 transition-all duration-500 last:border-b hover:pl-4"
              >
                <div className="flex items-baseline gap-6">
                  <span className="font-serif text-sm italic text-text-secondary-light/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-xl font-semibold tracking-tight text-text-primary-light transition-colors duration-300 group-hover:text-brand-500 sm:text-2xl">
                    {ind.name}
                  </span>
                </div>
                <div className="flex items-center gap-6">
                  <span className="hidden text-[10px] font-medium tracking-[0.22em] text-text-secondary-light uppercase sm:block">
                    {ind.count}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-text-secondary-light/50 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-brand-500" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 06 · CUSTOMIZATION PROCESS ────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light-alt py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <SectionHead
            index="06"
            label="The Process"
            title="From brief to doorstep."
            desc="Three steps. One team. Nothing left to chance."
          />

          <div className="mt-20">
            {[
              {
                uid: "step-1",
                num: "01",
                title: "Tell us what matters",
                desc: "Occasion, budget, quantity, branding. A 30-minute brief is all it takes. Our curators respond with a shortlist within 24 hours.",
                img: IMG("The%20go%20to%20kit.jpeg"),
              },
              {
                uid: "step-2",
                num: "02",
                title: "Approve every detail",
                desc: "Choose products, refine packaging, approve digital mockups. Samples ship before any bulk commitment.",
                img: IMG("Tech%20kit-luxury.jpeg"),
              },
              {
                uid: "step-3",
                num: "03",
                title: "We deliver pan-India",
                desc: "Individually packaged, tracked in real time, delivered to 29,000+ pincodes. Feedback reaches you automatically.",
                img: IMG("Work%20from%20home%20kit.jpeg"),
              },
            ].map((step) => (
              <div
                key={step.uid}
                className="grid gap-10 border-t border-border-light py-16 last:border-b lg:grid-cols-12 lg:gap-16"
              >
                <div className="lg:col-span-2">
                  <p className="font-serif text-5xl italic leading-none text-brand-500/70">{step.num}</p>
                </div>
                <div className="lg:col-span-5">
                  <Reveal>
                    <h3 className="font-display text-2xl font-bold tracking-tight text-text-primary-light sm:text-3xl">
                      {step.title}
                    </h3>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-text-secondary-light">
                      {step.desc}
                    </p>
                  </Reveal>
                </div>
                <div className="lg:col-span-5">
                  <Reveal delay={0.1}>
                    <div className="aspect-[16/10] w-full">
                      <ImageReveal src={step.img} alt={step.title} className="h-full w-full" />
                    </div>
                  </Reveal>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 07 · CORPORATE CLIENTS ────────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <SectionHead
            index="07"
            label="Corporate Clients"
            title="The brands inside every box we send."
            desc="Direct tie-ups with the country's most respected names — no middlemen, no margins added for nothing."
          />
        </div>

        <div className="relative mt-16">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-bg-light to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-bg-light to-transparent" />
          <div className="space-y-5">
            {[
              { sid: "a", dir: "left", speed: "38s", brands: BRANDS_ROW1 },
              { sid: "b", dir: "right", speed: "48s", brands: BRANDS_ROW2 },
              { sid: "c", dir: "left", speed: "58s", brands: BRANDS_ROW3 },
              { sid: "d", dir: "right", speed: "42s", brands: BRANDS_ROW4 },
            ].map(({ sid, dir, speed, brands }) => {
              const animName = dir === "left" ? "marquee-scroll" : "marquee-scroll-reverse"
              const allCards = [...brands, ...brands].map((b, bi) => ({
                ...b,
                uid: `${b.name}-${sid}-${bi}`,
              }))
              return (
                <div key={sid} className="overflow-hidden">
                  <div
                    className="marquee-row"
                    style={{ animation: `${animName} ${speed} linear infinite` }}
                  >
                    {allCards.map((brand) => (
                      <div
                        key={brand.uid}
                        className="marquee-card mx-2.5 flex h-16 w-[190px] shrink-0 items-center gap-4 rounded-xl border border-border-light bg-white px-5"
                      >
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                          style={{ backgroundColor: brand.color }}
                        >
                          <BrandLogo
                            name={brand.name}
                            domain={`${brand.name.toLowerCase().replace(/\s+/g, "")}.com`}
                            className="h-4 w-4"
                          />
                        </div>
                        <span className="text-sm font-medium whitespace-nowrap text-text-primary-light">
                          {brand.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── 08 · TESTIMONIALS ─────────────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light-alt py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <SectionHead
            index="08"
            label="Testimonials"
            title="What leaders say after the unboxing."
          />
        </div>

        <div className="relative mt-16">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-bg-light-alt to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-bg-light-alt to-transparent" />
          <div className="overflow-hidden">
            <div className="marquee-row" style={{ animation: "marquee-scroll 60s linear infinite" }}>
              {[
                {
                  uid: "t1",
                  quote: "Our onboarding kits have become the first moment a new hire feels part of the company. UVACAS understood that better than we did.",
                  author: "Chief HR Officer",
                  company: "Leading Indian Bank",
                },
                {
                  uid: "t2",
                  quote: "Choice gifting took our festive programme from a checkbox to the most talked-about initiative of the quarter.",
                  author: "VP, People Operations",
                  company: "Unicorn SaaS Company",
                },
                {
                  uid: "t3",
                  quote: "Twenty-nine thousand pincodes. Six hundred kits. Zero complaints. That has never happened to us before.",
                  author: "Head of Procurement",
                  company: "Pharmaceutical Leader",
                },
                {
                  uid: "t4",
                  quote: "The unboxing itself felt like our brand — down to the ribbon colour. Our leadership team asked who designed it.",
                  author: "Head of Employer Branding",
                  company: "Global Tech Firm",
                },
                {
                  uid: "t5",
                  quote: "We send 40,000+ festive gifts a year. UVACAS is the only partner that has never missed a single delivery date.",
                  author: "Director, Procurement",
                  company: "National Retail Group",
                },
                {
                  uid: "t6",
                  quote: "From mockups to doorstep in 9 days flat. Our most ambitious launch gift, executed without a single follow-up from our side.",
                  author: "Founder",
                  company: "Series-C SaaS Startup",
                },
              ].map((t) => (
                <div
                  key={t.uid}
                  className="marquee-card mx-3 flex w-[85vw] shrink-0 flex-col justify-between rounded-2xl border border-border-light bg-white p-8 sm:w-[460px]"
                >
                  <div>
                    <Quote className="h-6 w-6 text-brand-500/40" />
                    <blockquote className="mt-5 font-display text-lg leading-relaxed font-medium tracking-tight text-text-primary-light">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                  </div>
                  <div className="mt-8 flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-light-alt font-display text-sm font-bold text-brand-500">
                      {t.author.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary-light">{t.author}</p>
                      <p className="text-xs text-text-secondary-light">{t.company}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 09 · CASE STUDIES ─────────────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <SectionHead
            index="09"
            label="Case Studies"
            title="Proof, not promises."
            desc="Two programmes. Two very different problems. The same outcome — remembered."
          />

          <div className="mt-16">
            {[
              {
                uid: "cs-1",
                num: "01",
                title: "One bank. Forty thousand welcomes.",
                meta: "Leading Indian Bank · Employee Onboarding",
                points: [
                  { k: "40,000", v: "welcome kits" },
                  { k: "28", v: "days end to end" },
                  { k: "0", v: "escalations" },
                ],
              },
              {
                uid: "cs-2",
                num: "02",
                title: "Twelve thousand festive surprises.",
                meta: "Unicorn SaaS · Choice Gifting",
                points: [
                  { k: "12,000", v: "vouchers issued" },
                  { k: "92%", v: "redemption rate" },
                  { k: "4.8/5", v: "recipient score" },
                ],
              },
            ].map((cs) => (
              <div key={cs.uid} className="group grid gap-10 border-t border-border-light py-16 last:border-b lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-1">
                  <p className="font-serif text-4xl italic text-text-secondary-light/60">{cs.num}</p>
                </div>
                <div className="lg:col-span-5">
                  <Reveal>
                    <h3 className="font-display text-2xl font-bold tracking-tight text-text-primary-light transition-colors duration-500 group-hover:text-brand-500 sm:text-3xl">
                      {cs.title}
                    </h3>
                    <p className="mt-3 text-[10px] font-medium tracking-[0.22em] text-text-secondary-light uppercase">
                      {cs.meta}
                    </p>
                  </Reveal>
                </div>
                <div className="lg:col-span-6">
                  <Reveal delay={0.1}>
                    <div className="grid grid-cols-3 gap-px bg-border-light">
                      {cs.points.map((p) => (
                        <div key={p.v} className="bg-bg-light px-5 py-7">
                          <p className="font-display text-2xl font-bold tracking-tight text-text-primary-light sm:text-3xl">
                            {p.k}
                          </p>
                          <p className="mt-2 text-[9px] font-medium tracking-[0.2em] text-text-secondary-light uppercase">
                            {p.v}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Reveal>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 10 · PACKAGING EXPERIENCE ─────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light-alt py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <div className="grid items-center gap-16 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="flex items-center gap-4 text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">
                  <span className="font-serif text-sm font-normal italic lowercase text-text-secondary-light">10</span>
                  <span className="h-px w-10 bg-text-primary-light/20" />
                  Packaging Experience
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="mt-7 font-display text-4xl leading-[0.98] font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl">
                  The unboxing <span className="font-serif font-medium italic text-brand-500">is</span> the brand.
                </h2>
              </Reveal>
              <Reveal delay={0.2}>
                <p className="mt-6 max-w-md text-base leading-relaxed text-text-secondary-light">
                  Before a single product is touched, your identity arrives — foiled, debossed,
                  and folded to your exact specification.
                </p>
              </Reveal>
              <Reveal delay={0.3}>
                <div className="mt-10 space-y-5">
                  {[
                    { k: "Logo foiling & debossing", v: "Gold, silver or matte black — on box, tissue and inserts." },
                    { k: "Branded ribbons & tissue", v: "Your palette, woven into every layer of the reveal." },
                    { k: "Custom unboxing layouts", v: "Sequenced reveals designed around the moment itself." },
                  ].map((row) => (
                    <div key={row.k} className="flex gap-6 border-t border-border-light pt-5">
                      <span className="h-1.5 w-1.5 translate-y-2 rounded-full bg-brand-500" />
                      <div>
                        <p className="text-sm font-semibold text-text-primary-light">{row.k}</p>
                        <p className="mt-1 text-sm leading-relaxed text-text-secondary-light">{row.v}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={0.4}>
                <Link
                  href="/contact"
                  className="group mt-10 inline-flex h-14 items-center gap-3 rounded-full bg-brand-500 px-8 text-[13px] font-semibold tracking-[0.12em] text-white uppercase transition-all duration-300 hover:-translate-y-[3px] hover:bg-brand-400"
                >
                  Plan your packaging
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </div>
            <div className="lg:col-span-7">
              <Reveal delay={0.2} y={40}>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <ImageReveal
                    src={IMG("Tech%20kit-luxury.jpeg")}
                    alt="UVACAS packaging experience"
                    className="h-full w-full"
                    sizes="(min-width: 1024px) 58vw, 100vw"
                  />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-black/[0.06] ring-inset" />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── 11 · FAQ ──────────────────────────────────────────────── */}
      <section className="flex min-h-screen flex-col justify-center border-t border-border-light bg-bg-light py-28 lg:py-36">
        <div className="mx-auto w-full max-w-[1600px] px-6 lg:px-[120px]">
          <div className="grid gap-16 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Reveal>
                <p className="flex items-center gap-4 text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">
                  <span className="font-serif text-sm font-normal italic lowercase text-text-secondary-light">11</span>
                  <span className="h-px w-10 bg-text-primary-light/20" />
                  FAQ
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="mt-7 font-display text-4xl leading-[0.98] font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl">
                  Answers, before you ask.
                </h2>
              </Reveal>
              <Reveal delay={0.2}>
                <p className="mt-6 max-w-sm text-base leading-relaxed text-text-secondary-light">
                  Anything else — write to{" "}
                  <Link href="mailto:hello@uvacas.com" className="text-text-primary-light underline decoration-brand-500/50 underline-offset-4 transition-colors hover:text-brand-500">
                    hello@uvacas.com
                  </Link>
                </p>
              </Reveal>
            </div>
            <div className="lg:col-span-8">
              <Reveal delay={0.15}>
                <div>
                  {FAQ_ITEMS.map((item, i) => (
                    <FaqItem
                      key={item.q}
                      q={item.q}
                      a={item.a}
                      open={faqOpen === i}
                      onToggle={() => setFaqOpen(faqOpen === i ? null : i)}
                    />
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── 12 · FINAL CTA ────────────────────────────────────────── */}
      <section ref={ctaRef} className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-bg-primary py-28">
        <motion.div className="absolute inset-0" style={{ scale: ctaScale }}>
          <Image
            src={IMG("The%20master%20kit.jpeg")}
            alt="Luxury gift unboxing"
            fill
            sizes="100vw"
            loading="lazy"
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/60 to-bg-primary/40" />
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-[1600px] px-6 text-center lg:px-[120px]">
          <Reveal>
            <p className="flex items-center justify-center gap-4 text-xs font-semibold tracking-[0.32em] text-white/60 uppercase">
              <span className="h-px w-10 bg-white/20" />
              UVACAS · Since 2018
              <span className="h-px w-10 bg-white/20" />
            </p>
          </Reveal>
          <h2 className="mx-auto mt-10 max-w-4xl font-display text-[11vw] leading-[0.94] font-bold tracking-[-0.02em] text-white sm:text-7xl lg:text-8xl">
            <SplitWords text="MAKE IT" mount />
            <br />
            <span className="text-brand-500">
              <SplitWords text="UNFORGETTABLE" delay={0.15} mount />
            </span>
          </h2>
          <Reveal delay={0.35} className="mt-10">
            <p className="mx-auto max-w-md text-base leading-relaxed text-white/50">
              From 50 recipients to 50,000. One team handles the rest.
              Book a 30-minute demo and see how.
            </p>
          </Reveal>
          <Reveal delay={0.5} className="mt-12">
            <div className="flex flex-col items-center justify-center gap-5 sm:flex-row">
              <Magnetic>
                <Link
                  href="/contact"
                  className="group inline-flex h-14 items-center gap-3 rounded-full bg-brand-500 px-10 text-[13px] font-semibold tracking-[0.12em] text-white uppercase transition-all duration-300 hover:-translate-y-[3px] hover:bg-brand-400"
                >
                  Book a Demo
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link
                  href="/products"
                  className="group inline-flex h-14 items-center gap-3 rounded-full border border-white/20 px-10 text-[13px] font-semibold tracking-[0.12em] text-white/80 uppercase transition-all duration-300 hover:border-white/40 hover:text-white"
                >
                  Browse the Catalog
                </Link>
              </Magnetic>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
