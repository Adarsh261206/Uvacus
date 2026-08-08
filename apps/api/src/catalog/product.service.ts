import type { PrismaClient } from "@uvacas/database";

export interface ProductServiceDeps {
  prisma: PrismaClient;
}

export interface CreateProductInput {
  companyId: string;
  name: string;
  slug: string;
  sku: string;
  basePrice: number;
  categoryId?: string;
  description?: string;
  shortDescription?: string;
  compareAtPrice?: number;
  unit?: string;
  seoTitle?: string;
  seoDescription?: string;
  tags?: string[];
}

export interface UpdateProductInput {
  name?: string;
  slug?: string;
  sku?: string;
  basePrice?: number;
  categoryId?: string | null;
  description?: string;
  shortDescription?: string;
  compareAtPrice?: number | null;
  unit?: string;
  isActive?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  tags?: string[];
}

export interface ProductFilter {
  companyId: string;
  categoryId?: string;
  search?: string;
  isActive?: boolean;
  tags?: string[];
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  offset?: number;
}

export function createProductService(deps: ProductServiceDeps) {
  async function create(input: CreateProductInput) {
    const product = await deps.prisma.products.create({
      data: {
        company_id: input.companyId,
        name: input.name,
        slug: input.slug,
        sku: input.sku,
        base_price: input.basePrice,
        category_id: input.categoryId,
        description: input.description,
        short_description: input.shortDescription,
        compare_at_price: input.compareAtPrice,
        unit: input.unit ?? "piece",
        seo_title: input.seoTitle,
        seo_description: input.seoDescription,
      },
    });

    if (input.tags && input.tags.length > 0) {
      await deps.prisma.product_tags.createMany({
        data: input.tags.map((tag) => ({
          product_id: product.id,
          tag,
        })),
      });
    }

    return deps.prisma.products.findUnique({
      where: { id: product.id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { include: { media: true }, orderBy: { sort_order: "asc" } },
        variants: { where: { deleted_at: null } },
        tags: true,
      },
    });
  }

  async function getById(productId: string) {
    const product = await deps.prisma.products.findUnique({
      where: { id: productId },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: {
          include: {
            media: {
              select: {
                id: true,
                file_path: true,
                alt_text: true,
                width: true,
                height: true,
                thumbnail_path: true,
              },
            },
          },
          orderBy: { sort_order: "asc" },
        },
        variants: { where: { deleted_at: null }, orderBy: { sort_order: "asc" } },
        tags: true,
        reviews: {
          where: { deleted_at: null, is_approved: true },
          select: {
            id: true,
            rating: true,
            title: true,
            comment: true,
            user: { select: { id: true } },
            created_at: true,
          },
        },
        pricing_tiers: { where: { deleted_at: null } },
      },
    });
    if (!product || product.deleted_at) throw new Error("Product not found");
    return product;
  }

  async function update(productId: string, input: UpdateProductInput) {
    const product = await deps.prisma.products.findUnique({ where: { id: productId } });
    if (!product || product.deleted_at) throw new Error("Product not found");

    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.slug !== undefined) data.slug = input.slug;
    if (input.sku !== undefined) data.sku = input.sku;
    if (input.basePrice !== undefined) data.base_price = input.basePrice;
    if (input.categoryId !== undefined) data.category_id = input.categoryId;
    if (input.description !== undefined) data.description = input.description;
    if (input.shortDescription !== undefined) data.short_description = input.shortDescription;
    if (input.compareAtPrice !== undefined) data.compare_at_price = input.compareAtPrice;
    if (input.unit !== undefined) data.unit = input.unit;
    if (input.isActive !== undefined) data.is_active = input.isActive;
    if (input.seoTitle !== undefined) data.seo_title = input.seoTitle;
    if (input.seoDescription !== undefined) data.seo_description = input.seoDescription;

    await deps.prisma.products.update({
      where: { id: productId },
      data,
    });

    if (input.tags !== undefined) {
      await deps.prisma.product_tags.deleteMany({ where: { product_id: productId } });
      if (input.tags.length > 0) {
        await deps.prisma.product_tags.createMany({
          data: input.tags.map((tag) => ({ product_id: productId, tag })),
        });
      }
    }

    return deps.prisma.products.findUnique({
      where: { id: productId },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        tags: true,
        variants: { where: { deleted_at: null } },
      },
    });
  }

  async function list(filter: ProductFilter) {
    const where: Record<string, unknown> = {
      company_id: filter.companyId,
      deleted_at: null,
    };
    if (filter.categoryId) where.category_id = filter.categoryId;
    if (filter.isActive !== undefined) where.is_active = filter.isActive;
    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search, mode: "insensitive" } },
        { sku: { contains: filter.search, mode: "insensitive" } },
        { slug: { contains: filter.search, mode: "insensitive" } },
      ];
    }
    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      where.base_price = {};
      if (filter.minPrice !== undefined) (where.base_price as Record<string, unknown>).gte = filter.minPrice;
      if (filter.maxPrice !== undefined) (where.base_price as Record<string, unknown>).lte = filter.maxPrice;
    }
    if (filter.tags && filter.tags.length > 0) {
      where.tags = { some: { tag: { in: filter.tags } } };
    }

    const [products, total] = await Promise.all([
      deps.prisma.products.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: {
            where: { is_primary: true, deleted_at: null },
            take: 1,
            include: { media: { select: { id: true, thumbnail_path: true } } },
          },
          tags: true,
          _count: { select: { variants: true } },
        },
        orderBy: { sort_order: "asc" },
        take: filter.limit ?? 50,
        skip: filter.offset ?? 0,
      }),
      deps.prisma.products.count({ where }),
    ]);

    return { products, total };
  }

  async function softDelete(productId: string) {
    const product = await deps.prisma.products.findUnique({ where: { id: productId } });
    if (!product || product.deleted_at) throw new Error("Product not found");
    await deps.prisma.products.update({
      where: { id: productId },
      data: { deleted_at: new Date(), is_active: false },
    });
  }

  async function setPrimaryImage(productId: string, imageId: string) {
    await deps.prisma.product_images.updateMany({
      where: { product_id: productId },
      data: { is_primary: false },
    });
    await deps.prisma.product_images.update({
      where: { id: imageId },
      data: { is_primary: true },
    });
  }

  return { create, getById, update, list, softDelete, setPrimaryImage };
}

export type ProductService = ReturnType<typeof createProductService>;
