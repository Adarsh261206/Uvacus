import type { PrismaClient } from "@uvacas/database";

export interface CategoryServiceDeps {
  prisma: PrismaClient;
}

export interface CreateCategoryInput {
  companyId: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  imageId?: string;
  sortOrder?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  description?: string;
  parentId?: string | null;
  imageId?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface CategoryTreeNode {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  parentId: string | null;
  children: CategoryTreeNode[];
  productCount: number;
}

export function createCategoryService(deps: CategoryServiceDeps) {
  async function create(input: CreateCategoryInput) {
    return deps.prisma.categories.create({
      data: {
        company_id: input.companyId,
        name: input.name,
        slug: input.slug,
        description: input.description,
        parent_id: input.parentId,
        image_id: input.imageId,
        sort_order: input.sortOrder ?? 0,
      },
    });
  }

  async function getById(categoryId: string) {
    const category = await deps.prisma.categories.findUnique({
      where: { id: categoryId },
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        children: { where: { deleted_at: null }, orderBy: { sort_order: "asc" } },
        _count: { select: { products: true } },
      },
    });
    if (!category || category.deleted_at) throw new Error("Category not found");
    return category;
  }

  async function update(categoryId: string, input: UpdateCategoryInput) {
    const category = await deps.prisma.categories.findUnique({ where: { id: categoryId } });
    if (!category || category.deleted_at) throw new Error("Category not found");

    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.slug !== undefined) data.slug = input.slug;
    if (input.description !== undefined) data.description = input.description;
    if (input.parentId !== undefined) data.parent_id = input.parentId;
    if (input.imageId !== undefined) data.image_id = input.imageId;
    if (input.sortOrder !== undefined) data.sort_order = input.sortOrder;
    if (input.isActive !== undefined) data.is_active = input.isActive;

    return deps.prisma.categories.update({
      where: { id: categoryId },
      data,
    });
  }

  async function list(companyId: string, includeInactive = false) {
    const where: Record<string, unknown> = {
      company_id: companyId,
      deleted_at: null,
    };
    if (!includeInactive) where.is_active = true;

    const categories = await deps.prisma.categories.findMany({
      where,
      include: {
        _count: { select: { products: true, children: true } },
      },
      orderBy: { sort_order: "asc" },
    });

    return categories;
  }

  async function getTree(companyId: string): Promise<CategoryTreeNode[]> {
    const all = await deps.prisma.categories.findMany({
      where: { company_id: companyId, deleted_at: null },
      include: { _count: { select: { products: true } } },
      orderBy: { sort_order: "asc" },
    });

    const map = new Map<string, CategoryTreeNode>();
    const roots: CategoryTreeNode[] = [];

    for (const cat of all) {
      map.set(cat.id, {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        sortOrder: cat.sort_order,
        isActive: cat.is_active,
        parentId: cat.parent_id,
        children: [],
        productCount: cat._count.products,
      });
    }

    for (const cat of all) {
      const node = map.get(cat.id);
      if (!node) continue;
      if (cat.parent_id) {
        const parent = map.get(cat.parent_id);
        if (parent) {
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      } else {
        roots.push(node);
      }
    }

    return roots;
  }

  async function softDelete(categoryId: string) {
    const category = await deps.prisma.categories.findUnique({ where: { id: categoryId } });
    if (!category || category.deleted_at) throw new Error("Category not found");
    await deps.prisma.categories.update({
      where: { id: categoryId },
      data: { deleted_at: new Date(), is_active: false },
    });
  }

  return { create, getById, update, list, getTree, softDelete };
}

export type CategoryService = ReturnType<typeof createCategoryService>;
