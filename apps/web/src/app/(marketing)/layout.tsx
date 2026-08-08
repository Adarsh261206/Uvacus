"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

import { CustomCursor } from "@/components/shared/custom-cursor";
import { FloatCTA } from "@/components/shared/float-cta";
import { Header } from "@/components/shared/header";
import { LenisProvider } from "@/components/shared/lenis-provider";
import { ScrollProgress } from "@/components/shared/scroll-progress";
import { useProductStore } from "@/stores/products.store";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  const categories = useProductStore((s) => s.categories);
  const init = useProductStore((s) => s.init);

  useEffect(() => { init(); }, [init]);

  return (
    <LenisProvider>
      <ScrollProgress />
      <CustomCursor />
      <FloatCTA />
      <div className="min-h-screen bg-bg-light">
        <Header />

        <main>{children}</main>

        {/* Footer */}
        <footer className="relative bg-bg-primary pt-24 pb-12">
          <div className="absolute top-0 left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-brand-500/60 to-transparent" />
          <div className="absolute inset-0 bg-noise" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
              {/* Brand */}
              <div>
                <Link href="/" className="text-sm font-medium tracking-[0.2em] uppercase text-white/80">
                  UVACAS
                </Link>
                <p className="mt-4 text-sm leading-relaxed text-white/40 max-w-xs">
                  Premium corporate gifting, curated for India&apos;s most discerning brands — from concept and sourcing to packaging and doorstep.
                </p>
              </div>

              {/* Products */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-white/60">Products</h4>
                <ul className="mt-5 space-y-3">
                  {categories.slice(1, 7).map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        href={`/products?category=${cat.slug}`}
                        className="group inline-flex items-center gap-1.5 text-sm text-white/50 transition-all hover:text-white"
                      >
                        {cat.name}
                        <ArrowUpRight className="h-3 w-3 opacity-0 -translate-y-0.5 group-hover:opacity-60 transition-all" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Company */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-white/60">Company</h4>
                <ul className="mt-5 space-y-3">
                  {["About Us", "Contact", "Solutions", "Pricing"].map((item) => (
                    <li key={item}>
                      <Link
                        href={`/${item.toLowerCase().replace(/\s+/g, "")}`}
                        className="group inline-flex items-center gap-1.5 text-sm text-white/50 transition-all hover:text-white"
                      >
                        {item}
                        <ArrowUpRight className="h-3 w-3 opacity-0 -translate-y-0.5 group-hover:opacity-60 transition-all" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-white/60">Contact</h4>
                <ul className="mt-5 space-y-3 text-sm text-white/50">
                  <li>hello@uvacas.com</li>
                  <li>+91 1800-123-4567</li>
                  <li>Mumbai, India</li>
                </ul>
              </div>
            </div>

            <div className="mt-16 pt-8 border-t border-white/[0.06] text-center">
              <p className="text-xs text-white/30">&copy; {new Date().getFullYear()} UVACAS. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </LenisProvider>
  );
}
