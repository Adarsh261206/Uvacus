import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { requireAdmin, getSessionUser , handleApiError } from "@/lib/auth";

export const dynamic = "force-dynamic";

const VALID_STATUSES = ["DRAFT", "ACTIVE", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

async function resolveCompanyId(): Promise<string> {
  const session = await getSessionUser();
  if (!session) return "00000000-0000-0000-0000-000000000001";
  const member = await prisma.company_members.findFirst({
    where: { user_id: session.id, deleted_at: null },
    select: { company_id: true },
  });
  return member?.company_id ?? "00000000-0000-0000-0000-000000000001";
}

export async function GET() {
  try {
    await requireAdmin();
    const companyId = await resolveCompanyId();

    const programs = await prisma.programs.findMany({
      where: { company_id: companyId, deleted_at: null },
      include: {
        recipients: { where: { deleted_at: null }, select: { id: true } },
        orders: { where: { deleted_at: null }, select: { id: true } },
      },
      orderBy: { created_at: "desc" },
    });

    const mapped = programs.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description ?? "",
      status: p.status,
      budget: p.budget ? Number(p.budget) : 0,
      maxPerRecipient: p.max_per_recipient ? Number(p.max_per_recipient) : null,
      recipientCount: p.recipients.length,
      orderCount: p.orders.length,
      startDate: p.start_date?.toISOString() ?? null,
      endDate: p.end_date?.toISOString() ?? null,
      createdAt: p.created_at.toISOString(),
    }));

    return NextResponse.json(mapped);  } catch (error) {
    return handleApiError(error, "Failed to fetch programs");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const companyId = await resolveCompanyId();
    const body = await request.json();
    const { name, description, status, budget, maxPerRecipient } = body;

    if (!name?.trim()) {
      return NextResponse.json({ error: "Program name is required" }, { status: 400 });
    }

    const program = await prisma.programs.create({
      data: {
        company_id: companyId,
        name: name.trim(),
        description: description || null,
        status: VALID_STATUSES.includes(status) ? status : "DRAFT",
        budget: budget ?? null,
        max_per_recipient: maxPerRecipient ?? null,
      },
    });

    return NextResponse.json({
      id: program.id,
      name: program.name,
      status: program.status,
      recipientCount: 0,
      orderCount: 0,
      budget: program.budget ? Number(program.budget) : 0,
      createdAt: program.created_at.toISOString(),
    }, { status: 201 });  } catch (error) {
    return handleApiError(error, "Failed to create program");
  }
}
