"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ProductForm, type ProductFormData } from "@/components/shared/product-form";
import { useToast } from "@/components/ui/toast";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { error } = useToast();
  const [initialData, setInitialData] = useState<ProductFormData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found");
        return r.json();
      })
      .then((p) => {
        setInitialData({
          name: p.name ?? "",
          slug: p.slug ?? "",
          description: p.description ?? "",
          shortDescription: p.shortDescription ?? "",
          price: String(p.price ?? ""),
          compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
          categoryId: p.categoryId ?? "",
          features: p.features?.length ? p.features : [""],
          specs: p.specs && Object.keys(p.specs).length
            ? Object.entries(p.specs).map(([key, value]) => ({ key, value: String(value) }))
            : [{ key: "", value: "" }],
          imageUrls: p.images?.length ? p.images.map((img: { url: string }) => img.url) : [""],
          variants: p.variants?.length
            ? p.variants.map((v: { name: string; sku: string; price: number; stock: number }) => ({
                name: v.name,
                sku: v.sku,
                price: String(v.price),
                stock: String(v.stock),
              }))
            : [{ name: "Default", sku: "", price: "", stock: "100" }],
          minOrder: String(p.minOrder ?? "1"),
          seoTitle: p.seoTitle ?? "",
          seoDescription: p.seoDescription ?? "",
        });
        setLoading(false);
      })
      .catch(() => {
        error("Failed to load product");
        router.push("/dashboard/products");
      });
  }, [id, error, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-200 border-t-brand" />
      </div>
    );
  }

  return initialData ? <ProductForm initialData={initialData} productId={id} mode="edit" /> : null;
}
