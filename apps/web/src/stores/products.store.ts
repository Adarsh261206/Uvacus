import { create } from "zustand";

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  categorySlug: string;
  images: string[];
  rating: number;
  reviewCount: number;
  features: string[];
  specs?: Record<string, string>;
  inStock: boolean;
  minOrder: number;
}

interface ProductCategory {
  id?: string;
  name: string;
  slug: string;
  count: number;
}

interface ProductState {
  products: Product[];
  categories: ProductCategory[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  init: () => Promise<void>;
  refresh: () => Promise<void>;
  getBySlug: (slug: string) => Product | undefined;
  getByCategory: (slug: string) => Product[];
  getFeatured: () => Product[];
  search: (query: string) => Product[];
  addProduct: (data: {
    name: string;
    slug: string;
    description: string;
    shortDescription: string;
    price: number;
    compareAtPrice?: number;
    categoryId?: string;
  }) => Promise<Product>;
  updateProduct: (id: string, data: Partial<{
    name: string;
    slug: string;
    description: string;
    shortDescription: string;
    price: number;
    compareAtPrice?: number;
    categoryId?: string;
    isActive: boolean;
  }>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
}

function computeCategories(products: Product[]): ProductCategory[] {
  const nameToSlugs: Record<string, string> = {
    "All Products": "all",
    Hampers: "hampers",
    Premium: "premium",
    "Eco-Friendly": "eco-friendly",
    Wellness: "wellness",
    Merchandise: "merchandise",
    Tech: "tech",
    "Welcome Kits": "welcome-kits",
    Celebrations: "celebrations",
    Uncategorized: "uncategorized",
  };
  const map = new Map<string, number>();
  for (const p of products) {
    map.set(p.category, (map.get(p.category) ?? 0) + 1);
  }
  const cats: ProductCategory[] = [{ name: "All Products", slug: "all", count: products.length }];
  for (const [name, count] of map) {
    cats.push({ name, slug: nameToSlugs[name] ?? name.toLowerCase().replace(/\s+/g, "-"), count });
  }
  return cats;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  categories: [],
  loaded: false,
  loading: false,
  error: null,

  init: async () => {
    if (get().loaded || get().loading) return;
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/products");
      if (!res.ok) throw new Error("Failed to load products");
      const data: Product[] = await res.json();
      set({ products: data, categories: computeCategories(data), loaded: true, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as Error).message });
    }
  },

  refresh: async () => {
    set({ loaded: false });
    await get().init();
  },

  getBySlug: (slug) => get().products.find((p) => p.slug === slug),

  getByCategory: (slug) =>
    slug === "all" ? get().products : get().products.filter((p) => p.categorySlug === slug),

  getFeatured: () => get().products.filter((p) => p.rating >= 4.5).slice(0, 8),

  search: (query) => {
    const q = query.toLowerCase();
    return get().products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.features.some((f) => f.toLowerCase().includes(q)),
    );
  },

  addProduct: async (data) => {
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to create product" }));
      throw new Error(err.error ?? "Failed to create product");
    }
    const created = await res.json();
    await get().init();
    const product = get().products.find((p) => p.id === created.id);
    if (!product) throw new Error("Product created but not found in list");
    return product;
  },

  updateProduct: async (id, data) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to update product" }));
      throw new Error(err.error ?? "Failed to update product");
    }
    await get().init();
  },

  deleteProduct: async (id) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to delete product" }));
      throw new Error(err.error ?? "Failed to delete product");
    }
    set((s) => ({
      products: s.products.filter((p) => p.id !== id),
      categories: computeCategories(s.products.filter((p) => p.id !== id)),
    }));
  },
}));
