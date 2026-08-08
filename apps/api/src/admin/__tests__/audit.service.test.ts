import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import type { AuditLogEntry } from "../audit.service.js";
import { createAuditService } from "../audit.service.js";

type AuditRecord = {
  id: string;
  entity: string;
  entity_id: string | null;
  action: string;
  user_id: string | null;
  changes: unknown;
  ip_address: string | null;
  user_agent: string | null;
  category: string | null;
  created_at: Date;
};

function setupTest() {
  const records: AuditRecord[] = [];
  let nextId = 1;

  const prisma = {
    audit_logs: {
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const record: AuditRecord = {
          id: `audit-${nextId++}`,
          entity: data.entity as string,
          entity_id: (data.entity_id as string) ?? null,
          action: data.action as string,
          user_id: (data.user_id as string) ?? null,
          changes: data.changes ?? null,
          ip_address: (data.ip_address as string) ?? null,
          user_agent: (data.user_agent as string) ?? null,
          category: (data.category as string) ?? null,
          created_at: new Date(),
        };
        records.push(record);
        return record;
      }),
      findMany: vi.fn(
        async ({
          where,
          orderBy,
          take,
          skip,
        }: {
          where?: Record<string, unknown>;
          orderBy?: Record<string, string>;
          take?: number;
          skip?: number;
        }) => {
          let filtered = [...records];
          if (where) {
            filtered = filtered.filter((r) =>
              Object.entries(where).every(([key, value]) => {
                if (key === "created_at") {
                  const range = value as { gte?: Date; lte?: Date };
                  if (range.gte && r.created_at < range.gte) return false;
                  if (range.lte && r.created_at > range.lte) return false;
                  return true;
                }
                return (r as Record<string, unknown>)[key] === value;
              }),
            );
          }
          const sorted = filtered.sort((a, b) => {
            const dir = orderBy?.created_at === "asc" ? 1 : -1;
            return a.created_at < b.created_at ? dir : -dir;
          });
          return sorted.slice(skip ?? 0, (skip ?? 0) + (take ?? 50));
        },
      ),
      count: vi.fn(async ({ where }: { where?: Record<string, unknown> } = {}) => {
        if (!where) return records.length;
        return records.filter((r) =>
          Object.entries(where).every(([key, value]) => {
            if (key === "created_at") {
              const range = value as { gte?: Date; lte?: Date };
              if (range.gte && r.created_at < range.gte) return false;
              if (range.lte && r.created_at > range.lte) return false;
              return true;
            }
            return (r as Record<string, unknown>)[key] === value;
          }),
        ).length;
      }),
    },
  };

  const audit = createAuditService({
    prisma: prisma as unknown as PrismaClient,
  });

  return { audit, records, prisma };
}

describe("AuditService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  it("logs an audit entry", async () => {
    await ctx.audit.log({
      entity: "user",
      entityId: "user-1",
      action: "CREATE",
      userId: "admin-1",
      category: "user_management",
    });

    const result = await ctx.audit.query({});
    expect(result.total).toBe(1);
    const first = result.entries[0] as AuditLogEntry;
    expect(first.entity).toBe("user");
    expect(first.action).toBe("CREATE");
  });

  it("logs with changes and ip", async () => {
    await ctx.audit.log({
      entity: "company",
      entityId: "company-1",
      action: "UPDATE",
      userId: "admin-1",
      changes: { name: { old: "Old Co", new: "New Co" } },
      ipAddress: "192.168.1.1",
    });

    const result = await ctx.audit.query({ entity: "company" });
    const entry = result.entries[0] as AuditLogEntry;
    expect(entry.changes).toEqual({ name: { old: "Old Co", new: "New Co" } });
    expect(entry.ipAddress).toBe("192.168.1.1");
  });

  it("filters by entity and action", async () => {
    await ctx.audit.log({ entity: "user", entityId: "1", action: "CREATE" });
    await ctx.audit.log({ entity: "user", entityId: "2", action: "UPDATE" });
    await ctx.audit.log({ entity: "product", entityId: "3", action: "CREATE" });

    const result = await ctx.audit.query({ entity: "user", action: "CREATE" });
    const entry = result.entries[0] as AuditLogEntry;
    expect(entry.entityId).toBe("1");
  });

  it("paginates results", async () => {
    for (let i = 0; i < 5; i++) {
      await ctx.audit.log({ entity: "test", action: "CREATE" });
    }

    const page1 = await ctx.audit.query({ limit: 2, offset: 0 });
    const page2 = await ctx.audit.query({ limit: 2, offset: 2 });

    expect(page1.entries).toHaveLength(2);
    expect(page2.entries).toHaveLength(2);
    const p1e = page1.entries[0] as AuditLogEntry;
    const p2e = page2.entries[0] as AuditLogEntry;
    expect(p1e.id).not.toBe(p2e.id);
  });
});
