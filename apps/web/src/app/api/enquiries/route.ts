import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

import { requireAdmin , handleApiError } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const enquiries = await prisma.enquiries.findMany({
      include: { product: { select: { name: true } } },
      orderBy: { created_at: "desc" },
    });
    const mapped = enquiries.map((e) => ({
      id: e.id,
      productId: e.product_id,
      productName: e.product?.name ?? "General Enquiry",
      name: e.name,
      email: e.email,
      phone: e.phone ?? "",
      company: e.company ?? "",
      quantity: e.quantity,
      message: e.message ?? "",
      status: e.status,
      createdAt: e.created_at.toISOString(),
    }));
    return NextResponse.json(mapped);  } catch (error) {
    return handleApiError(error, "Failed to fetch enquiries");
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, name, email, phone, company, quantity, message } = body;

    if (!name || !email) {
      return NextResponse.json({ error: "name and email are required" }, { status: 400 });
    }

    const enquiry = await prisma.enquiries.create({
      data: {
        product_id: productId || null,
        name,
        email,
        phone: phone || null,
        company: company || null,
        quantity: quantity ?? 1,
        message: message || null,
      },
    });

    return NextResponse.json({
      id: enquiry.id,
      productId: enquiry.product_id,
      name: enquiry.name,
      email: enquiry.email,
      phone: enquiry.phone ?? "",
      company: enquiry.company ?? "",
      quantity: enquiry.quantity,
      message: enquiry.message ?? "",
      status: enquiry.status,
      createdAt: enquiry.created_at.toISOString(),
    }, { status: 201 });  } catch (error) {
    return handleApiError(error, "Failed to create enquiry");
  }
}
