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

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const companyId = await resolveCompanyId();
    const { id } = await params;
    const body = await request.json();
    const { name, description, status, budget, maxPerRecipient, startDate, endDate } = body;

    const existing = await prisma.programs.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Program not found" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) {
      if (!VALID_STATUSES.includes(status)) {
        return NextResponse.json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` }, { status: 400 });
      }
      updateData.status = status;
    }
    if (budget !== undefined) updateData.budget = budget || null;
    if (maxPerRecipient !== undefined) updateData.max_per_recipient = maxPerRecipient || null;
    if (startDate !== undefined) updateData.start_date = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) updateData.end_date = endDate ? new Date(endDate) : null;

    const program = await prisma.programs.update({ where: { id }, data: updateData });

    return NextResponse.json({
      id: program.id,
      name: program.name,
      status: program.status,
      budget: program.budget ? Number(program.budget) : 0,
    });  } catch (error) {
    return handleApiError(error, "Failed to update program");
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const companyId = await resolveCompanyId();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const ids = body?.ids && Array.isArray(body.ids) ? body.ids : [id];

    await prisma.programs.updateMany({
      where: { id: { in: ids }, company_id: companyId, deleted_at: null },
      data: { deleted_at: new Date() },
    });

    return NextResponse.json({ success: true });  } catch (error) {
    return handleApiError(error, "Failed to delete program(s)");
  }
}
