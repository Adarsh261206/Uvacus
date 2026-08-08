import type { PrismaClient } from "@uvacas/database";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { createAuthService } from "../auth.service.js";
import { createJwt } from "../jwt.js";
import { createMfaService } from "../mfa.service.js";
import { createPasswordService } from "../password.js";

function createMockSessionStore() {
  const tokens = new Map<string, Set<string>>();
  const failedLogins = new Map<string, number>();
  const lockouts = new Map<string, boolean>();

  return {
    storeRefreshToken: vi.fn(async (userId: string, token: string) => {
      const set = tokens.get(userId) ?? new Set();
      set.add(token);
      tokens.set(userId, set);
    }),
    validateRefreshToken: vi.fn(async (userId: string, token: string) => {
      return tokens.get(userId)?.has(token) ?? false;
    }),
    revokeRefreshToken: vi.fn(async (userId: string, token: string) => {
      tokens.get(userId)?.delete(token);
    }),
    revokeAllRefreshTokens: vi.fn(async (userId: string) => {
      tokens.delete(userId);
    }),
    countRefreshTokens: vi.fn(async () => 0),
    incrementFailedLogin: vi.fn(async (email: string) => {
      const current = failedLogins.get(email) ?? 0;
      failedLogins.set(email, current + 1);
      return current + 1;
    }),
    getFailedLoginAttempts: vi.fn(async (email: string) => {
      return failedLogins.get(email) ?? 0;
    }),
    resetFailedLogin: vi.fn(async (email: string) => {
      failedLogins.delete(email);
    }),
    lockAccount: vi.fn(async (email: string) => {
      lockouts.set(email, true);
      failedLogins.delete(email);
    }),
    isAccountLocked: vi.fn(async (email: string) => {
      return lockouts.get(email) ?? false;
    }),
    getLockoutTtl: vi.fn(async () => 900),
    unlockAccount: vi.fn(async (email: string) => {
      lockouts.delete(email);
    }),
  };
}

type UserRecord = {
  id: string;
  email: string;
  password_hash: string;
  role: string;
  two_factor_enabled: boolean;
  mfa_secret: string | null;
};

function setupTest() {
  process.env.AUTH_SECRET = "test-secret-key-min-32-chars-long-for-hs256!";

  const jwt = createJwt();
  const password = createPasswordService();
  const mfa = createMfaService();
  const session = createMockSessionStore();

  const users: UserRecord[] = [];

  const prisma = {
    users: {
      findUnique: vi.fn(async ({ where }: { where: { email?: string; id?: string } }) => {
        const user = users.find((u) => u.email === where.email || u.id === where.id);
        return user ?? null;
      }),
      create: vi.fn(async ({ data }: { data: { email: string; password_hash: string } }) => {
        const user: UserRecord = {
          id: `user-${users.length + 1}`,
          email: data.email,
          password_hash: data.password_hash,
          role: "COMPANY_USER",
          two_factor_enabled: false,
          mfa_secret: null,
        };
        users.push(user);
        return user;
      }),
      update: vi.fn(
        async ({ where: { id }, data }: { where: { id: string }; data: Record<string, unknown> }) => {
          const idx = users.findIndex((u) => u.id === id);
          if (idx === -1) throw new Error("User not found");
          users[idx] = { ...users[idx], ...data } as UserRecord;
          return users[idx];
        },
      ),
    },
  };

  const auth = createAuthService({
    prisma: prisma as unknown as PrismaClient,
    redis: {} as never,
    jwt,
    password,
    session,
    mfa,
  });

  return { auth, prisma, session, users };
}

describe("AuthService", () => {
  let ctx: ReturnType<typeof setupTest>;

  beforeEach(() => {
    ctx = setupTest();
  });

  it("registers a new user", async () => {
    const result = await ctx.auth.register("test@example.com", "StrongP@ss123");
    expect(result.user.email).toBe("test@example.com");
    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
  });

  it("rejects duplicate email registration", async () => {
    await ctx.auth.register("dup@example.com", "StrongP@ss123");
    await expect(ctx.auth.register("dup@example.com", "StrongP@ss123")).rejects.toThrow(
      "Email already registered",
    );
  });

  it("login with valid credentials", async () => {
    await ctx.auth.register("login@example.com", "StrongP@ss123");
    const result = await ctx.auth.login("login@example.com", "StrongP@ss123");
    expect(result.user.email).toBe("login@example.com");
    expect(result.accessToken).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
  });

  it("rejects invalid password", async () => {
    await ctx.auth.register("secure@example.com", "StrongP@ss123");
    await expect(ctx.auth.login("secure@example.com", "WrongPassword")).rejects.toThrow(
      "Invalid email or password",
    );
  });

  it("rejects unknown email", async () => {
    await expect(ctx.auth.login("unknown@example.com", "password")).rejects.toThrow(
      "Invalid email or password",
    );
  });

  it("locks account after 5 failed attempts", async () => {
    await ctx.auth.register("lockout@example.com", "StrongP@ss123");

    for (let i = 0; i < 5; i++) {
      await expect(ctx.auth.login("lockout@example.com", "WrongPassword")).rejects.toThrow(
        "Invalid email or password",
      );
    }

    await expect(ctx.auth.login("lockout@example.com", "StrongP@ss123")).rejects.toThrow("Account locked");
  });

  it("refresh token flow", async () => {
    const registered = await ctx.auth.register("refresh@example.com", "StrongP@ss123");
    const refreshed = await ctx.auth.refreshAccessToken(registered.refreshToken);
    expect(refreshed.accessToken).toBeTruthy();
    expect(refreshed.refreshToken).toBeTruthy();
  });

  it("logout revokes all tokens", async () => {
    const registered = await ctx.auth.register("logout@example.com", "StrongP@ss123");
    await ctx.auth.logout(registered.user.id);

    await expect(ctx.auth.refreshAccessToken(registered.refreshToken)).rejects.toThrow("Session expired");
  });
});
