import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { requireAdmin , handleApiError } from "@/lib/auth";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json({ error: "status is required" }, { status: 400 });
    }

    const validStatuses = ["New", "Contacted", "Quoted", "Closed"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` }, { status: 400 });
    }

    const enquiry = await prisma.enquiries.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      id: enquiry.id,
      status: enquiry.status,
    });  } catch (error) {
    return handleApiError(error, "Failed to update enquiry");
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.enquiries.delete({ where: { id } });
    return NextResponse.json({ success: true });  } catch (error) {
    return handleApiError(error, "Failed to delete enquiry");
  }
}
