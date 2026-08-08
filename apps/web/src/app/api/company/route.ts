import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { requireAdmin, getSessionUser , handleApiError } from "@/lib/auth";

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

export async function GET() {
  try {
    await requireAdmin();
    const companyId = await resolveCompanyId();
    const company = await prisma.companies.findUnique({ where: { id: companyId } });
    if (!company) return NextResponse.json({ error: "Company not found" }, { status: 404 });

    const settings = (company.settings as Record<string, string>) ?? {};

    return NextResponse.json({
      id: company.id,
      name: company.name,
      email: settings.email ?? "",
      phone: settings.phone ?? "",
      address: settings.address ?? "",
    });  } catch (error) {
    return handleApiError(error, "Failed to fetch company");
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { name, email, phone, address } = body;

    if (!name?.trim()) return NextResponse.json({ error: "Company name is required" }, { status: 400 });

    const companyId = await resolveCompanyId();
    const existing = await prisma.companies.findUnique({ where: { id: companyId } });
    if (!existing) return NextResponse.json({ error: "Company not found" }, { status: 404 });

    const settings = (existing.settings as Record<string, string>) ?? {};
    const updatedSettings = { ...settings, email: email ?? "", phone: phone ?? "", address: address ?? "" };

    await prisma.companies.update({
      where: { id: companyId },
      data: { name: name.trim(), settings: updatedSettings },
    });

    return NextResponse.json({ success: true });  } catch (error) {
    return handleApiError(error, "Failed to update company");
  }
}
