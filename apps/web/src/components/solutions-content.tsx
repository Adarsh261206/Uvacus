"use client";

import { motion } from "framer-motion";
import { ArrowRight, Building2, Gift, Heart, Users, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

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

const SOLUTIONS = [
  {
    icon: Heart,
    title: "Employee Gifting",
    tagline: "Make your team feel valued.",
    desc: "Onboarding kits, birthday surprises, work anniversary gifts, festive hampers — automated and personalised at scale.",
    stats: "2,400+ programmes run",
    img: "/images/products/Essential Welcome kit.jpeg",
  },
  {
    icon: Users,
    title: "Client Appreciation",
    tagline: "Strengthen every relationship.",
    desc: "Premium, branded gifts that leave a lasting impression. Track ROI on every gift sent.",
    stats: "180+ enterprises",
    img: "/images/products/The master kit.jpeg",
  },
  {
    icon: Building2,
    title: "Bulk Corporate Orders",
    tagline: "Scale without the chaos.",
    desc: "Order for your entire team or client list in one go. We handle packaging, notes, and pan-India dispatch.",
    stats: "29,000+ pincodes",
    img: "/images/products/Joining kits pics.jpeg",
  },
  {
    icon: Zap,
    title: "Gifting Automation",
    tagline: "Set it and forget it.",
    desc: "Trigger gifts based on employee lifecycle events, sales milestones, or calendar dates. Zero manual work.",
    stats: "CRM integrations",
    img: "/images/products/Tech kit-luxury.jpeg",
  },
  {
    icon: Gift,
    title: "Event Gifting",
    tagline: "Make every event memorable.",
    desc: "Product launches, annual meetings, offsites — end-to-end curation, packaging, and delivery.",
    stats: "Same-day dispatch",
    img: "/images/products/The go to kit.jpeg",
  },
];

export default function SolutionsContent() {
  return (
    <div className="bg-bg-light">

      {/* ═══ HEADER ═══ */}
      <section className="border-t border-border-light bg-bg-light pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-[120px]">
          <Reveal>
            <span className="text-[10px] font-semibold tracking-[0.32em] text-brand-500 uppercase">What We Offer</span>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-display text-4xl font-bold tracking-[-0.02em] text-text-primary-light sm:text-5xl">
              Five ways to<br />
              <span className="font-serif font-medium italic text-brand-500">make it count.</span>
            </h2>
          </Reveal>
        </div>
      </section>

      {/* ═══ SOLUTIONS — alternating layout ═══ */}
      <section className="bg-bg-light pb-28 lg:pb-36">
        <div className="mx-auto max-w-[1600px] px-6 lg:px-[120px]">
          <div className="space-y-20">
            {SOLUTIONS.map((s, i) => {
              const isReversed = i % 2 === 1;
              return (
                <Reveal key={s.title} delay={0.1}>
                  <Link href="/contact" className="group block">
                    <div className={`grid items-center gap-10 lg:grid-cols-12 lg:gap-16 ${isReversed ? "lg:[direction:rtl]" : ""}`}>
                      {/* Image */}
                      <div className={`lg:col-span-7 ${isReversed ? "lg:[direction:ltr]" : ""}`}>
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                          <Image
                            src={s.img}
                            alt={s.title}
                            fill
                            sizes="(min-width: 1024px) 58vw, 100vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                          {/* Stats badge */}
                          <div className="absolute bottom-5 left-5 rounded-full bg-white/90 backdrop-blur-sm px-4 py-2">
                            <span className="text-[11px] font-semibold tracking-wide text-neutral-900">{s.stats}</span>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className={`lg:col-span-4 lg:col-start-9 lg:[direction:ltr]`}>
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500 transition-all duration-300 group-hover:bg-brand-500 group-hover:text-white">
                          <s.icon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-text-primary-light transition-colors duration-300 group-hover:text-brand-500 sm:text-3xl">
                          {s.title}
                        </h3>
                        <p className="mt-2 text-sm font-medium text-brand-500">{s.tagline}</p>
                        <p className="mt-4 text-base leading-relaxed text-text-secondary-light">{s.desc}</p>
                        <div className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.12em] text-text-primary-light uppercase transition-colors duration-300 group-hover:text-brand-500">
                          Get started
                          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section className="relative overflow-hidden border-t border-border-light bg-[#0F0F10] py-24 lg:py-32">
        <div className="absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/[0.06] blur-[100px]" />
        </div>
        <div className="relative z-10 mx-auto max-w-2xl px-6 text-center lg:px-8">
          <Reveal>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Not sure which solution fits?
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-4 text-sm text-white/40">
              Our team will help you find the perfect gifting programme for your needs.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <Link href="/contact" className="group mt-8 inline-flex h-13 items-center gap-3 rounded-full bg-brand-500 px-8 text-[13px] font-semibold tracking-[0.12em] text-white uppercase transition-all duration-300 hover:-translate-y-[2px] hover:bg-brand-400 hover:shadow-[0_16px_40px_-10px_rgba(255,90,31,0.5)]">
              Book a Demo
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

    </div>
  );
}
