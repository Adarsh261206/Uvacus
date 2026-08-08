"use client";

import { Gift, MessageSquare, Package, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useEffect, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useEnquiryStore } from "@/stores/enquiries.store";
import { useProductStore } from "@/stores/products.store";

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-charcoal-300/10 bg-white p-5 transition-all duration-200 ease-out hover:shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10">{icon}</div>
        <div>
          <p className="text-2xl font-bold text-charcoal-900">{value}</p>
          <p className="text-sm text-charcoal-500">{label}</p>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const products = useProductStore((s) => s.products);
  const enquiries = useEnquiryStore((s) => s.enquiries);
  const initProducts = useProductStore((s) => s.init);
  const initEnquiries = useEnquiryStore((s) => s.init);

  useEffect(() => { initProducts(); }, [initProducts]);
  useEffect(() => { initEnquiries(); }, [initEnquiries]);

  const totalProducts = products.length;
  const inStock = products.filter((p) => p.inStock).length;
  const newEnquiries = enquiries.filter((e) => e.status === "New").length;
  const totalEnquiries = enquiries.length;
  const avgRating = totalProducts > 0 ? products.reduce((s, p) => s + p.rating, 0) / totalProducts : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-charcoal-900">Dashboard</h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Welcome back. {newEnquiries > 0 ? `You have ${newEnquiries} new enquiry${newEnquiries > 1 ? "s" : ""}.` : "All caught up!"}
          </p>
        </div>
        <Link href="/products">
          <Button icon={<Package className="h-4 w-4" />}>Browse Products</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Package className="h-6 w-6 text-brand" />} label="Total products" value={String(totalProducts)} />
        <Stat icon={<Gift className="h-6 w-6 text-green-500" />} label="In stock" value={String(inStock)} />
        <Stat icon={<MessageSquare className="h-6 w-6 text-brand" />} label="New enquiries" value={String(newEnquiries)} />
        <Stat icon={<TrendingUp className="h-6 w-6 text-brand" />} label="Avg rating" value={avgRating.toFixed(1)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent Enquiries"
            description={`${totalEnquiries} total · ${newEnquiries} new`}
            action={
              <Link href="/dashboard/enquiries">
                <Button variant="secondary" size="sm">View all</Button>
              </Link>
            }
          />
          <CardContent>
            {enquiries.length === 0 ? (
              <div className="py-8 text-center text-sm text-charcoal-400">No enquiries yet.</div>
            ) : (
              <div className="space-y-3">
                {enquiries.slice(0, 5).map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between rounded-lg border border-charcoal-300/10 p-3 transition-colors hover:bg-cream-50"
                  >
                    <div>
                      <p className="text-sm font-medium text-charcoal-900">{e.name}</p>
                      <p className="text-xs text-charcoal-500">{e.productName}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        e.status === "New"
                          ? "bg-blue-100 text-blue-800"
                          : e.status === "Contacted"
                            ? "bg-yellow-100 text-yellow-800"
                            : e.status === "Quoted"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-green-100 text-green-800"
                      }`}
                    >
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Quick Actions" description="Common tasks and shortcuts" />
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "View Products", icon: Package, href: "/dashboard/products" },
                { label: "Enquiries", icon: MessageSquare, href: "/dashboard/enquiries" },
                { label: "Storefront", icon: Gift, href: "/products" },
                { label: "Analytics", icon: TrendingUp, href: "/dashboard/analytics" },
              ].map((a) => (
                <Link
                  key={a.label}
                  href={a.href}
                  className="flex flex-col items-center gap-2 rounded-xl border border-charcoal-300/10 p-4 text-center transition-all duration-150 ease-out hover:border-brand/20 hover:shadow-sm"
                >
                  <a.icon className="h-5 w-5 text-brand" />
                  <span className="text-xs font-medium text-charcoal-700">{a.label}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
