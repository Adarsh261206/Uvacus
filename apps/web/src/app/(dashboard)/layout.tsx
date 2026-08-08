"use client";

import { BarChart3, Gift, Home, LayoutGrid, LogOut, Menu, MessageSquare, Package, Settings, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "Products", href: "/dashboard/products", icon: Package },
  { label: "Enquiries", href: "/dashboard/enquiries", icon: MessageSquare },
  { label: "Orders", href: "/dashboard/orders", icon: Gift },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{ email: string; role: string; displayName: string; companyName: string | null } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setUser(data?.user ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore network errors, still clear local state
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      router.push("/login");
    }
  }

  const initials = (user?.displayName ?? "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="space-y-1 p-4">
      {navItems.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150",
              active ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900",
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-neutral-200 bg-white lg:block">
        <div className="flex h-16 items-center border-b border-neutral-200 px-6">
          <Link href="/dashboard" className="flex items-center gap-2 text-lg font-bold tracking-tight text-neutral-900">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-[10px] font-bold text-white">
              U
            </div>
            UVACAS
          </Link>
        </div>
        <NavLinks />
        <div className="absolute bottom-0 w-64 border-t border-neutral-200 p-4">
          <Link
            href="/products"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
          >
            <LayoutGrid className="h-4 w-4" />
            View Storefront
          </Link>
          <button
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex min-h-screen w-full flex-col lg:pl-64">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 transition-colors hover:bg-neutral-100"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/dashboard" className="flex items-center gap-2 text-base font-bold tracking-tight text-neutral-900">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-900 text-[10px] font-bold text-white">
                U
              </div>
              UVACAS
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-white">
              {initials}
            </div>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-neutral-900">{user?.displayName ?? user?.email ?? "Loading…"}</p>
              <p className="text-xs text-neutral-500">{user?.role ?? ""}</p>
            </div>
          </div>
        </header>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="border-b border-neutral-200 bg-white lg:hidden">
            <NavLinks onNavigate={() => setMobileOpen(false)} />
            <div className="border-t border-neutral-200 p-4">
              <Link
                href="/products"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
              >
                <LayoutGrid className="h-4 w-4" />
                View Storefront
              </Link>
              <button
                onClick={() => { setMobileOpen(false); handleLogout(); }}
                className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 bg-neutral-50/50 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
