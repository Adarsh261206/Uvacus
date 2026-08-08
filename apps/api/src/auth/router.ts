import { Hono } from "hono";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { getRedis, getSessionStore } from "../lib/redis.js";

import { createAuthService } from "./auth.service.js";
import { createJwt } from "./jwt.js";
import { createMfaService } from "./mfa.service.js";
import { createPasswordService } from "./password.js";

const authService = createAuthService({
  prisma,
  redis: getRedis(),
  jwt: createJwt(),
  password: createPasswordService(),
  session: getSessionStore(),
  mfa: createMfaService(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  companyName: z.string().min(1),
});

export const authRouter = new Hono();

authRouter.post("/login", async (c) => {
  const body = await c.req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
  }

  try {
    const result = await authService.login(parsed.data.email, parsed.data.password);
    return c.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return c.json({ error: message }, 401);
  }
});

authRouter.post("/register", async (c) => {
  const body = await c.req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
  }

  try {
    const fullName = `${parsed.data.firstName} ${parsed.data.lastName}`;
    const result = await authService.register(parsed.data.email, parsed.data.password, fullName);
    return c.json(result, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    return c.json({ error: message }, 409);
  }
});

authRouter.post("/logout", async (c) => {
  const body = await c.req.json();
  const { userId } = body;

  if (!userId) {
    return c.json({ error: "userId required" }, 400);
  }

  try {
    await authService.logout(userId);
    return c.json({ success: true });
  } catch {
    return c.json({ error: "Logout failed" }, 500);
  }
});
