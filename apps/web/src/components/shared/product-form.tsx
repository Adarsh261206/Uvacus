"use client";

/* eslint-disable react/no-array-index-key */

import { ArrowLeft, ImageIcon, Package, Plus, Sparkles, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useProductStore } from "@/stores/products.store";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Variant {
  name: string;
  sku: string;
  price: string;
  stock: string;
}

export interface ProductFormData {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: string;
  compareAtPrice: string;
  categoryId: string;
  features: string[];
  specs: { key: string; value: string }[];
  imageUrls: string[];
  variants: Variant[];
  minOrder: string;
  seoTitle: string;
  seoDescription: string;
}

interface ProductFormProps {
  initialData?: ProductFormData;
  productId?: string;
  mode: "create" | "edit";
}

const defaultForm: ProductFormData = {
  name: "",
  slug: "",
  description: "",
  shortDescription: "",
  price: "",
  compareAtPrice: "",
  categoryId: "",
  features: [""],
  specs: [{ key: "", value: "" }],
  imageUrls: [""],
  variants: [{ name: "Default", sku: "", price: "", stock: "100" }],
  minOrder: "1",
  seoTitle: "",
  seoDescription: "",
};

const tabs = [
  { id: "general", label: "General" },
  { id: "description", label: "Description" },
  { id: "media", label: "Media" },
  { id: "variants", label: "Variants" },
  { id: "features", label: "Features & Specs" },
  { id: "seo", label: "SEO" },
];

