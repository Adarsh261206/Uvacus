import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { requireAdmin, getSessionUser , handleApiError } from "@/lib/auth";

export const dynamic = "force-dynamic";

const VALID_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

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

    const orders = await prisma.orders.findMany({
      where: { company_id: companyId, deleted_at: null },
      include: {
        program: { select: { name: true } },
        recipient: { select: { first_name: true, last_name: true } },
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { created_at: "desc" },
    });

    const mapped = orders.map((o) => ({
      id: o.id,
      orderNumber: o.order_number ?? o.id.slice(0, 8).toUpperCase(),
      status: o.status,
      programName: o.program?.name ?? "—",
      recipientName: [o.recipient?.first_name, o.recipient?.last_name].filter(Boolean).join(" ") || "—",
      items: o.items.length,
      productNames: o.items.slice(0, 2).map((i) => i.product.name),
      total: Number(o.total),
      deliveredAt: o.status === "DELIVERED" ? o.created_at.toISOString() : null,
      createdAt: o.created_at.toISOString(),
    }));

    return NextResponse.json(mapped);  } catch (error) {
    return handleApiError(error, "Failed to fetch orders");
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: "id and status are required" }, { status: 400 });
    }
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` }, { status: 400 });
    }

    const existing = await prisma.orders.findUnique({ where: { id } });
    if (!existing || existing.deleted_at) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updated = await prisma.orders.update({
      where: { id },
      data: { status },
    });

    await prisma.order_status_history.create({
      data: {
        order_id: id,
        from_status: existing.status,
        to_status: updated.status,
      },
    });

    return NextResponse.json({ id: updated.id, status: updated.status });  } catch (error) {
    return handleApiError(error, "Failed to update order");
  }
}
