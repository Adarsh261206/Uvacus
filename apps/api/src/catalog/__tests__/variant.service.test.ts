import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createVariantService } from "../variant.service.js";

type VariantRecord = {
  id: string;
  product_id: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
  is_active: boolean;
  sort_order: number;
  attributes: Record<string, string> | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
};

type AttributeRecord = {
  id: string;
  product_id: string;
  type: string;
  value: string;
  sort_order: number;
};

function setupTest() {
  const variants: VariantRecord[] = [];
  const attributes: AttributeRecord[] = [];
  let variantIdCounter = 1;
  let attributeIdCounter = 1;

  const prisma = {
    product_variants: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const variant: VariantRecord = {
          id: `variant-${variantIdCounter++}`,
          product_id: data.product_id as string,
          sku: data.sku as string,
          name: data.name as string,
          price: data.price as number,
          stock: (data.stock as number) ?? 0,
          is_active: true,
          sort_order: (data.sort_order as number) ?? 0,
          attributes: (data.attributes as Record<string, string>) ?? null,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        };
        variants.push(variant);
        return variant;
      }),
      findUnique: vi.fn(async ({ where: { id } }: { where: { id: string } }) => {
        const variant = variants.find((v) => v.id === id) ?? null;
        if (!variant || variant.deleted_at) return null;
        return variant;
      }),
      findMany: vi.fn(
        async ({
          where,
          _orderBy,
        }: {
          where?: Record<string, unknown>;
          _orderBy?: Record<string, string>;
        } = {}) => {
          let filtered = variants.filter((v) => v.deleted_at === null);
          if (where?.product_id) {
            filtered = filtered.filter((v) => v.product_id === where.product_id);
          }
          return filtered;
        },
      ),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = variants.findIndex((v) => v.id === id);
          if (idx === -1) throw new Error("Variant not found");
          const existing = variants[idx] as VariantRecord;
          const updated = { ...existing, ...data, updated_at: new Date() } as VariantRecord;
          variants[idx] = updated;
          return updated;
        },
      ),
    },
    variant_attributes: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const attr: AttributeRecord = {
          id: `attr-${attributeIdCounter++}`,
          product_id: data.product_id as string,
          type: data.type as string,
          value: data.value as string,
          sort_order: (data.sort_order as number) ?? 0,
        };
        attributes.push(attr);
        return attr;
      }),
      findMany: vi.fn(
        async ({
          where,
          _orderBy,
        }: {
          where?: Record<string, unknown>;
          _orderBy?: Record<string, unknown>;
        } = {}) => {
          let filtered = [...attributes];
          if (where?.product_id) {
            filtered = filtered.filter((a) => a.product_id === where.product_id);
          }
          return filtered.sort((a, b) => a.type.localeCompare(b.type) || a.sort_order - b.sort_order);
        },
      ),
      delete: vi.fn(async ({ where: { id } }: { where: { id: string } }) => {
        const idx = attributes.findIndex((a) => a.id === id);
        if (idx >= 0) attributes.splice(idx, 1);
      }),
    },
  };

  function seedVariant(props: Partial<VariantRecord> = {}): VariantRecord {
    const variant: VariantRecord = {
      id: `variant-${variantIdCounter++}`,
      product_id: "product-1",
      sku: `SKU-V-${variantIdCounter}`,
      name: "Default Variant",
      price: 29.99,
      stock: 100,
      is_active: true,
      sort_order: 0,
      attributes: null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      ...props,
    };
    variants.push(variant);
    return variant;
  }

  const variantService = createVariantService({
    prisma: prisma as unknown as PrismaClient,
  });

  return { variantService, variants, attributes, seedVariant, prisma };
}

describe("VariantService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  describe("createVariant", () => {
    it("creates a variant", async () => {
      const result = await ctx.variantService.createVariant({
        productId: "product-1",
        sku: "SKU-RED",
        name: "Red",
        price: 34.99,
        stock: 50,
      });

      expect(ctx.variants).toHaveLength(1);
      expect(result.sku).toBe("SKU-RED");
      expect(result.price).toBe(34.99);
    });

    it("creates a variant with attributes", async () => {
      await ctx.variantService.createVariant({
        productId: "product-1",
        sku: "SKU-ATTR",
        name: "Large Blue",
        price: 39.99,
        attributes: { color: "blue", size: "L" },
      });

      const v = ctx.variants[0];
      expect(v?.attributes).toEqual({ color: "blue", size: "L" });
    });
  });

  describe("updateVariant", () => {
    it("updates variant fields", async () => {
      const seeded = ctx.seedVariant({ price: 10, stock: 5 });

      await ctx.variantService.updateVariant(seeded.id, { price: 25, stock: 100 });

      const updated = ctx.variants.find((v) => v.id === seeded.id);
      expect(updated?.price).toBe(25);
      expect(updated?.stock).toBe(100);
    });

    it("throws on deleted variant", async () => {
      const seeded = ctx.seedVariant({ deleted_at: new Date() });
      await expect(ctx.variantService.updateVariant(seeded.id, { price: 99 })).rejects.toThrow(
        "Variant not found",
      );
    });
  });

  describe("deleteVariant", () => {
    it("soft deletes a variant", async () => {
      const seeded = ctx.seedVariant();

      await ctx.variantService.deleteVariant(seeded.id);

      const deleted = ctx.variants.find((v) => v.id === seeded.id);
      expect(deleted?.deleted_at).toBeInstanceOf(Date);
      expect(deleted?.is_active).toBe(false);
    });

    it("throws on already deleted", async () => {
      const seeded = ctx.seedVariant({ deleted_at: new Date() });
      await expect(ctx.variantService.deleteVariant(seeded.id)).rejects.toThrow("Variant not found");
    });
  });

  describe("listVariants", () => {
    it("returns variants for a product", async () => {
      ctx.seedVariant({ product_id: "product-1", name: "A" });
      ctx.seedVariant({ product_id: "product-1", name: "B" });
      ctx.seedVariant({ product_id: "product-2", name: "C" });

      const result = await ctx.variantService.listVariants("product-1");
      expect(result).toHaveLength(2);
    });

    it("excludes deleted variants", async () => {
      ctx.seedVariant({ product_id: "product-1", name: "A" });
      ctx.seedVariant({ product_id: "product-1", name: "B", deleted_at: new Date() });

      const result = await ctx.variantService.listVariants("product-1");
      expect(result).toHaveLength(1);
    });
  });

  describe("attributes", () => {
    it("creates an attribute", async () => {
      const result = await ctx.variantService.createAttribute({
        productId: "product-1",
        type: "color",
        value: "red",
      });

      expect(ctx.attributes).toHaveLength(1);
      expect(result.type).toBe("color");
    });

    it("lists attributes for a product", async () => {
      await ctx.variantService.createAttribute({ productId: "product-1", type: "size", value: "M" });
      await ctx.variantService.createAttribute({ productId: "product-1", type: "size", value: "L" });
      await ctx.variantService.createAttribute({ productId: "product-2", type: "color", value: "blue" });

      const result = await ctx.variantService.listAttributes("product-1");
      expect(result).toHaveLength(2);
    });

    it("deletes an attribute", async () => {
      const attr = await ctx.variantService.createAttribute({
        productId: "product-1",
        type: "color",
        value: "red",
      });

      await ctx.variantService.deleteAttribute(attr.id);

      expect(ctx.attributes).toHaveLength(0);
    });
  });
});
