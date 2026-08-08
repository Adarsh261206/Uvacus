import type { PrismaClient } from "@uvacas/database";

export interface AuditServiceDeps {
  prisma: PrismaClient;
}

export interface AuditLogEntry {
  id: string;
  entity: string;
  entityId: string | null;
  action: string;
  userId: string | null;
  changes: unknown;
  ipAddress: string | null;
  userAgent: string | null;
  category: string | null;
  createdAt: Date;
}

export interface AuditQuery {
  entity?: string;
  entityId?: string;
  action?: string;
  userId?: string;
  category?: string;
  from?: Date;
  to?: Date;
  limit?: number;
  offset?: number;
}

export function createAuditService(deps: AuditServiceDeps) {
  async function log(params: {
    entity: string;
    entityId?: string;
    action: "CREATE" | "UPDATE" | "DELETE" | "RESTORE";
    userId?: string;
    changes?: unknown;
    ipAddress?: string;
    userAgent?: string;
    category?: string;
  }): Promise<void> {
    await deps.prisma.audit_logs.create({
      data: {
        entity: params.entity,
        entity_id: params.entityId,
        action: params.action,
        user_id: params.userId,
        changes: params.changes ?? undefined,
        ip_address: params.ipAddress,
        user_agent: params.userAgent,
        category: params.category,
      },
    });
  }

  async function query(query: AuditQuery): Promise<{ entries: AuditLogEntry[]; total: number }> {
    const where: Record<string, unknown> = {};
    if (query.entity) where.entity = query.entity;
    if (query.entityId) where.entity_id = query.entityId;
    if (query.action) where.action = query.action;
    if (query.userId) where.user_id = query.userId;
    if (query.category) where.category = query.category;
    if (query.from || query.to) {
      where.created_at = {};
      if (query.from) (where.created_at as Record<string, unknown>).gte = query.from;
      if (query.to) (where.created_at as Record<string, unknown>).lte = query.to;
    }

    const [entries, total] = await Promise.all([
      deps.prisma.audit_logs.findMany({
        where,
        orderBy: { created_at: "desc" },
        take: query.limit ?? 50,
        skip: query.offset ?? 0,
      }),
      deps.prisma.audit_logs.count({ where }),
    ]);

    return {
      entries: entries.map((e) => ({
        id: e.id,
        entity: e.entity,
        entityId: e.entity_id,
        action: e.action,
        userId: e.user_id,
        changes: e.changes,
        ipAddress: e.ip_address,
        userAgent: e.user_agent,
        category: e.category,
        createdAt: e.created_at,
      })),
      total,
    };
  }

  return { log, query };
}

export type AuditService = ReturnType<typeof createAuditService>;
