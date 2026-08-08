"use client";

import { Download, Package, Pencil, Plus, Search, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { useProductStore } from "@/stores/products.store";

const PAGE_SIZES = [5, 10, 20];

export default function DashboardProductsPage() {
  const products = useProductStore((s) => s.products);
  const init = useProductStore((s) => s.init);
  const { success } = useToast();

  useEffect(() => { init(); }, [init]);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase()),
      ),
    [products, search],
  );

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  function exportCSV() {
    const rows = [["Name", "Category", "Price", "Rating", "Reviews", "Min Order", "In Stock"]];
    filtered.forEach((p) =>
      rows.push([p.name, p.category, String(p.price), String(p.rating), String(p.reviewCount), String(p.minOrder), p.inStock ? "Yes" : "No"]),
    );
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    success("CSV exported");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-charcoal-900">Products</h1>
          <p className="mt-1 text-sm text-charcoal-500">{products.length} products in catalog</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={exportCSV}>
            Export
          </Button>
          <Link href="/dashboard/products/new">
            <Button icon={<Plus className="h-4 w-4" />}>Add Product</Button>
          </Link>
          <Link href="/products">
            <Button icon={<Package className="h-4 w-4" />}>View Storefront</Button>
          </Link>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search products..."
          className="flex h-10 w-full rounded-lg border border-charcoal-300/30 bg-white pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="h-12 w-12" />}
          title="No products found"
          description={search ? "Try a different search." : "Products will appear here."}
          variant="no-programs"
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-charcoal-300/10 bg-white">
          <table className="w-full">
            <thead>
              <tr className="border-b border-charcoal-300/10 bg-cream-50/50 text-left text-xs font-semibold uppercase tracking-wider text-charcoal-500">
                <th className="px-4 py-3 sm:px-6">Product</th>
                <th className="hidden px-4 py-3 sm:table-cell sm:px-6">Category</th>
                <th className="px-4 py-3 sm:px-6">Price</th>
                <th className="hidden px-4 py-3 md:table-cell md:px-6">Rating</th>
                <th className="hidden px-4 py-3 lg:table-cell lg:px-6">Min Order</th>
                <th className="px-4 py-3 sm:px-6">Stock</th>
                <th className="w-12 px-4 py-3 sm:px-6" />
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-300/10">
              {paginated.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-cream-50/50">
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                        <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-charcoal-900">{p.name}</p>
                        <p className="text-xs text-charcoal-500 line-clamp-1">{p.shortDescription}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-700 sm:table-cell sm:px-6">{p.category}</td>
                  <td className="px-4 py-3 text-sm font-medium text-charcoal-900 sm:px-6">
                    ₹{p.price.toLocaleString("en-IN")}
                    {p.compareAtPrice && (
                      <span className="ml-1 text-xs text-charcoal-400 line-through">
                        ₹{p.compareAtPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-700 md:table-cell md:px-6">
                    <div className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                      {p.rating}
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-charcoal-500 lg:table-cell lg:px-6">{p.minOrder}</td>
                  <td className="px-4 py-3 sm:px-6">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.inStock ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {p.inStock ? "In Stock" : "Out"}
                    </span>
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <Link
                      href={`/dashboard/products/${p.id}/edit`}
                      className="rounded-lg p-1.5 text-charcoal-400 transition-colors hover:bg-brand/10 hover:text-brand"
                      title="Edit product"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-charcoal-300/10 px-6 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-charcoal-500">Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="rounded-lg border border-charcoal-300 px-2 py-1 text-xs text-charcoal-700"
              >
                {PAGE_SIZES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <Pagination current={page} total={filtered.length} pageSize={pageSize} onChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
}
