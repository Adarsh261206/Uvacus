import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createCategoryService } from "../category.service.js";

type CategoryRecord = {
  id: string;
  company_id: string;
  name: string;
  slug: string;
  description: string | null;
  parent_id: string | null;
  image_id: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
};

function setupTest() {
  const categories: CategoryRecord[] = [];
  let categoryIdCounter = 1;

  const prisma = {
    categories: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const cat: CategoryRecord = {
          id: `category-${categoryIdCounter++}`,
          company_id: data.company_id as string,
          name: data.name as string,
          slug: data.slug as string,
          description: (data.description as string) ?? null,
          parent_id: (data.parent_id as string) ?? null,
          image_id: (data.image_id as string) ?? null,
          is_active: true,
          sort_order: (data.sort_order as number) ?? 0,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        };
        categories.push(cat);
        return cat;
      }),
      findUnique: vi.fn(
        async ({
          where: { id },
          _include,
        }: {
          where: { id: string };
          _include?: Record<string, unknown>;
        }) => {
          const cat = categories.find((c) => c.id === id) ?? null;
          if (!cat || cat.deleted_at) return null;
          return {
            ...cat,
            parent: cat.parent_id ? (categories.find((c) => c.id === cat.parent_id) ?? null) : null,
            children: categories.filter((c) => c.parent_id === cat.id && !c.deleted_at),
            _count: { products: 0 },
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
          let filtered = categories.filter((c) => c.deleted_at === null);
          if (where?.company_id) {
            filtered = filtered.filter((c) => c.company_id === where.company_id);
          }
          if (where?.is_active !== undefined) {
            filtered = filtered.filter((c) => c.is_active === where.is_active);
          }
          return filtered.map((c) => ({
            ...c,
            _count: {
              products: 0,
              children: categories.filter((ch) => ch.parent_id === c.id && !ch.deleted_at).length,
            },
          }));
        },
      ),
      count: vi.fn(async () => categories.filter((c) => !c.deleted_at).length),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = categories.findIndex((c) => c.id === id);
          if (idx === -1) throw new Error("Category not found");
          const existing = categories[idx] as CategoryRecord;
          const updated = { ...existing, ...data, updated_at: new Date() } as CategoryRecord;
          categories[idx] = updated;
          return updated;
        },
      ),
    },
  };

  function seedCategory(props: Partial<CategoryRecord> = {}): CategoryRecord {
    const cat: CategoryRecord = {
      id: `category-${categoryIdCounter++}`,
      company_id: "company-1",
      name: "Test Category",
      slug: `test-category-${categoryIdCounter}`,
      description: null,
      parent_id: null,
      image_id: null,
      is_active: true,
      sort_order: 0,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      ...props,
    };
    categories.push(cat);
    return cat;
  }

  const categoryService = createCategoryService({
    prisma: prisma as unknown as PrismaClient,
  });

  return { categoryService, categories, seedCategory, prisma };
}

describe("CategoryService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  describe("create", () => {
    it("creates a root category", async () => {
      const result = await ctx.categoryService.create({
        companyId: "company-1",
        name: "Electronics",
        slug: "electronics",
      });

      expect(ctx.categories).toHaveLength(1);
      expect(result.name).toBe("Electronics");
    });

    it("creates a subcategory with parent", async () => {
      const parent = ctx.seedCategory({ id: "cat-parent" });

      await ctx.categoryService.create({
        companyId: "company-1",
        name: "Laptops",
        slug: "laptops",
        parentId: parent.id,
      });

      const child = ctx.categories.find((c) => c.name === "Laptops");
      expect(child?.parent_id).toBe("cat-parent");
    });
  });

  describe("getById", () => {
    it("returns a category", async () => {
      const seeded = ctx.seedCategory({ name: "Books" });

      const result = await ctx.categoryService.getById(seeded.id);
      expect(result.name).toBe("Books");
    });

    it("throws for deleted category", async () => {
      const seeded = ctx.seedCategory({ deleted_at: new Date() });
      await expect(ctx.categoryService.getById(seeded.id)).rejects.toThrow("Category not found");
    });
  });

  describe("update", () => {
    it("updates category fields", async () => {
      const seeded = ctx.seedCategory({ name: "Old" });

      await ctx.categoryService.update(seeded.id, { name: "Updated", isActive: false });

      const cat = ctx.categories.find((c) => c.id === seeded.id);
      expect(cat?.name).toBe("Updated");
      expect(cat?.is_active).toBe(false);
    });

    it("changes parent", async () => {
      const parent = ctx.seedCategory({ id: "new-parent" });
      const child = ctx.seedCategory({ parent_id: "old-parent" });

      await ctx.categoryService.update(child.id, { parentId: parent.id });

      const updated = ctx.categories.find((c) => c.id === child.id);
      expect(updated?.parent_id).toBe("new-parent");
    });
  });

  describe("list", () => {
    it("returns categories for company", async () => {
      ctx.seedCategory({ company_id: "company-1", name: "A" });
      ctx.seedCategory({ company_id: "company-1", name: "B" });
      ctx.seedCategory({ company_id: "company-2", name: "C" });

      const result = await ctx.categoryService.list("company-1");
      expect(result).toHaveLength(2);
    });
  });

  describe("getTree", () => {
    it("builds a tree from flat categories", async () => {
      const parent = ctx.seedCategory({ id: "parent-1", name: "Parent" });
      ctx.seedCategory({ id: "child-1", name: "Child", parent_id: parent.id });
      ctx.seedCategory({ id: "child-2", name: "Child 2", parent_id: parent.id });

      const tree = await ctx.categoryService.getTree("company-1");

      expect(tree).toHaveLength(1);
      expect(tree[0]?.children).toHaveLength(2);
      expect(tree[0]?.children[0]?.name).toBe("Child");
    });
  });

  describe("softDelete", () => {
    it("soft deletes a category", async () => {
      const seeded = ctx.seedCategory();

      await ctx.categoryService.softDelete(seeded.id);

      const cat = ctx.categories.find((c) => c.id === seeded.id);
      expect(cat?.deleted_at).toBeInstanceOf(Date);
      expect(cat?.is_active).toBe(false);
    });

    it("throws on already deleted", async () => {
      const seeded = ctx.seedCategory({ deleted_at: new Date() });
      await expect(ctx.categoryService.softDelete(seeded.id)).rejects.toThrow("Category not found");
    });
  });
});
