import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createProductService } from "../product.service.js";

type ProductRecord = {
  id: string;
  company_id: string;
  name: string;
  slug: string;
  sku: string;
  base_price: number;
  category_id: string | null;
  description: string | null;
  short_description: string | null;
  compare_at_price: number | null;
  unit: string;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
};

type ProductTagRecord = {
  id: string;
  product_id: string;
  tag: string;
};

function setupTest() {
  const products: ProductRecord[] = [];
  const tags: ProductTagRecord[] = [];
  let productIdCounter = 1;
  let tagIdCounter = 1;

  const prisma = {
    products: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const product: ProductRecord = {
          id: `product-${productIdCounter++}`,
          company_id: data.company_id as string,
          name: data.name as string,
          slug: data.slug as string,
          sku: data.sku as string,
          base_price: data.base_price as number,
          category_id: (data.category_id as string) ?? null,
          description: (data.description as string) ?? null,
          short_description: (data.short_description as string) ?? null,
          compare_at_price: (data.compare_at_price as number) ?? null,
          unit: (data.unit as string) ?? "piece",
          is_active: true,
          seo_title: (data.seo_title as string) ?? null,
          seo_description: (data.seo_description as string) ?? null,
          sort_order: 0,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        };
        products.push(product);
        return product;
      }),
      findUnique: vi.fn(
        async ({
          where: { id },
          _include,
        }: {
          where: { id: string };
          _include?: Record<string, unknown>;
        }) => {
          const product = products.find((p) => p.id === id) ?? null;
          if (!product || product.deleted_at) return null;
          return {
            ...product,
            tags: tags.filter((t) => t.product_id === id),
          };
        },
      ),
      findMany: vi.fn(
        async ({
          where,
          _include,
          _orderBy,
          take,
          skip,
        }: {
          where?: Record<string, unknown>;
          _include?: Record<string, unknown>;
          _orderBy?: Record<string, string>;
          take?: number;
          skip?: number;
        } = {}) => {
          let filtered = products.filter((p) => p.deleted_at === null);
          if (where?.company_id) {
            filtered = filtered.filter((p) => p.company_id === where.company_id);
          }
          if (where?.is_active !== undefined) {
            filtered = filtered.filter((p) => p.is_active === where.is_active);
          }
          if (where?.category_id) {
            filtered = filtered.filter((p) => p.category_id === where.category_id);
          }
          return filtered.slice(skip ?? 0, (skip ?? 0) + (take ?? 50));
        },
      ),
      count: vi.fn(async ({ where }: { where?: Record<string, unknown> } = {}) => {
        let filtered = products.filter((p) => p.deleted_at === null);
        if (where?.company_id) {
          filtered = filtered.filter((p) => p.company_id === where.company_id);
        }
        if (where?.is_active !== undefined) {
          filtered = filtered.filter((p) => p.is_active === where.is_active);
        }
        return filtered.length;
      }),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = products.findIndex((p) => p.id === id);
          if (idx === -1) throw new Error("Product not found");
          const existing = products[idx] as ProductRecord;
          const updated = { ...existing, ...data, updated_at: new Date() } as ProductRecord;
          products[idx] = updated;
          return updated;
        },
      ),
    },
    product_tags: {
      createMany: vi.fn(async ({ data }: { data: { product_id: string; tag: string }[] }) => {
        for (const d of data) {
          tags.push({ id: `tag-${tagIdCounter++}`, ...d });
        }
      }),
      deleteMany: vi.fn(async ({ where }: { where: { product_id: string } }) => {
        const idxs = tags.map((t, i) => (t.product_id === where.product_id ? i : -1)).filter((i) => i >= 0);
        for (const i of idxs.reverse()) tags.splice(i, 1);
      }),
    },
    product_images: {
      updateMany: vi.fn(),
      update: vi.fn(),
    },
  };

  function seedProduct(props: Partial<ProductRecord> = {}): ProductRecord {
    const product: ProductRecord = {
      id: `product-${productIdCounter++}`,
      company_id: "company-1",
      name: "Test Product",
      slug: `test-product-${productIdCounter}`,
      sku: `SKU-${productIdCounter}`,
      base_price: 29.99,
      category_id: null,
      description: null,
      short_description: null,
      compare_at_price: null,
      unit: "piece",
      is_active: true,
      seo_title: null,
      seo_description: null,
      sort_order: 0,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      ...props,
    };
    products.push(product);
    return product;
  }

  const productService = createProductService({
    prisma: prisma as unknown as PrismaClient,
  });

  return { productService, products, tags, seedProduct, prisma };
}

