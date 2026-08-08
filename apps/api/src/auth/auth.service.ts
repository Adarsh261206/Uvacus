import type { PrismaClient } from "@uvacas/database";
import type { Redis, SessionStore } from "@uvacas/redis";

import type { JwtService } from "./jwt.js";
import type { MfaService } from "./mfa.service.js";
import type { PasswordService } from "./password.js";

export interface AuthServiceDeps {
  prisma: PrismaClient;
  redis: Redis;
  jwt: JwtService;
  password: PasswordService;
  session: SessionStore;
  mfa: MfaService;
  logger?: Pick<typeof console, "warn">;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
  requiresMfa?: boolean;
  tempToken?: string;
}

export function createAuthService(deps: AuthServiceDeps) {
  const log = deps.logger ?? console;

  async function login(email: string, password: string, _fingerprint?: string): Promise<AuthResult> {
    const locked = await deps.session.isAccountLocked(email);
    if (locked) {
      const ttl = await deps.session.getLockoutTtl(email);
      throw new Error(`Account locked. Try again in ${ttl} seconds.`);
    }

    const user = await deps.prisma.users.findUnique({
      where: { email },
    });
    if (!user) {
      await deps.session.incrementFailedLogin(email);
      throw new Error("Invalid email or password");
    }

    const valid = await deps.password.verify(password, user.password_hash);
    if (!valid) {
      const attempts = await deps.session.incrementFailedLogin(email);
      if (attempts >= 5) {
        await deps.session.lockAccount(email);
        log.warn({ email }, "Account locked due to failed login attempts");
      }
      throw new Error("Invalid email or password");
    }

    await deps.session.resetFailedLogin(email);

    if (user.two_factor_enabled) {
      const tempToken = await deps.jwt.signTempToken({ userId: user.id });
      return {
        accessToken: "",
        refreshToken: "",
        user: { id: user.id, email: user.email, role: user.role },
        requiresMfa: true,
        tempToken,
      };
    }

    return generateTokens(user, _fingerprint);
  }

  async function verifyMfa(tempToken: string, totpCode: string, _fingerprint?: string): Promise<AuthResult> {
    const payload = await deps.jwt.verify(tempToken);
    const user = await deps.prisma.users.findUnique({
      where: { id: payload.userId },
    });
    if (!user) throw new Error("User not found");

    const mfaSecret = user.mfa_secret;
    if (!mfaSecret) throw new Error("MFA not configured");

    const valid = deps.mfa.verifyToken(mfaSecret, totpCode);
    if (!valid) throw new Error("Invalid MFA code");

    return generateTokens(user, _fingerprint);
  }

  async function register(email: string, password: string, _name?: string): Promise<AuthResult> {
    const existing = await deps.prisma.users.findUnique({
      where: { email },
    });
    if (existing) throw new Error("Email already registered");

    const password_hash = await deps.password.hash(password);
    const user = await deps.prisma.users.create({
      data: {
        email,
        password_hash,
      },
    });

    return generateTokens(user);
  }

  async function setupMfa(
    userId: string,
  ): Promise<{ secret: string; qrCodeDataUrl: string; backupCodes: string[] }> {
    const user = await deps.prisma.users.findUnique({
      where: { id: userId },
    });
    if (!user) throw new Error("User not found");

    return deps.mfa.generateSetup(user.email);
  }

  async function enableMfa(userId: string, secret: string, token: string): Promise<void> {
    const valid = deps.mfa.verifyToken(secret, token);
    if (!valid) throw new Error("Invalid MFA code");

    await deps.prisma.users.update({
      where: { id: userId },
      data: {
        two_factor_enabled: true,
        mfa_secret: secret,
      },
    });
  }

  async function disableMfa(userId: string): Promise<void> {
    await deps.prisma.users.update({
      where: { id: userId },
      data: {
        two_factor_enabled: false,
        mfa_secret: null,
      },
    });
  }

  async function refreshAccessToken(refreshToken: string, _fingerprint?: string): Promise<AuthResult> {
    const payload = await deps.jwt.verify(refreshToken);
    if (!payload.userId) throw new Error("Invalid refresh token");

    const valid = await deps.session.validateRefreshToken(payload.userId, refreshToken);

    if (!valid) {
      log.warn({ userId: payload.userId }, "Refresh token reuse detected");
      throw new Error("Session expired. Please log in again.");
    }

    await deps.session.revokeRefreshToken(payload.userId, refreshToken);

    const user = await deps.prisma.users.findUnique({
      where: { id: payload.userId },
    });
    if (!user) throw new Error("User not found");

    return generateTokens(user, _fingerprint);
  }

  async function logout(userId: string): Promise<void> {
    await deps.session.revokeAllRefreshTokens(userId);
  }

  async function generateTokens(
    user: { id: string; email: string; role: string },
    _fingerprint?: string,
  ): Promise<AuthResult> {
    const accessToken = await deps.jwt.signAccessToken({
      userId: user.id,
      role: user.role,
    });

    const refreshToken = await deps.jwt.signRefreshToken({
      userId: user.id,
      role: user.role,
    });

    await deps.session.storeRefreshToken(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, role: user.role },
    };
  }

  return {
    login,
    verifyMfa,
    register,
    setupMfa,
    enableMfa,
    disableMfa,
    refreshAccessToken,
    logout,
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
