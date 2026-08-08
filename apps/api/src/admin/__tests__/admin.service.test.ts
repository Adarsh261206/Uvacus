import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createAdminService } from "../admin.service.js";

type UserRecord = {
  id: string;
  email: string;
  role: string;
  is_active: boolean;
  last_login_at: Date | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
};

type CompanyRecord = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  domain: string | null;
  created_at: Date;
  deleted_at: Date | null;
  members: { id: string; role: string; user: { id: string; email: string; role: string } }[];
};

function setupTest() {
  const users: UserRecord[] = [];
  const companies: CompanyRecord[] = [];
  let userIdCounter = 1;
  let companyIdCounter = 1;

  const prisma = {
    users: {
      findMany: vi.fn(
        async ({
          where,
          _select,
          _orderBy,
          take,
          skip,
        }: {
          where?: Record<string, unknown>;
          _select?: Record<string, unknown>;
          _orderBy?: Record<string, string>;
          take?: number;
          skip?: number;
        }) => {
          let filtered = users.filter((u) => u.deleted_at === null);
          if (where?.is_active !== undefined) {
            filtered = filtered.filter((u) => u.is_active === where.is_active);
          }
          return filtered.slice(skip ?? 0, (skip ?? 0) + (take ?? 50));
        },
      ),
      findUnique: vi.fn(async ({ where: { id } }: { where: { id: string } }) => {
        const user = users.find((u) => u.id === id);
        if (!user || user.deleted_at) return null;
        return {
          ...user,
          company_members: [],
        };
      }),
      count: vi.fn(async ({ where }: { where?: Record<string, unknown> } = {}) => {
        let filtered = users.filter((u) => u.deleted_at === null);
        if (where?.is_active !== undefined) {
          filtered = filtered.filter((u) => u.is_active === where.is_active);
        }
        return filtered.length;
      }),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = users.findIndex((u) => u.id === id);
          if (idx === -1) throw new Error("User not found");
          const updated = { ...users[idx], ...data };
          if (data.deleted_at !== undefined) updated.deleted_at = data.deleted_at as Date;
          if (data.role !== undefined) updated.role = data.role as string;
          users[idx] = updated as UserRecord;
          return {
            id: users[idx].id,
            email: users[idx].email,
            role: users[idx].role,
            is_active: users[idx].is_active,
          };
        },
      ),
    },
    companies: {
      findMany: vi.fn(
        async ({
          where,
          _select,
          _orderBy,
          take,
          skip,
        }: {
          where?: Record<string, unknown>;
          _select?: Record<string, unknown>;
          _orderBy?: Record<string, string>;
          take?: number;
          skip?: number;
        }) => {
          let filtered = companies.filter((c) => c.deleted_at === null);
          if (where?.is_active !== undefined) {
            filtered = filtered.filter((c) => c.is_active === where.is_active);
          }
          return filtered.slice(skip ?? 0, (skip ?? 0) + (take ?? 50));
        },
      ),
      findUnique: vi.fn(
        async ({
          where: { id },
          _include,
        }: {
          where: { id: string };
          _include?: Record<string, unknown>;
        }) => {
          const company = companies.find((c) => c.id === id);
          if (!company || company.deleted_at) return null;
          return {
            ...company,
            members: company.members ?? [],
            _count: { programs: 0, orders: 0 },
          };
        },
      ),
      count: vi.fn(async ({ where }: { where?: Record<string, unknown> } = {}) => {
        let filtered = companies.filter((c) => c.deleted_at === null);
        if (where?.is_active !== undefined) {
          filtered = filtered.filter((c) => c.is_active === where.is_active);
        }
        return filtered.length;
      }),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = companies.findIndex((c) => c.id === id);
          if (idx === -1) throw new Error("Company not found");
          const updated = { ...companies[idx], ...data } as CompanyRecord;
          companies[idx] = updated;
          return { id: companies[idx].id, name: companies[idx].name, is_active: companies[idx].is_active };
        },
      ),
    },
  };

  function seedUser(props: Partial<UserRecord> = {}): UserRecord {
    const user: UserRecord = {
      id: `user-${userIdCounter++}`,
      email: `user${userIdCounter}@test.com`,
      role: "COMPANY_USER",
      is_active: true,
      last_login_at: null,
      created_at: new Date(),
      updated_at: new Date(),
      deleted_at: null,
      ...props,
    };
    users.push(user);
    return user;
  }

  function seedCompany(props: Partial<CompanyRecord> = {}): CompanyRecord {
    const company: CompanyRecord = {
      id: `company-${companyIdCounter++}`,
      name: `Company ${companyIdCounter}`,
      slug: `company-${companyIdCounter}`,
      is_active: true,
      domain: null,
      created_at: new Date(),
      deleted_at: null,
      members: [],
      ...props,
    };
    companies.push(company);
    return company;
  }

  const admin = createAdminService({
    prisma: prisma as unknown as PrismaClient,
  });

  return { admin, users, companies, seedUser, seedCompany, prisma };
}

describe("AdminService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  describe("user management", () => {
    it("lists users", async () => {
      ctx.seedUser({ email: "alice@test.com" });
      ctx.seedUser({ email: "bob@test.com" });

      const result = await ctx.admin.listUsers({});
      expect(result.total).toBe(2);
    });

    it("filters active users", async () => {
      ctx.seedUser({ email: "active@test.com", is_active: true });
      ctx.seedUser({ email: "inactive@test.com", is_active: false });

      const active = await ctx.admin.listUsers({ isActive: true });
      const au = active.users[0] as { email: string };
      expect(active.total).toBe(1);
      expect(au.email).toBe("active@test.com");
    });

    it("gets a user by id", async () => {
      const seeded = ctx.seedUser({ email: "getme@test.com" });
      const user = await ctx.admin.getUser(seeded.id);
      expect(user.email).toBe("getme@test.com");
    });

    it("throws on deleted user get", async () => {
      await expect(ctx.admin.getUser("nonexistent")).rejects.toThrow("User not found");
    });

    it("updates user role", async () => {
      const seeded = ctx.seedUser({ email: "role@test.com", role: "COMPANY_USER" });
      await ctx.admin.updateUserRole(seeded.id, "SUPER_ADMIN", "admin-1");
      const user = ctx.users.find((u) => u.id === seeded.id);
      expect(user?.role).toBe("SUPER_ADMIN");
    });

    it("toggles user active status", async () => {
      const seeded = ctx.seedUser({ email: "toggle@test.com", is_active: true });
      const result = await ctx.admin.toggleUserActive(seeded.id, "admin-1");
      expect(result.is_active).toBe(false);
    });

    it("soft deletes a user", async () => {
      const seeded = ctx.seedUser({ email: "delete@test.com" });
      await ctx.admin.deleteUser(seeded.id);
      const user = ctx.users.find((u) => u.id === seeded.id);
      expect(user?.deleted_at).toBeInstanceOf(Date);
    });
  });

  describe("company management", () => {
    it("lists companies", async () => {
      ctx.seedCompany({ name: "Alpha" });
      ctx.seedCompany({ name: "Beta" });

      const result = await ctx.admin.listCompanies({});
      expect(result.total).toBe(2);
    });

    it("gets a company by id", async () => {
      const seeded = ctx.seedCompany({ name: "GetCo" });
      const company = await ctx.admin.getCompany(seeded.id);
      expect(company.name).toBe("GetCo");
    });

    it("toggles company active status", async () => {
      const seeded = ctx.seedCompany({ is_active: true });
      const result = await ctx.admin.toggleCompanyActive(seeded.id);
      expect(result.is_active).toBe(false);
    });
  });
});
