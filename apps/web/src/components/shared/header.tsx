"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useCartStore } from "@/stores/cart.store";

const NAV_LINKS = [
  { label: "Products", href: "/products" },
  { label: "Collections", href: "/products" },
  { label: "Corporate Solutions", href: "/solutions" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const itemCount = useCartStore((s) => s.itemCount());

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[90px] transition-all duration-500 ${
          scrolled
            ? "border-b border-border-light bg-white/95 shadow-[0_1px_0_rgba(17,17,17,0.02)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="relative mx-auto flex h-full max-w-[1600px] items-center justify-between px-6 lg:px-[120px]">
          {/* Logo */}
          <Link
            href="/"
            className="relative z-10 text-[13px] font-semibold tracking-[0.28em] uppercase text-text-primary-light"
          >
            UVACAS
          </Link>

          {/* Center nav */}
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="group relative text-[13px] font-medium text-text-secondary-light transition-colors duration-300 hover:text-text-primary-light"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-text-primary-light transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-text-primary-light transition-colors hover:bg-black/[0.04]"
              aria-label="View cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {mounted && itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>
            <Link
              href="/contact"
              className="hidden h-11 items-center rounded-full bg-brand-500 px-7 text-[13px] font-semibold text-white transition-all duration-300 hover:-translate-y-[2px] hover:bg-brand-400 hover:shadow-[0_12px_30px_-8px_rgba(255,90,31,0.5)] md:inline-flex"
            >
              Book Demo
            </Link>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-text-primary-light transition-colors hover:bg-black/[0.04] lg:hidden"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-bg-light lg:hidden"
          >
            <nav className="flex flex-col items-center gap-7">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="font-display text-2xl font-semibold tracking-tight text-text-primary-light"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: NAV_LINKS.length * 0.07 + 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 flex flex-col items-center gap-3"
              >
                <Link
                  href="/cart"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-border-light bg-white px-8 text-sm font-semibold text-text-primary-light"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Cart{mounted && itemCount > 0 ? ` (${itemCount})` : ""}
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-12 items-center rounded-full bg-brand-500 px-8 text-sm font-semibold text-white"
                >
                  Book Demo
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
