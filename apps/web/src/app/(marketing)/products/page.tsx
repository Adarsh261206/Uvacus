"use client";

import { Grid3X3, Heart, List, Search, SlidersHorizontal, Star, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";

import { useToast } from "@/components/ui/toast";
import { useCartStore } from "@/stores/cart.store";
import { useProductStore } from "@/stores/products.store";
import { useWishlistStore } from "@/stores/wishlist.store";

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsContent />
    </Suspense>
  );
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const products = useProductStore((s) => s.products);
  const categories = useProductStore((s) => s.categories);
  const init = useProductStore((s) => s.init);
  const addToCart = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const wishlist = useWishlistStore();
  const { success } = useToast();

  useEffect(() => { init(); }, [init]);

  const [search, setSearch] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [sort, setSort] = useState("popular");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = selectedCategory === "all" ? products : products.filter((p) => p.categorySlug === selectedCategory);

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      );
    }

    result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);

    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        result.sort((a, b) => b.reviewCount - a.reviewCount);
    }

    return result;
  }, [products, selectedCategory, search, priceRange, sort]);

  const activeFilters = [
    selectedCategory !== "all" && categories.find((c) => c.slug === selectedCategory)?.name,
    priceRange[0] > 0 || priceRange[1] < 10000 ? `₹${priceRange[0].toLocaleString("en-IN")} – ₹${priceRange[1].toLocaleString("en-IN")}` : null,
  ].filter(Boolean);

  const priceRanges = [
    { label: "Under ₹500", range: [0, 500] as [number, number] },
    { label: "₹500 – ₹1,000", range: [500, 1000] as [number, number] },
    { label: "₹1,000 – ₹2,500", range: [1000, 2500] as [number, number] },
    { label: "₹2,500 – ₹5,000", range: [2500, 5000] as [number, number] },
    { label: "Above ₹5,000", range: [5000, 10000] as [number, number] },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-20 pb-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Products</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
            {activeFilters.length > 0 && (
              <span className="text-neutral-400"> · Filtered</span>
            )}
          </p>
          {activeFilters.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedCategory !== "all" && (
                <button
                  onClick={() => setSelectedCategory("all")}
                  className="inline-flex items-center gap-1 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200"
                >
                  {categories.find((c) => c.slug === selectedCategory)?.name}
                  <X className="h-3 w-3" />
                </button>
              )}
              {(priceRange[0] > 0 || priceRange[1] < 10000) && (
                <button
                  onClick={() => setPriceRange([0, 10000])}
                  className="inline-flex items-center gap-1 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200"
                >
                  ₹{priceRange[0].toLocaleString("en-IN")} – ₹{priceRange[1].toLocaleString("en-IN")}
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="h-10 w-48 rounded-xl border border-neutral-200 bg-white pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 sm:w-56"
            />
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-700 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
          >
            <option value="popular">Popular</option>
            <option value="rating">Rating</option>
            <option value="price-low">Price: Low</option>
            <option value="price-high">Price: High</option>
          </select>

          {/* Filter toggle (mobile) */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 text-neutral-600 transition-colors hover:bg-neutral-50 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          {/* View toggle */}
          <div className="hidden items-center rounded-xl border border-neutral-200 p-0.5 sm:flex">
            <button
              onClick={() => setView("grid")}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                view === "grid" ? "bg-neutral-900 text-white" : "text-neutral-400 hover:text-neutral-700"
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                view === "list" ? "bg-neutral-900 text-white" : "text-neutral-400 hover:text-neutral-700"
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        {/* Sidebar Filters */}
        <aside className={`w-full shrink-0 lg:w-56 ${showFilters ? "block" : "hidden lg:block"}`}>
          <div className="space-y-6 rounded-2xl border border-neutral-100 bg-white p-5">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-900">
                <SlidersHorizontal className="h-4 w-4" /> Categories
              </h3>
              <div className="mt-3 space-y-0.5">
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      selectedCategory === cat.slug
                        ? "bg-neutral-900 font-medium text-white"
                        : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs text-neutral-400">{cat.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-neutral-900">Price Range</h3>
              <div className="mt-3 space-y-0.5">
                {priceRanges.map((r) => (
                  <button
                    key={r.label}
                    onClick={() => setPriceRange(r.range)}
                    className={`flex w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      priceRange[0] === r.range[0] && priceRange[1] === r.range[1]
                        ? "bg-neutral-900 font-medium text-white"
                        : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setPriceRange([0, 10000])}
                className="mt-2 text-xs text-neutral-400 transition-colors hover:text-neutral-900"
              >
                Clear filter
              </button>
            </div>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 py-24 text-center">
              <Search className="h-10 w-10 text-neutral-300" />
              <h3 className="mt-4 text-lg font-semibold text-neutral-900">No products found</h3>
              <p className="mt-1 text-sm text-neutral-500">Try adjusting your search or filters.</p>
              <button
                onClick={() => { setSearch(""); setSelectedCategory("all"); setPriceRange([0, 10000]); }}
                className="mt-4 text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                Clear all filters
              </button>
            </div>
          ) : view === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  className="group relative rounded-2xl border border-neutral-100 bg-white p-3 transition-all duration-300 hover:shadow-elevated hover:-translate-y-0.5"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-neutral-100">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-full w-full object-cover transition-all duration-500 group-hover:scale-105"
                    />
                    {p.compareAtPrice && (
                      <span className="absolute left-2 top-2 rounded-lg bg-brand-500 px-2 py-0.5 text-[11px] font-medium text-white">
                        {Math.round((1 - p.price / p.compareAtPrice) * 100)}% OFF
                      </span>
                    )}
                    <button
                      onClick={(e) => { e.preventDefault(); toggleWishlist(p.id); }}
                      aria-label={wishlist.has(p.id) ? "Remove from wishlist" : "Add to wishlist"}
                      className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 backdrop-blur-sm opacity-0 transition-all group-hover:opacity-100 hover:bg-white ${wishlist.has(p.id) ? "opacity-100" : ""}`}
                    >
                      <Heart className={`h-4 w-4 ${wishlist.has(p.id) ? "fill-brand-500 text-brand-500" : "text-neutral-700"}`} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        addToCart({
                          id: p.id,
                          variantId: p.id,
                          productId: p.id,
                          slug: p.slug,
                          productName: p.name,
                          variantName: p.category,
                          price: p.price,
                          imageUrl: p.images[0],
                          quantity: 1,
                        });
                        success(`${p.name} added to cart.`);
                      }}
                      className="absolute inset-x-2 bottom-2 hidden h-9 items-center justify-center rounded-xl bg-neutral-900/90 text-xs font-semibold text-white backdrop-blur-sm transition-all hover:bg-neutral-900 sm:flex"
                    >
                      Add to Cart
                    </button>
                  </div>
                  <div className="mt-3 space-y-1.5 px-0.5">
                    <p className="text-[11px] font-medium uppercase tracking-widest text-neutral-400">{p.category}</p>
                    <h3 className="text-sm font-semibold text-neutral-900 group-hover:text-brand-600 transition-colors line-clamp-1">
                      {p.name}
                    </h3>
                    <p className="text-xs text-neutral-500 line-clamp-1">{p.shortDescription}</p>
                    <div className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-brand-400 text-brand-400" />
                      <span className="text-xs font-medium text-neutral-700">{p.rating}</span>
                      <span className="text-xs text-neutral-400">({p.reviewCount})</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold text-neutral-900">
                        ₹{p.price.toLocaleString("en-IN")}
                      </span>
                      {p.compareAtPrice && (
                        <span className="text-sm text-neutral-400 line-through">
                          ₹{p.compareAtPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  className="group flex gap-4 rounded-2xl border border-neutral-100 bg-white p-3 transition-all duration-300 hover:shadow-elevated"
                >
                  <div className="relative aspect-square h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-32 sm:w-32">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-full w-full object-cover transition-all duration-500 group-hover:scale-105"
                    />
                    <button
                      onClick={(e) => { e.preventDefault(); toggleWishlist(p.id); }}
                      aria-label={wishlist.has(p.id) ? "Remove from wishlist" : "Add to wishlist"}
                      className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 backdrop-blur-sm transition-all hover:bg-white"
                    >
                      <Heart className={`h-3.5 w-3.5 ${wishlist.has(p.id) ? "fill-brand-500 text-brand-500" : "text-neutral-700"}`} />
                    </button>
                  </div>
                  <div className="flex flex-1 flex-col justify-center py-1">
                    <p className="text-[11px] font-medium uppercase tracking-widest text-neutral-400">{p.category}</p>
                    <h3 className="mt-0.5 text-base font-semibold text-neutral-900 group-hover:text-brand-600 transition-colors">
                      {p.name}
                    </h3>
                    <p className="mt-0.5 text-sm text-neutral-500 line-clamp-1">{p.shortDescription}</p>
                    <div className="mt-1 flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-brand-400 text-brand-400" />
                      <span className="text-xs font-medium text-neutral-700">{p.rating}</span>
                      <span className="text-xs text-neutral-400">({p.reviewCount})</span>
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-neutral-900">
                        ₹{p.price.toLocaleString("en-IN")}
                      </span>
                      {p.compareAtPrice && (
                        <span className="text-sm text-neutral-400 line-through">
                          ₹{p.compareAtPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
