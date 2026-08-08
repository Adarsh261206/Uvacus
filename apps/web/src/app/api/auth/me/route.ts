import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.users.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      email: true,
      role: true,
      is_active: true,
      last_login_at: true,
      created_at: true,
      company_members: {
        where: { deleted_at: null },
        select: {
          company: { select: { id: true, name: true } },
        },
        take: 1,
      },
    },
  });

  if (!user || !user.is_active) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const company = user.company_members[0]?.company ?? null;
  const displayName = (session.email ?? "").split("@")[0] ?? "User";
  const prettyName = displayName.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      displayName: prettyName,
      companyName: company?.name ?? null,
    },
  });
}
