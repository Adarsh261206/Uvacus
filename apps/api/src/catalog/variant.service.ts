import type { PrismaClient } from "@uvacas/database";

export interface VariantServiceDeps {
  prisma: PrismaClient;
}

export interface CreateVariantInput {
  productId: string;
  sku: string;
  name: string;
  price: number;
  stock?: number;
  attributes?: Record<string, string>;
  sortOrder?: number;
}

export interface UpdateVariantInput {
  sku?: string;
  name?: string;
  price?: number;
  stock?: number;
  isActive?: boolean;
  attributes?: Record<string, string>;
  sortOrder?: number;
}

export interface CreateAttributeInput {
  productId: string;
  type: string;
  value: string;
  sortOrder?: number;
}

export function createVariantService(deps: VariantServiceDeps) {
  async function createVariant(input: CreateVariantInput) {
    return deps.prisma.product_variants.create({
      data: {
        product_id: input.productId,
        sku: input.sku,
        name: input.name,
        price: input.price,
        stock: input.stock ?? 0,
        attributes: (input.attributes as never) ?? undefined,
        sort_order: input.sortOrder ?? 0,
      },
    });
  }

  async function updateVariant(variantId: string, input: UpdateVariantInput) {
    const variant = await deps.prisma.product_variants.findUnique({
      where: { id: variantId },
    });
    if (!variant || variant.deleted_at) throw new Error("Variant not found");

    const data: Record<string, unknown> = {};
    if (input.sku !== undefined) data.sku = input.sku;
    if (input.name !== undefined) data.name = input.name;
    if (input.price !== undefined) data.price = input.price;
    if (input.stock !== undefined) data.stock = input.stock;
    if (input.isActive !== undefined) data.is_active = input.isActive;
    if (input.attributes !== undefined) data.attributes = input.attributes as never;
    if (input.sortOrder !== undefined) data.sort_order = input.sortOrder;

    return deps.prisma.product_variants.update({
      where: { id: variantId },
      data,
    });
  }

  async function deleteVariant(variantId: string) {
    const variant = await deps.prisma.product_variants.findUnique({
      where: { id: variantId },
    });
    if (!variant || variant.deleted_at) throw new Error("Variant not found");
    await deps.prisma.product_variants.update({
      where: { id: variantId },
      data: { deleted_at: new Date(), is_active: false },
    });
  }

  async function listVariants(productId: string) {
    return deps.prisma.product_variants.findMany({
      where: { product_id: productId, deleted_at: null },
      orderBy: { sort_order: "asc" },
    });
  }

  async function createAttribute(input: CreateAttributeInput) {
    return deps.prisma.variant_attributes.create({
      data: {
        product_id: input.productId,
        type: input.type,
        value: input.value,
        sort_order: input.sortOrder ?? 0,
      },
    });
  }

  async function listAttributes(productId: string) {
    return deps.prisma.variant_attributes.findMany({
      where: { product_id: productId },
      orderBy: [{ type: "asc" }, { sort_order: "asc" }],
    });
  }

  async function deleteAttribute(attributeId: string) {
    await deps.prisma.variant_attributes.delete({
      where: { id: attributeId },
    });
  }

  return {
    createVariant,
    updateVariant,
    deleteVariant,
    listVariants,
    createAttribute,
    listAttributes,
    deleteAttribute,
  };
}

export type VariantService = ReturnType<typeof createVariantService>;
