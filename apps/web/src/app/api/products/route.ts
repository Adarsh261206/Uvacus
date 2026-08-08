import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { requireAdmin , handleApiError } from "@/lib/auth";

export async function GET() {
  try {
    const products = await prisma.products.findMany({
      where: { deleted_at: null, is_active: true },
      include: {
        images: { orderBy: { sort_order: "asc" }, take: 1, include: { media: { select: { file_path: true } } } },
        category: { select: { name: true, slug: true } },
        reviews: { select: { rating: true } },
        variants: { select: { price: true } },
      },
      orderBy: { sort_order: "asc" },
    });

    const mapped = products.map((p) => {
      const reviewCount = p.reviews.length;
      const avgRating = reviewCount > 0
        ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
        : 0;
      const price = p.variants[0] ? Number(p.variants[0].price) : Number(p.base_price);
      const compareAtPrice = p.compare_at_price ? Number(p.compare_at_price) : null;
      const features = Array.isArray(p.features) ? p.features : [];
      const specs = p.specs && typeof p.specs === "object" && !Array.isArray(p.specs) ? p.specs as Record<string, string> : {};

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description ?? "",
        shortDescription: p.short_description ?? "",
        price,
        compareAtPrice,
        category: p.category?.name ?? "Uncategorized",
        categorySlug: p.category?.slug ?? "uncategorized",
        images: p.images.map((img) => img.media?.file_path ?? ""),
        rating: Math.round(avgRating * 10) / 10,
        reviewCount,
        features,
        specs,
        inStock: p.is_active,
        minOrder: p.min_order,
      };
    });

    return NextResponse.json(mapped);  } catch (error) {
    return handleApiError(error, "Failed to fetch products");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { name, slug, description, shortDescription, price, compareAtPrice, categoryId, features, specs, minOrder, variants, imageUrls } = body;

    if (!name || !slug || price === undefined) {
      return NextResponse.json({ error: "name, slug, and price are required" }, { status: 400 });
    }

    const existingSlug = await prisma.products.findFirst({
      where: { slug, deleted_at: null },
      select: { id: true },
    });
    if (existingSlug) {
      return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
    }

    const product = await prisma.products.create({
      data: {
        company_id: "00000000-0000-0000-0000-000000000001",
        category_id: categoryId || null,
        name,
        slug,
        sku: slug.toUpperCase().replace(/-/g, "_"),
        description: description || null,
        short_description: shortDescription || null,
        base_price: price,
        compare_at_price: compareAtPrice || null,
        features: features ?? [],
        specs: specs ?? {},
        min_order: minOrder ?? 1,
        is_active: true,
      },
    });

    // Create default variant
    const usedSkus = new Set<string>();
    const uniqueSku = (base: string) => {
      let candidate = base;
      let i = 2;
      while (usedSkus.has(candidate)) {
        candidate = `${base}_${i}`;
        i++;
      }
      usedSkus.add(candidate);
      return candidate;
    };

    if (variants && variants.length > 0) {
      for (const v of variants) {
        await prisma.product_variants.create({
          data: {
            product_id: product.id,
            sku: uniqueSku(v.sku || `${slug.toUpperCase().replace(/-/g, "_")}_${v.name?.toUpperCase().replace(/\s+/g, "_") || "DEFAULT"}`),
            name: v.name || "Default",
            price: v.price ?? price,
            stock: v.stock ?? 0,
            is_active: true,
            sort_order: 0,
          },
        });
      }
    } else {
      await prisma.product_variants.create({
        data: {
          product_id: product.id,
          sku: uniqueSku(slug.toUpperCase().replace(/-/g, "_") + "_DEFAULT"),
          name: "Default",
          price,
          stock: 100,
          is_active: true,
          sort_order: 0,
        },
      });
    }

    // Create media records for image URLs
    if (imageUrls && imageUrls.length > 0) {
      for (let i = 0; i < imageUrls.length; i++) {
        const url = imageUrls[i];
        if (!url) continue;
        const hex = Buffer.from(url).toString("hex").slice(0, 32);
        const media = await prisma.media.upsert({
          where: { file_path: url },
          update: {},
          create: {
            company_id: "00000000-0000-0000-0000-000000000001",
            module: "products",
            original_filename: `image-${i}.jpg`,
            file_path: url,
            mime_type: "image/jpeg",
            size_bytes: 0,
            sha256_hash: hex,
          },
        });
        await prisma.product_images.create({
          data: { product_id: product.id, media_id: media.id, sort_order: i, is_primary: i === 0 },
        });
      }
    }

    return NextResponse.json({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.base_price),
    }, { status: 201 });  } catch (error) {
    return handleApiError(error, "Failed to create product");
  }
}