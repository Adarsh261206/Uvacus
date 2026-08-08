import { prisma } from "@uvacas/database";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose/jwt/sign";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getJwtSecret } from "@/lib/auth";

const DEFAULT_COMPANY_ID = "00000000-0000-0000-0000-000000000001";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    if (!name?.trim() || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const existing = await prisma.users.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.users.create({
      data: {
        email,
        password_hash: passwordHash,
        role: "COMPANY_ADMIN",
        is_active: true,
      },
    });

    await prisma.company_members.create({
      data: {
        user_id: user.id,
        company_id: DEFAULT_COMPANY_ID,
        role: "COMPANY_ADMIN",
        is_default: true,
      },
    });

    const accessToken = await new SignJWT({
      sub: user.id,
      email: user.email,
      role: user.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("24h")
      .sign(getJwtSecret());

    const cookieStore = await cookies();
    cookieStore.set("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return NextResponse.json(
      {
        user: { id: user.id, email: user.email, role: user.role },
        accessToken,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
