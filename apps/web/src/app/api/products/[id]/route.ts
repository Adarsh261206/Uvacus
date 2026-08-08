import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { requireAdmin , handleApiError } from "@/lib/auth";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const product = await prisma.products.findFirst({
      where: { id, deleted_at: null },
      include: {
        images: { orderBy: { sort_order: "asc" }, include: { media: { select: { file_path: true } } } },
        category: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
        variants: { orderBy: { sort_order: "asc" } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const reviewCount = product.reviews.length;
    const avgRating = reviewCount > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : 0;
    const features = Array.isArray(product.features) ? product.features : [];
    const specs = product.specs && typeof product.specs === "object" && !Array.isArray(product.specs)
      ? product.specs as Record<string, string>
      : {};

    return NextResponse.json({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description ?? "",
      shortDescription: product.short_description ?? "",
      price: Number(product.base_price),
      compareAtPrice: product.compare_at_price ? Number(product.compare_at_price) : null,
      categoryId: product.category_id,
      category: product.category?.name ?? "Uncategorized",
      categorySlug: product.category?.slug ?? "uncategorized",
      images: product.images.map((img) => ({ id: img.id, url: img.media?.file_path ?? "", isPrimary: img.is_primary, sortOrder: img.sort_order })),
      rating: Math.round(avgRating * 10) / 10,
      reviewCount,
      features,
      specs,
      inStock: product.is_active,
      isActive: product.is_active,
      minOrder: product.min_order,
      seoTitle: product.seo_title ?? "",
      seoDescription: product.seo_description ?? "",
      variants: product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        name: v.name,
        price: Number(v.price),
        stock: v.stock,
        isActive: v.is_active,
      })),
    });  } catch (error) {
    return handleApiError(error, "Failed to fetch product");
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const { name, slug, description, shortDescription, price, compareAtPrice, categoryId, isActive, features, specs, minOrder, seoTitle, seoDescription } = body;

    if (slug !== undefined && slug !== null) {
      const slugTaken = await prisma.products.findFirst({
        where: { slug, deleted_at: null, id: { not: id } },
        select: { id: true },
      });
      if (slugTaken) {
        return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
      }
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;
    if (slug !== undefined) updateData.sku = slug.toUpperCase().replace(/-/g, "_");
    if (description !== undefined) updateData.description = description;
    if (shortDescription !== undefined) updateData.short_description = shortDescription;
    if (price !== undefined) updateData.base_price = price;
    if (compareAtPrice !== undefined) updateData.compare_at_price = compareAtPrice || null;
    if (categoryId !== undefined) updateData.category_id = categoryId || null;
    if (isActive !== undefined) updateData.is_active = isActive;
    if (features !== undefined) updateData.features = features;
    if (specs !== undefined) updateData.specs = specs;
    if (minOrder !== undefined) updateData.min_order = minOrder;
    if (seoTitle !== undefined) updateData.seo_title = seoTitle;
    if (seoDescription !== undefined) updateData.seo_description = seoDescription;

    const product = await prisma.products.update({ where: { id }, data: updateData });

    // Handle variants update if provided
    if (body.variants && Array.isArray(body.variants)) {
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
      // Delete existing variants
      await prisma.product_variants.deleteMany({ where: { product_id: id } });
      // Create new variants
      for (const v of body.variants) {
        await prisma.product_variants.create({
          data: {
            product_id: id,
            sku: uniqueSku(v.sku || `${slug?.toUpperCase()?.replace(/-/g, "_") || "PROD"}_${v.name?.toUpperCase().replace(/\s+/g, "_") || "DEFAULT"}`),
            name: v.name || "Default",
            price: v.price ?? price ?? 0,
            stock: v.stock ?? 0,
            is_active: v.isActive ?? true,
            sort_order: v.sortOrder ?? 0,
          },
        });
      }
    }

    // Handle images update if provided
    if (body.imageUrls && Array.isArray(body.imageUrls)) {
      // Delete existing product images
      const existingImages = await prisma.product_images.findMany({ where: { product_id: id } });
      for (const img of existingImages) {
        await prisma.product_images.delete({ where: { id: img.id } });
      }
      // Create new ones
      for (let i = 0; i < body.imageUrls.length; i++) {
        const url = body.imageUrls[i];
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
          data: { product_id: id, media_id: media.id, sort_order: i, is_primary: i === 0 },
        });
      }
    }

    return NextResponse.json({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.base_price),
      isActive: product.is_active,
    });  } catch (error) {
    return handleApiError(error, "Failed to update product");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.products.update({
      where: { id },
      data: { deleted_at: new Date(), is_active: false },
    });
    return NextResponse.json({ success: true });  } catch (error) {
    return handleApiError(error, "Failed to delete product");
  }
}