export function ProductForm({ initialData, productId, mode }: ProductFormProps) {
  const router = useRouter();
  const { success, error } = useToast();
  const [activeTab, setActiveTab] = useState("general");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductFormData>(initialData ?? JSON.parse(JSON.stringify(defaultForm)));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const descRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialData) setForm(JSON.parse(JSON.stringify(initialData)));
  }, [initialData]);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === "name") {
      setForm((prev) => ({
        ...prev,
        name: value,
        slug: value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      }));
    }
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  }

  function updateFeature(index: number, value: string) {
    setForm((prev) => {
      const features = prev.features.slice();
      if (index < features.length) features[index] = value;
      return { ...prev, features };
    });
  }

  function addFeature() {
    setForm((prev) => ({ ...prev, features: [...prev.features, ""] }));
  }

  function removeFeature(index: number) {
    setForm((prev) => ({ ...prev, features: prev.features.filter((_, i) => i !== index) }));
  }

  function updateSpec(index: number, field: "key" | "value", val: string) {
    setForm((prev) => {
      const specs = prev.specs.map((s, i) => i === index ? { key: s.key, value: s.value, [field]: val } : s);
      return { ...prev, specs };
    });
  }

  function addSpec() {
    setForm((prev) => ({ ...prev, specs: [...prev.specs, { key: "", value: "" }] }));
  }

  function removeSpec(index: number) {
    setForm((prev) => ({ ...prev, specs: prev.specs.filter((_, i) => i !== index) }));
  }

  function updateImage(index: number, url: string) {
    setForm((prev) => {
      const imageUrls = prev.imageUrls.slice();
      if (index < imageUrls.length) imageUrls[index] = url;
      return { ...prev, imageUrls };
    });
  }

  function addImage() {
    setForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, ""] }));
  }

  function removeImage(index: number) {
    setForm((prev) => ({ ...prev, imageUrls: prev.imageUrls.filter((_, i) => i !== index) }));
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Upload failed");
      }
      const data = (await res.json()) as { url: string };
      setForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, data.url] }));
      success("Image uploaded");
    } catch (err) {
      setUploadError((err as Error).message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function updateVariant(index: number, field: keyof Variant, value: string) {
    setForm((prev) => {
      const variants = prev.variants.map((v, i) => i === index ? { name: v.name, sku: v.sku, price: v.price, stock: v.stock, [field]: value } : v);
      return { ...prev, variants };
    });
  }

  function addVariant() {
    setForm((prev) => ({ ...prev, variants: [...prev.variants, { name: "", sku: "", price: "", stock: "0" }] }));
  }

  function removeVariant(index: number) {
    setForm((prev) => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.slug.trim()) e.slug = "Slug is required";
    if (!form.price.trim() || isNaN(Number(form.price)) || Number(form.price) <= 0) e.price = "Valid price is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function buildPayload() {
    return {
      name: form.name,
      slug: form.slug,
      description: form.description,
      shortDescription: form.shortDescription,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      categoryId: form.categoryId || null,
      features: form.features.filter((f) => f.trim()),
      specs: Object.fromEntries(form.specs.filter((s) => s.key?.trim()).map((s) => [s.key.trim(), s.value.trim()])),
      imageUrls: form.imageUrls.filter((u) => u.trim()),
      variants: form.variants.filter((v) => v.name.trim()).map((v) => ({
        name: v.name,
        sku: v.sku || undefined,
        price: Number(v.price) || Number(form.price),
        stock: Number(v.stock) || 0,
      })),
      minOrder: Number(form.minOrder) || 1,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
    };
  }

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = buildPayload();
      let res: Response;
      if (mode === "create") {
        res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`/api/products/${productId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(errData.error ?? "Failed to save product");
      }
      await useProductStore.getState().refresh();
      success(mode === "create" ? "Product created successfully" : "Product updated successfully");
      router.push("/dashboard/products");
    } catch (err) {
      error((err as Error).message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, mode, productId, success, error, router]);

  const handleDelete = useCallback(async () => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${productId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete product");
      await useProductStore.getState().refresh();
      success("Product deleted");
      router.push("/dashboard/products");
    } catch (err) {
      error((err as Error).message || "Failed to delete product");
    } finally {
      setDeleting(false);
    }
  }, [productId, success, error, router]);

  const [seoGenerating, setSeoGenerating] = useState(false);

  async function generateSEO() {
    if (!form.name.trim()) {
      error("Please enter a product name first");
      setActiveTab("general");
      return;
    }
    setSeoGenerating(true);
    try {
      const categoryObj = categories.find((c) => c.id === form.categoryId);
      const res = await fetch("/api/seo/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          shortDescription: form.shortDescription,
          description: form.description,
          category: categoryObj?.name ?? "",
          categorySlug: categoryObj?.slug ?? "",
          features: form.features.filter((f) => f.trim()),
          specs: Object.fromEntries(form.specs.filter((s) => s.key.trim()).map((s) => [s.key.trim(), s.value.trim()])),
        }),
      });
      if (!res.ok) throw new Error("Generation failed");
      const data = await res.json();
      setForm((prev) => ({
        ...prev,
        seoTitle: data.title,
        seoDescription: data.description,
        slug: data.slug,
      }));
      success("SEO metadata generated!");
    } catch (err) {
      error((err as Error).message || "Failed to generate SEO");
    } finally {
      setSeoGenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        {mode === "edit" && (
          <Button variant="danger" size="sm" onClick={handleDelete} loading={deleting}>
            Delete
          </Button>
        )}
      </div>

      <div>
        <h1 className="text-2xl font-bold text-neutral-900">{mode === "create" ? "New Product" : "Edit Product"}</h1>
        <p className="mt-1 text-sm text-neutral-500">
          {mode === "create" ? "Add a new product to your catalog." : "Update product details."}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-neutral-200 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px ${
              activeTab === tab.id
                ? "border-brand text-brand"
                : "border-transparent text-neutral-500 hover:text-neutral-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6">
        {activeTab === "general" && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Product Name" value={form.name} onChange={(e) => update("name", e.target.value)} error={errors.name} placeholder="e.g. Premium Wooden Hamper" />
              <Input label="Slug" value={form.slug} onChange={(e) => update("slug", e.target.value)} error={errors.slug} hint="Auto-generated from name" placeholder="premium-wooden-hamper" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input label="Price (₹)" type="number" value={form.price} onChange={(e) => update("price", e.target.value)} error={errors.price} placeholder="2499" />
              <Input label="Compare-at Price (₹)" type="number" value={form.compareAtPrice} onChange={(e) => update("compareAtPrice", e.target.value)} hint="Shows strikethrough" placeholder="3499" />
              <Input label="Min Order Qty" type="number" value={form.minOrder} onChange={(e) => update("minOrder", e.target.value)} placeholder="10" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700">Category</label>
              <select
                value={form.categoryId}
                onChange={(e) => update("categoryId", e.target.value)}
                className="flex h-10 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <Input label="Short Description" value={form.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} placeholder="Brief one-line description for product cards" />
          </div>
        )}

        {activeTab === "description" && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                Full Description
                <span className="ml-2 text-xs text-neutral-400 font-normal">Supports HTML markup</span>
              </label>
              <textarea
                ref={descRef}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                rows={14}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-300 font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                placeholder="<h2>Product Overview</h2><p>Describe your product in detail...</p>"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {["h2", "h3", "p", "strong", "em", "ul", "ol", "li", "br"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const ta = descRef.current;
                    if (!ta) return;
                    const start = ta.selectionStart;
                    const end = ta.selectionEnd;
                    const text = ta.value;
                    const selected = text.substring(start, end);
                    const wrap = tag === "br" ? "\n" : `<${tag}>${selected || "text"}</${tag}>`;
                    const newText = text.substring(0, start) + wrap + text.substring(end);
                    setForm((prev) => ({ ...prev, description: newText }));
                    setTimeout(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = start + wrap.length; }, 0);
                  }}
                  className="rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50 hover:border-neutral-300"
                >
                  &lt;{tag}&gt;
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === "media" && (
          <div className="space-y-4">
            <p className="text-sm text-neutral-500">Upload images or add URLs. The first image will be used as the primary thumbnail.</p>
            {form.imageUrls.map((url, i) => (
              <div key={`img-${i}`} className="flex items-start gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                  {url ? (
                    <img src={url} alt="" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : (
                    <div className="flex h-full items-center justify-center text-neutral-300"><ImageIcon className="h-5 w-5" /></div>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    value={url}
                    onChange={(e) => updateImage(i, e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="flex h-10 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                </div>
                <button onClick={() => removeImage(i)} className="mt-2 shrink-0 text-neutral-400 hover:text-red-500 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={addImage}>
                Add URL
              </Button>
              <label
                className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-brand bg-brand/5 px-3 text-xs font-medium text-brand transition-colors hover:bg-brand/10 ${
                  uploading ? "pointer-events-none opacity-60" : ""
                }`}
              >
                {uploading ? "Uploading…" : "Upload from device"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />
              </label>
            </div>
            {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
          </div>
        )}

        {activeTab === "variants" && (
          <div className="space-y-4">
            <p className="text-sm text-neutral-500">Manage product variants (size, color, etc.). Each variant has its own SKU, price, and stock.</p>
            {form.variants.map((v, i) => (
              <div key={`var-${i}`} className="rounded-lg border border-neutral-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-neutral-700">Variant {i + 1}</span>
                  {form.variants.length > 1 && (
                    <button onClick={() => removeVariant(i)} className="text-neutral-400 hover:text-red-500 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-4">
                  <input
                    value={v.name}
                    onChange={(e) => updateVariant(i, "name", e.target.value)}
                    placeholder="Name (e.g. Small)"
                    className="flex h-9 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                  <input
                    value={v.sku}
                    onChange={(e) => updateVariant(i, "sku", e.target.value)}
                    placeholder="SKU (auto)"
                    className="flex h-9 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                  <input
                    value={v.price}
                    onChange={(e) => updateVariant(i, "price", e.target.value)}
                    type="number"
                    placeholder="Price"
                    className="flex h-9 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                  <input
                    value={v.stock}
                    onChange={(e) => updateVariant(i, "stock", e.target.value)}
                    type="number"
                    placeholder="Stock"
                    className="flex h-9 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                </div>
              </div>
            ))}
            <Button variant="outline" size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={addVariant}>
              Add Variant
            </Button>
          </div>
        )}

        {activeTab === "features" && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-neutral-700 mb-3">Key Features</p>
              <p className="text-xs text-neutral-400 mb-3">List the main selling points of this product.</p>
            {form.features.map((f, i) => (
              <div key={`feat-${i}`} className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-neutral-400 w-5">{i + 1}.</span>
                  <input
                    value={f}
                    onChange={(e) => updateFeature(i, e.target.value)}
                    placeholder="e.g. Handcrafted mango wood box"
                    className="flex h-9 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                  {form.features.length > 1 && (
                    <button onClick={() => removeFeature(i)} className="text-neutral-400 hover:text-red-500 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={addFeature} className="mt-1">
                Add Feature
              </Button>
            </div>

            <hr className="border-neutral-200" />

            <div>
              <p className="text-sm font-medium text-neutral-700 mb-3">Specifications</p>
              <p className="text-xs text-neutral-400 mb-3">Add key-value pairs like Weight, Dimensions, Material, etc.</p>
              {form.specs.map((s, i) => (
                <div key={`spec-${i}`} className="flex items-center gap-2 mb-2">
                  <input
                    value={s.key}
                    onChange={(e) => updateSpec(i, "key", e.target.value)}
                    placeholder="Label (e.g. Weight)"
                    className="flex h-9 w-44 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                  <input
                    value={s.value}
                    onChange={(e) => updateSpec(i, "value", e.target.value)}
                    placeholder="Value (e.g. 1.5 kg)"
                    className="flex h-9 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                  />
                  {form.specs.length > 1 && (
                    <button onClick={() => removeSpec(i)} className="text-neutral-400 hover:text-red-500 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={addSpec} className="mt-1">
                Add Specification
              </Button>
            </div>
          </div>
        )}

        {activeTab === "seo" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-neutral-500">Optimize this product for search engines.</p>
              <Button
                size="sm"
                icon={<Sparkles className="h-3.5 w-3.5" />}
                onClick={generateSEO}
                loading={seoGenerating}
                disabled={!form.name.trim()}
              >
                Generate SEO
              </Button>
            </div>
            {seoGenerating && (
              <div className="rounded-lg bg-brand/5 border border-brand/20 px-4 py-3 text-sm text-brand">
                ✨ Generating SEO-optimized metadata from your product data...
              </div>
            )}
            <Input
              label="SEO Title"
              value={form.seoTitle}
              onChange={(e) => update("seoTitle", e.target.value)}
              placeholder="Premium Wooden Hamper | Best Corporate Gifts | UVACAS"
              hint={`${form.seoTitle.length}/70 characters — ${70 - form.seoTitle.length} remaining`}
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700">SEO Description</label>
              <textarea
                value={form.seoDescription}
                onChange={(e) => update("seoDescription", e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                placeholder="Explore Premium Wooden Hamper – handcrafted... Perfect for corporate gifting at UVACAS. Shop now!"
              />
              <p className="mt-1 text-xs text-neutral-400">{form.seoDescription.length}/160 characters — {160 - form.seoDescription.length} remaining</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Link href="/dashboard/products">
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button icon={<Package className="h-4 w-4" />} onClick={handleSave} loading={saving}>
          {mode === "create" ? "Create Product" : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
