import type { PrismaClient } from "@uvacas/database";

export interface CollectionServiceDeps {
  prisma: PrismaClient;
}

export interface CreateCollectionInput {
  companyId: string;
  name: string;
  slug: string;
  description?: string;
  imageId?: string;
  productIds?: string[];
  sortOrder?: number;
}

export interface UpdateCollectionInput {
  name?: string;
  slug?: string;
  description?: string;
  imageId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
  productIds?: string[];
}

export function createCollectionService(deps: CollectionServiceDeps) {
  async function create(input: CreateCollectionInput) {
    const collection = await deps.prisma.collections.create({
      data: {
        company_id: input.companyId,
        name: input.name,
        slug: input.slug,
        description: input.description,
        image_id: input.imageId,
        sort_order: input.sortOrder ?? 0,
      },
    });

    if (input.productIds && input.productIds.length > 0) {
      await deps.prisma.collection_products.createMany({
        data: input.productIds.map((productId, idx) => ({
          collection_id: collection.id,
          product_id: productId,
          sort_order: idx,
        })),
      });
    }

    return deps.prisma.collections.findUnique({
      where: { id: collection.id },
      include: {
        products: {
          include: { product: { select: { id: true, name: true, slug: true, base_price: true } } },
          orderBy: { sort_order: "asc" },
        },
      },
    });
  }

  async function getById(collectionId: string) {
    const collection = await deps.prisma.collections.findUnique({
      where: { id: collectionId },
      include: {
        products: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, base_price: true, is_active: true },
            },
          },
          orderBy: { sort_order: "asc" },
        },
      },
    });
    if (!collection || collection.deleted_at) throw new Error("Collection not found");
    return collection;
  }

  async function update(collectionId: string, input: UpdateCollectionInput) {
    const collection = await deps.prisma.collections.findUnique({ where: { id: collectionId } });
    if (!collection || collection.deleted_at) throw new Error("Collection not found");

    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.slug !== undefined) data.slug = input.slug;
    if (input.description !== undefined) data.description = input.description;
    if (input.imageId !== undefined) data.image_id = input.imageId;
    if (input.isActive !== undefined) data.is_active = input.isActive;
    if (input.sortOrder !== undefined) data.sort_order = input.sortOrder;

    await deps.prisma.collections.update({ where: { id: collectionId }, data });

    if (input.productIds !== undefined) {
      await deps.prisma.collection_products.deleteMany({ where: { collection_id: collectionId } });
      if (input.productIds.length > 0) {
        await deps.prisma.collection_products.createMany({
          data: input.productIds.map((productId, idx) => ({
            collection_id: collectionId,
            product_id: productId,
            sort_order: idx,
          })),
        });
      }
    }

    return deps.prisma.collections.findUnique({
      where: { id: collectionId },
      include: {
        products: {
          include: { product: { select: { id: true, name: true, slug: true } } },
          orderBy: { sort_order: "asc" },
        },
      },
    });
  }

  async function list(companyId: string, includeInactive = false) {
    const where: Record<string, unknown> = { company_id: companyId, deleted_at: null };
    if (!includeInactive) where.is_active = true;

    const collections = await deps.prisma.collections.findMany({
      where,
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { sort_order: "asc" },
    });

    return collections;
  }

  async function softDelete(collectionId: string) {
    const collection = await deps.prisma.collections.findUnique({ where: { id: collectionId } });
    if (!collection || collection.deleted_at) throw new Error("Collection not found");
    await deps.prisma.collections.update({
      where: { id: collectionId },
      data: { deleted_at: new Date(), is_active: false },
    });
  }

  return { create, getById, update, list, softDelete };
}

export type CollectionService = ReturnType<typeof createCollectionService>;
