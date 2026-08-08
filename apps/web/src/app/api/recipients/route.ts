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

function mapRecipient(r: {
  id: string;
  first_name: string | null;
  last_name: string | null;
  department: string | null;
  email_encrypted: Uint8Array | null;
  phone_encrypted: Uint8Array | null;
  program_id: string | null;
  status: string;
  gift_choice: unknown;
}) {
  return {
    id: r.id,
    name: [r.first_name, r.last_name].filter(Boolean).join(" ") || "—",
    email: decryptText(r.email_encrypted),
    phone: decryptText(r.phone_encrypted),
    department: r.department ?? "",
    programId: r.program_id,
    status: r.status,
    giftPreference: (r.gift_choice as { preference?: string } | null)?.preference ?? "",
  };
}

export async function GET() {
  try {
    await requireAdmin();
    const companyId = await resolveCompanyId();

    const recipients = await prisma.program_recipients.findMany({
      where: { company_id: companyId, deleted_at: null },
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json(recipients.map(mapRecipient));  } catch (error) {
    return handleApiError(error, "Failed to fetch recipients");
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const companyId = await resolveCompanyId();
    const body = await request.json();
    const { name, email, phone, department, programId, giftPreference } = body;

    if (!name?.trim() || !email?.trim()) {
      return NextResponse.json({ error: "name and email are required" }, { status: 400 });
    }

    const [firstName = "", lastName = ""] = String(name).trim().split(/\s+(?=\S+$)/);
    const recipient = await prisma.program_recipients.create({
      data: {
        company_id: companyId,
        program_id: programId || null,
        first_name: firstName || String(name).trim(),
        last_name: lastName || null,
        department: department || null,
        email_encrypted: encryptText(email),
        phone_encrypted: encryptText(phone),
        gift_choice: giftPreference ? { preference: giftPreference } : undefined,
        status: "PENDING",
      },
    });

    return NextResponse.json(mapRecipient(recipient), { status: 201 });  } catch (error) {
    return handleApiError(error, "Failed to create recipient");
  }
}
