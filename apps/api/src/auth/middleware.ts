import type { JwtService, JwtClaims } from "./jwt.js";

export interface AuthContext {
  userId: string;
  role: string;
  companyId?: string;
}

export function createAuthMiddleware(jwt: JwtService) {
  async function authenticate(token: string): Promise<AuthContext> {
    const claims = await jwt.verify<JwtClaims>(token);
    return {
      userId: claims.userId,
      role: claims.role,
      companyId: claims.companyId,
    };
  }

  function requireRole(context: AuthContext, allowedRoles: string[]): void {
    if (!allowedRoles.includes(context.role)) {
      throw new Error("Forbidden: insufficient permissions");
    }
  }

  function requireCompany(context: AuthContext): string {
    if (!context.companyId) {
      throw new Error("Company context required");
    }
    return context.companyId;
  }

  return { authenticate, requireRole, requireCompany };
}

export type AuthMiddleware = ReturnType<typeof createAuthMiddleware>;
