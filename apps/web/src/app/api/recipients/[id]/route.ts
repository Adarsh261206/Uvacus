import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { requireAdmin, getSessionUser , handleApiError } from "@/lib/auth";
import { encryptText, decryptText } from "@/lib/crypto";

export const dynamic = "force-dynamic";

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
    const { name, email, phone, department, programId, giftPreference } = body;

    const existing = await prisma.program_recipients.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });
    if (!existing) {
      return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    }

    const [firstName = "", lastName = ""] = String(name ?? "").trim().split(/\s+(?=\S+$)/);
    const data: Record<string, unknown> = {};
    if (name !== undefined) {
      data.first_name = firstName || String(name).trim();
      data.last_name = lastName || null;
    }
    if (email !== undefined) data.email_encrypted = encryptText(email);
    if (phone !== undefined) data.phone_encrypted = encryptText(phone);
    if (department !== undefined) data.department = department || null;
    if (programId !== undefined) data.program_id = programId || null;
    if (giftPreference !== undefined) {
      data.gift_choice = giftPreference ? { preference: giftPreference } : null;
    }

    const recipient = await prisma.program_recipients.update({ where: { id }, data });

    return NextResponse.json({
      id: recipient.id,
      name: [recipient.first_name, recipient.last_name].filter(Boolean).join(" "),
      email: decryptText(recipient.email_encrypted),
      phone: decryptText(recipient.phone_encrypted),
      department: recipient.department ?? "",
    });  } catch (error) {
    return handleApiError(error, "Failed to update recipient");
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const companyId = await resolveCompanyId();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const ids = body?.ids && Array.isArray(body.ids) ? body.ids : [id];

    await prisma.program_recipients.updateMany({
      where: { id: { in: ids }, company_id: companyId, deleted_at: null },
      data: { deleted_at: new Date() },
    });

    return NextResponse.json({ success: true });  } catch (error) {
    return handleApiError(error, "Failed to delete recipient(s)");
  }
}