describe("ProductService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  describe("create", () => {
    it("creates a product with required fields", async () => {
      await ctx.productService.create({
        companyId: "company-1",
        name: "New Product",
        slug: "new-product",
        sku: "SKU-NEW",
        basePrice: 19.99,
      });

      const created = ctx.products[0];
      expect(created?.name).toBe("New Product");
    });

    it("creates tags when provided", async () => {
      await ctx.productService.create({
        companyId: "company-1",
        name: "Tagged Product",
        slug: "tagged-product",
        sku: "SKU-TAG",
        basePrice: 9.99,
        tags: ["eco", "new"],
      });

      expect(ctx.tags).toHaveLength(2);
    });
  });

  describe("getById", () => {
    it("returns a product by id", async () => {
      const seeded = ctx.seedProduct({ name: "GetMe" });

      const result = await ctx.productService.getById(seeded.id);
      expect(result.name).toBe("GetMe");
    });

    it("throws for deleted product", async () => {
      const seeded = ctx.seedProduct({ deleted_at: new Date() });
      await expect(ctx.productService.getById(seeded.id)).rejects.toThrow("Product not found");
    });

    it("throws for nonexistent product", async () => {
      await expect(ctx.productService.getById("fake")).rejects.toThrow("Product not found");
    });
  });

  describe("update", () => {
    it("updates product fields", async () => {
      const seeded = ctx.seedProduct({ name: "Old Name", base_price: 10 });

      await ctx.productService.update(seeded.id, { name: "New Name", basePrice: 20 });

      const p = ctx.products.find((pr) => pr.id === seeded.id);
      expect(p?.name).toBe("New Name");
      expect(p?.base_price).toBe(20);
    });

    it("updates tags", async () => {
      const seeded = ctx.seedProduct();
      ctx.tags.push({ id: "t1", product_id: seeded.id, tag: "old" });

      await ctx.productService.update(seeded.id, { tags: ["new"] });

      expect(ctx.tags).toHaveLength(1);
      const t = ctx.tags[0];
      expect(t?.tag).toBe("new");
    });

    it("throws on deleted product", async () => {
      const seeded = ctx.seedProduct({ deleted_at: new Date() });
      await expect(ctx.productService.update(seeded.id, { name: "nope" })).rejects.toThrow(
        "Product not found",
      );
    });
  });

  describe("list", () => {
    it("returns all products for company", async () => {
      ctx.seedProduct({ company_id: "company-1", name: "A" });
      ctx.seedProduct({ company_id: "company-1", name: "B" });
      ctx.seedProduct({ company_id: "company-2", name: "C" });

      const result = await ctx.productService.list({ companyId: "company-1" });
      expect(result.total).toBe(2);
    });

    it("filters by isActive", async () => {
      ctx.seedProduct({ is_active: true });
      ctx.seedProduct({ is_active: false });

      const result = await ctx.productService.list({ companyId: "company-1", isActive: true });
      expect(result.total).toBe(1);
    });
  });

  describe("softDelete", () => {
    it("soft deletes a product", async () => {
      const seeded = ctx.seedProduct();

      await ctx.productService.softDelete(seeded.id);

      const p = ctx.products.find((pr) => pr.id === seeded.id);
      expect(p?.deleted_at).toBeInstanceOf(Date);
      expect(p?.is_active).toBe(false);
    });

    it("throws on already deleted", async () => {
      const seeded = ctx.seedProduct({ deleted_at: new Date() });
      await expect(ctx.productService.softDelete(seeded.id)).rejects.toThrow("Product not found");
    });
  });

  describe("setPrimaryImage", () => {
    it("updates primary image", async () => {
      ctx.seedProduct({ id: "prod-1" });

      await ctx.productService.setPrimaryImage("prod-1", "img-1");

      expect(ctx.prisma.product_images.updateMany).toHaveBeenCalledWith({
        where: { product_id: "prod-1" },
        data: { is_primary: false },
      });
      expect(ctx.prisma.product_images.update).toHaveBeenCalledWith({
        where: { id: "img-1" },
        data: { is_primary: true },
      });
    });
  });
});
