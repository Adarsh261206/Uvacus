import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const categories = await prisma.categories.findMany({
      where: { deleted_at: null },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(
      categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
    );
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}
