import type { PrismaClient } from "@uvacas/database";

export interface TicketServiceDeps {
  prisma: PrismaClient;
}

export interface CreateTicketInput {
  subject: string;
  description: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  companyId?: string;
  createdById: string;
}

export interface UpdateTicketInput {
  subject?: string;
  description?: string;
  status?: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  assignedToId?: string | null;
}

export function createTicketService(deps: TicketServiceDeps) {
  async function create(input: CreateTicketInput) {
    return deps.prisma.support_tickets.create({
      data: {
        subject: input.subject,
        description: input.description,
        priority: input.priority ?? "MEDIUM",
        company_id: input.companyId,
        created_by_id: input.createdById,
      },
      include: {
        created_by: { select: { id: true, email: true } },
      },
    });
  }

  async function getById(ticketId: string) {
    const ticket = await deps.prisma.support_tickets.findUnique({
      where: { id: ticketId },
      include: {
        created_by: { select: { id: true, email: true } },
        assigned_to: { select: { id: true, email: true } },
        comments: {
          include: {
            user: { select: { id: true, email: true } },
          },
          orderBy: { created_at: "asc" },
        },
      },
    });
    if (!ticket || ticket.deleted_at) throw new Error("Ticket not found");
    return ticket;
  }

  async function list(params: {
    limit?: number;
    offset?: number;
    status?: string;
    priority?: string;
    companyId?: string;
    assignedToId?: string;
  }) {
    const where: Record<string, unknown> = { deleted_at: null };
    if (params.status) where.status = params.status;
    if (params.priority) where.priority = params.priority;
    if (params.companyId) where.company_id = params.companyId;
    if (params.assignedToId) where.assigned_to_id = params.assignedToId;

    const [tickets, total] = await Promise.all([
      deps.prisma.support_tickets.findMany({
        where,
        include: {
          created_by: { select: { id: true, email: true } },
          assigned_to: { select: { id: true, email: true } },
          company: { select: { id: true, name: true } },
        },
        orderBy: { updated_at: "desc" },
        take: params.limit ?? 50,
        skip: params.offset ?? 0,
      }),
      deps.prisma.support_tickets.count({ where }),
    ]);

    return { tickets, total };
  }

  async function update(ticketId: string, input: UpdateTicketInput) {
    const ticket = await deps.prisma.support_tickets.findUnique({ where: { id: ticketId } });
    if (!ticket || ticket.deleted_at) throw new Error("Ticket not found");

    const data: Record<string, unknown> = {};
    if (input.subject !== undefined) data.subject = input.subject;
    if (input.description !== undefined) data.description = input.description;
    if (input.status !== undefined) {
      data.status = input.status;
      if (input.status === "CLOSED" || input.status === "RESOLVED") {
        data.closed_at = new Date();
      }
    }
    if (input.priority !== undefined) data.priority = input.priority;
    if (input.assignedToId !== undefined) data.assigned_to_id = input.assignedToId;

    return deps.prisma.support_tickets.update({
      where: { id: ticketId },
      data,
      include: {
        created_by: { select: { id: true, email: true } },
        assigned_to: { select: { id: true, email: true } },
      },
    });
  }

  async function addComment(params: {
    ticketId: string;
    userId: string;
    comment: string;
    isInternal?: boolean;
  }) {
    const ticket = await deps.prisma.support_tickets.findUnique({
      where: { id: params.ticketId },
    });
    if (!ticket || ticket.deleted_at) throw new Error("Ticket not found");

    return deps.prisma.ticket_comments.create({
      data: {
        ticket_id: params.ticketId,
        user_id: params.userId,
        comment: params.comment,
        is_internal: params.isInternal ?? false,
      },
      include: {
        user: { select: { id: true, email: true } },
      },
    });
  }

  return { create, getById, list, update, addComment };
}

export type TicketService = ReturnType<typeof createTicketService>;
