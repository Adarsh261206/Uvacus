import type { PrismaClient } from "@uvacas/database";

export interface AdminServiceDeps {
  prisma: PrismaClient;
}

export function createAdminService(deps: AdminServiceDeps) {
  async function listUsers(params: { limit?: number; offset?: number; search?: string; isActive?: boolean }) {
    const where: Record<string, unknown> = { deleted_at: null };
    if (params.isActive !== undefined) where.is_active = params.isActive;
    if (params.search) {
      where.OR = [{ email: { contains: params.search, mode: "insensitive" } }];
    }

    const [users, total] = await Promise.all([
      deps.prisma.users.findMany({
        where,
        select: {
          id: true,
          email: true,
          role: true,
          is_active: true,
          last_login_at: true,
          created_at: true,
        },
        orderBy: { created_at: "desc" },
        take: params.limit ?? 50,
        skip: params.offset ?? 0,
      }),
      deps.prisma.users.count({ where }),
    ]);

    return { users, total };
  }

  async function getUser(id: string) {
    const user = await deps.prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        email_verified_at: true,
        role: true,
        is_active: true,
        two_factor_enabled: true,
        deleted_at: true,
        last_login_at: true,
        created_at: true,
        updated_at: true,
        company_members: {
          select: {
            id: true,
            role: true,
            company: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!user || user.deleted_at) throw new Error("User not found");
    return user;
  }

  async function updateUserRole(userId: string, role: string, _adminUserId: string) {
    const user = await deps.prisma.users.findUnique({ where: { id: userId } });
    if (!user || user.deleted_at) throw new Error("User not found");

    return deps.prisma.users.update({
      where: { id: userId },
      data: { role: role as never },
      select: { id: true, email: true, role: true, is_active: true },
    });
  }

  async function toggleUserActive(userId: string, _adminUserId: string) {
    const user = await deps.prisma.users.findUnique({ where: { id: userId } });
    if (!user || user.deleted_at) throw new Error("User not found");

    return deps.prisma.users.update({
      where: { id: userId },
      data: { is_active: !user.is_active },
      select: { id: true, email: true, role: true, is_active: true },
    });
  }

  async function deleteUser(userId: string) {
    const user = await deps.prisma.users.findUnique({ where: { id: userId } });
    if (!user || user.deleted_at) throw new Error("User not found");

    await deps.prisma.users.update({
      where: { id: userId },
      data: { deleted_at: new Date(), is_active: false },
    });
  }

  async function listCompanies(params: {
    limit?: number;
    offset?: number;
    search?: string;
    isActive?: boolean;
  }) {
    const where: Record<string, unknown> = { deleted_at: null };
    if (params.isActive !== undefined) where.is_active = params.isActive;
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: "insensitive" } },
        { slug: { contains: params.search, mode: "insensitive" } },
      ];
    }

    const [companies, total] = await Promise.all([
      deps.prisma.companies.findMany({
        where,
        select: {
          id: true,
          name: true,
          slug: true,
          is_active: true,
          domain: true,
          created_at: true,
          _count: { select: { members: true } },
        },
        orderBy: { created_at: "desc" },
        take: params.limit ?? 50,
        skip: params.offset ?? 0,
      }),
      deps.prisma.companies.count({ where }),
    ]);

    return { companies, total };
  }

  async function getCompany(id: string) {
    const company = await deps.prisma.companies.findUnique({
      where: { id },
      include: {
        members: {
          select: {
            id: true,
            role: true,
            user: { select: { id: true, email: true, role: true } },
          },
        },
        _count: { select: { programs: true, orders: true } },
      },
    });
    if (!company || company.deleted_at) throw new Error("Company not found");
    return company;
  }

  async function toggleCompanyActive(companyId: string) {
    const company = await deps.prisma.companies.findUnique({ where: { id: companyId } });
    if (!company || company.deleted_at) throw new Error("Company not found");

    return deps.prisma.companies.update({
      where: { id: companyId },
      data: { is_active: !company.is_active },
      select: { id: true, name: true, is_active: true },
    });
  }

  return {
    listUsers,
    getUser,
    updateUserRole,
    toggleUserActive,
    deleteUser,
    listCompanies,
    getCompany,
    toggleCompanyActive,
  };
}

export type AdminService = ReturnType<typeof createAdminService>;
