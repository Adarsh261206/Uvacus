import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createCollectionService } from "../collection.service.js";

type CollectionRecord = {
  id: string;
  company_id: string;
  name: string;
  slug: string;
  description: string | null;
  image_id: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
};

type CollectionProductRecord = {
  id: string;
  collection_id: string;
  product_id: string;
  sort_order: number;
};

function setupTest() {
  const collections: CollectionRecord[] = [];
  const collectionProducts: CollectionProductRecord[] = [];
  let collectionIdCounter = 1;
  let cpIdCounter = 1;

  const prisma = {
    collections: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const col: CollectionRecord = {
          id: `collection-${collectionIdCounter++}`,
          company_id: data.company_id as string,
          name: data.name as string,
          slug: data.slug as string,
          description: (data.description as string) ?? null,
          image_id: (data.image_id as string) ?? null,
          is_active: true,
          sort_order: (data.sort_order as number) ?? 0,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        };
        collections.push(col);
        return col;
      }),
      findUnique: vi.fn(
        async ({
          where: { id },
          _include,
        }: {
          where: { id: string };
          _include?: Record<string, unknown>;
        }) => {
          const col = collections.find((c) => c.id === id) ?? null;
          if (!col || col.deleted_at) return null;
          return {
            ...col,
            products: collectionProducts
              .filter((cp) => cp.collection_id === id)
              .map((cp) => ({
                ...cp,
                product: {
                  id: cp.product_id,
                  name: "Product",
                  slug: "product",
                  base_price: 10,
                  is_active: true,
                },
              })),
          };
        },
      ),
      findMany: vi.fn(
        async ({
          where,
          _include,
          _orderBy,
        }: {
          where?: Record<string, unknown>;
          _include?: Record<string, unknown>;
          _orderBy?: Record<string, string>;
        } = {}) => {
          let filtered = collections.filter((c) => c.deleted_at === null);
          if (where?.company_id) {
            filtered = filtered.filter((c) => c.company_id === where.company_id);
          }
          if (where?.is_active !== undefined) {
            filtered = filtered.filter((c) => c.is_active === where.is_active);
          }
          return filtered.map((c) => ({
            ...c,
            _count: {
              products: collectionProducts.filter((cp) => cp.collection_id === c.id).length,
            },
          }));
        },
      ),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = collections.findIndex((c) => c.id === id);
          if (idx === -1) throw new Error("Collection not found");
          const existing = collections[idx] as CollectionRecord;
          const updated = { ...existing, ...data, updated_at: new Date() } as CollectionRecord;
          collections[idx] = updated;
          return updated;
        },
      ),
    },
    collection_products: {
      createMany: vi.fn(
        async ({ data }: { data: { collection_id: string; product_id: string; sort_order: number }[] }) => {
          for (const d of data) {
            collectionProducts.push({ id: `cp-${cpIdCounter++}`, ...d });
          }
        },
      ),
      deleteMany: vi.fn(async ({ where }: { where: { collection_id: string } }) => {
        const idxs = collectionProducts
          .map((cp, i) => (cp.collection_id === where.collection_id ? i : -1))
          .filter((i) => i >= 0);
        for (const i of idxs.reverse()) collectionProducts.splice(i, 1);
      }),
    },
  };

  function seedCollection(props: Partial<CollectionRecord> = {}): CollectionRecord {
    const col: CollectionRecord = {
      id: `collection-${collectionIdCounter++}`,
      company_id: "company-1",
      name: "Test Collection",
      slug: `test-collection-${collectionIdCounter}`,
      description: null,
      image_id: null,
      is_active: true,
      sort_order: 0,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      ...props,
    };
    collections.push(col);
    return col;
  }

  const collectionService = createCollectionService({
    prisma: prisma as unknown as PrismaClient,
  });

  return { collectionService, collections, collectionProducts, seedCollection, prisma };
}

describe("CollectionService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  describe("create", () => {
    it("creates a collection without products", async () => {
      await ctx.collectionService.create({
        companyId: "company-1",
        name: "Summer Collection",
        slug: "summer-collection",
      });

      expect(ctx.collections).toHaveLength(1);
      const col = ctx.collections[0];
      expect(col?.name).toBe("Summer Collection");
    });

    it("creates a collection with products", async () => {
      await ctx.collectionService.create({
        companyId: "company-1",
        name: "Winter Collection",
        slug: "winter-collection",
        productIds: ["prod-1", "prod-2"],
      });

      expect(ctx.collectionProducts).toHaveLength(2);
    });
  });

  describe("getById", () => {
    it("returns a collection", async () => {
      const seeded = ctx.seedCollection({ name: "Featured" });

      const result = await ctx.collectionService.getById(seeded.id);
      expect(result.name).toBe("Featured");
    });

    it("throws for deleted collection", async () => {
      const seeded = ctx.seedCollection({ deleted_at: new Date() });
      await expect(ctx.collectionService.getById(seeded.id)).rejects.toThrow("Collection not found");
    });
  });

  describe("update", () => {
    it("updates collection fields", async () => {
      const seeded = ctx.seedCollection({ name: "Old", is_active: true });

      await ctx.collectionService.update(seeded.id, {
        name: "Renamed",
        isActive: false,
      });

      const col = ctx.collections.find((c) => c.id === seeded.id);
      expect(col?.name).toBe("Renamed");
      expect(col?.is_active).toBe(false);
    });

    it("replaces products when productIds provided", async () => {
      const seeded = ctx.seedCollection();
      ctx.collectionProducts.push({
        id: "cp-old",
        collection_id: seeded.id,
        product_id: "old-product",
        sort_order: 0,
      });

      await ctx.collectionService.update(seeded.id, {
        productIds: ["new-product"],
      });

      expect(ctx.collectionProducts).toHaveLength(1);
      const cp = ctx.collectionProducts[0];
      expect(cp?.product_id).toBe("new-product");
    });
  });

  describe("list", () => {
    it("returns collections for company", async () => {
      ctx.seedCollection({ company_id: "company-1", name: "A" });
      ctx.seedCollection({ company_id: "company-1", name: "B" });
      ctx.seedCollection({ company_id: "company-2", name: "C" });

      const result = await ctx.collectionService.list("company-1");
      expect(result).toHaveLength(2);
    });
  });

  describe("softDelete", () => {
    it("soft deletes a collection", async () => {
      const seeded = ctx.seedCollection();

      await ctx.collectionService.softDelete(seeded.id);

      const col = ctx.collections.find((c) => c.id === seeded.id);
      expect(col?.deleted_at).toBeInstanceOf(Date);
      expect(col?.is_active).toBe(false);
    });
  });
});
