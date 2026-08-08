import type { JwtService, JwtClaims } from "../auth/jwt.js";

export interface AdminContext {
  userId: string;
  role: string;
}

export function createAdminMiddleware(jwt: JwtService) {
  async function authenticate(token: string): Promise<AdminContext> {
    const claims = await jwt.verify<JwtClaims>(token);
    if (claims.role !== "SUPER_ADMIN") {
      throw new Error("Forbidden: admin access required");
    }
    return { userId: claims.userId, role: claims.role };
  }

  return { authenticate };
}

export type AdminMiddleware = ReturnType<typeof createAdminMiddleware>;
