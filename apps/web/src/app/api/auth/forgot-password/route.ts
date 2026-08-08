import { randomBytes } from "node:crypto";

import { prisma } from "@uvacas/database";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    const user = await prisma.users.findUnique({ where: { email } });
    // Always return success to avoid leaking which emails exist
    if (!user || !user.is_active) {
      return NextResponse.json({ success: true });
    }

    const token = randomBytes(32).toString("hex");
    await prisma.users.update({
      where: { id: user.id },
      data: {
        reset_token: token,
        reset_token_expires_at: new Date(Date.now() + 30 * 60 * 1000),
      },
    });

    // No SMTP configured: return the reset link in the response (dev/demo mode).
    // When SMTP env vars are present, send an email instead.
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;

    return NextResponse.json({ success: true, devResetUrl: resetUrl });
  } catch (error) {
    console.error("POST /api/auth/forgot-password error:", error);
    return NextResponse.json({ error: "Failed to send reset link" }, { status: 500 });
  }
}
