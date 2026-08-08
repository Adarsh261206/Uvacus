import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const company = await prisma.company_members.findFirst({
      where: { user_id: session.id, deleted_at: null },
      select: { company_id: true },
    });
    if (!company) {
      return NextResponse.json([]);
    }

    const members = await prisma.company_members.findMany({
      where: { company_id: company.company_id, deleted_at: null },
      include: { user: { select: { id: true, email: true, role: true, is_active: true } } },
      orderBy: { created_at: "asc" },
    });

    const mapped = members.map((m) => ({
      id: m.user.id,
      name: ((m.user?.email ?? "").split("@")[0] ?? "").replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      email: m.user.email,
      role: m.user.role,
    }));

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
