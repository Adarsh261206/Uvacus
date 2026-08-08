import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createTicketService } from "../ticket.service.js";

type TicketRecord = {
  id: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  company_id: string | null;
  assigned_to_id: string | null;
  created_by_id: string;
  closed_at: Date | null;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
};

type CommentRecord = {
  id: string;
  ticket_id: string;
  user_id: string;
  comment: string;
  is_internal: boolean;
  created_at: Date;
};

function setupTest() {
  const tickets: TicketRecord[] = [];
  const comments: CommentRecord[] = [];
  let ticketIdCounter = 1;
  let commentIdCounter = 1;

  const prisma = {
    support_tickets: {
      create: vi.fn(
        async ({ data, _include }: { data: Record<string, unknown>; _include?: Record<string, unknown> }) => {
          const ticket: TicketRecord = {
            id: `ticket-${ticketIdCounter++}`,
            subject: data.subject as string,
            description: data.description as string,
            status: "OPEN",
            priority: (data.priority as string) ?? "MEDIUM",
            company_id: (data.company_id as string) ?? null,
            assigned_to_id: null,
            created_by_id: data.created_by_id as string,
            closed_at: null,
            created_at: new Date(),
            updated_at: new Date(),
            deleted_at: null,
          };
          tickets.push(ticket);
          return {
            ...ticket,
            created_by: { id: ticket.created_by_id, email: "creator@test.com" },
          };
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
          const ticket = tickets.find((t) => t.id === id);
          if (!ticket || ticket.deleted_at) return null;
          return {
            ...ticket,
            created_by: { id: ticket.created_by_id, email: "creator@test.com" },
            assigned_to: ticket.assigned_to_id
              ? { id: ticket.assigned_to_id, email: "assignee@test.com" }
              : null,
            comments: comments
              .filter((c) => c.ticket_id === id)
              .map((c) => ({
                ...c,
                user: { id: c.user_id, email: "commenter@test.com" },
              })),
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
        }) => {
          let filtered = tickets.filter((t) => t.deleted_at === null);
          if (where?.status) filtered = filtered.filter((t) => t.status === where.status);
          if (where?.priority) filtered = filtered.filter((t) => t.priority === where.priority);
          if (where?.company_id) filtered = filtered.filter((t) => t.company_id === where.company_id);
          if (where?.assigned_to_id)
            filtered = filtered.filter((t) => t.assigned_to_id === where.assigned_to_id);
          return filtered.slice(skip ?? 0, (skip ?? 0) + (take ?? 50));
        },
      ),
      count: vi.fn(async ({ where }: { where?: Record<string, unknown> } = {}) => {
        let filtered = tickets.filter((t) => t.deleted_at === null);
        if (where?.status) filtered = filtered.filter((t) => t.status === where.status);
        if (where?.priority) filtered = filtered.filter((t) => t.priority === where.priority);
        return filtered.length;
      }),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = tickets.findIndex((t) => t.id === id);
          if (idx === -1) throw new Error("Ticket not found");
          const updated = { ...tickets[idx], ...data } as TicketRecord;
          tickets[idx] = updated;
          return {
            ...tickets[idx],
            created_by: { id: tickets[idx].created_by_id, email: "creator@test.com" },
            assigned_to: tickets[idx].assigned_to_id
              ? { id: tickets[idx].assigned_to_id, email: "assignee@test.com" }
              : null,
          };
        },
      ),
    },
    ticket_comments: {
      create: vi.fn(
        async ({ data, _include }: { data: Record<string, unknown>; _include?: Record<string, unknown> }) => {
          const comment: CommentRecord = {
            id: `comment-${commentIdCounter++}`,
            ticket_id: data.ticket_id as string,
            user_id: data.user_id as string,
            comment: data.comment as string,
            is_internal: (data.is_internal as boolean) ?? false,
            created_at: new Date(),
          };
          comments.push(comment);
          return {
            ...comment,
            user: { id: comment.user_id, email: "commenter@test.com" },
          };
        },
      ),
    },
  };

  const ticket = createTicketService({
    prisma: prisma as unknown as PrismaClient,
  });

  return { ticket, tickets, comments, prisma };
}

describe("TicketService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  it("creates a support ticket", async () => {
    const result = await ctx.ticket.create({
      subject: "Test issue",
      description: "Something broke",
      priority: "HIGH",
      createdById: "user-1",
    });

    expect(result.subject).toBe("Test issue");
    expect(result.priority).toBe("HIGH");
    expect(result.status).toBe("OPEN");
  });

  it("gets a ticket by id", async () => {
    const created = await ctx.ticket.create({
      subject: "Get me",
      description: "Please",
      createdById: "user-1",
    });

    const found = await ctx.ticket.getById(created.id);
    expect(found.subject).toBe("Get me");
  });

  it("lists tickets with status filter", async () => {
    await ctx.ticket.create({ subject: "Open 1", description: "", createdById: "u1" });
    await ctx.ticket.create({ subject: "Open 2", description: "", createdById: "u1" });
    await ctx.ticket.update("ticket-1", { status: "CLOSED" });

    const openTickets = await ctx.ticket.list({ status: "OPEN" });
    expect(openTickets.total).toBe(1);
  });

  it("updates a ticket status and priority", async () => {
    const created = await ctx.ticket.create({
      subject: "Update me",
      description: "Fix",
      createdById: "user-1",
    });

    await ctx.ticket.update(created.id, {
      status: "IN_PROGRESS",
      priority: "URGENT",
      assignedToId: "agent-1",
    });

    const found = ctx.tickets.find((t) => t.id === created.id);
    expect(found?.status).toBe("IN_PROGRESS");
    expect(found?.priority).toBe("URGENT");
    expect(found?.assigned_to_id).toBe("agent-1");
  });

  it("adds a comment to a ticket", async () => {
    const created = await ctx.ticket.create({
      subject: "Comment me",
      description: "",
      createdById: "u1",
    });

    const comment = await ctx.ticket.addComment({
      ticketId: created.id,
      userId: "u2",
      comment: "Looking into this",
      isInternal: true,
    });

    expect(comment.comment).toBe("Looking into this");
    expect(comment.is_internal).toBe(true);
  });

  it("sets closed_at when resolved", async () => {
    const created = await ctx.ticket.create({
      subject: "Resolve me",
      description: "",
      createdById: "u1",
    });

    await ctx.ticket.update(created.id, { status: "RESOLVED" });
    const found = ctx.tickets.find((t) => t.id === created.id);
    expect(found?.closed_at).toBeInstanceOf(Date);
  });
});
