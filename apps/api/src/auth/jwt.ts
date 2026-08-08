import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export interface JwtClaims extends JWTPayload {
  userId: string;
  role: string;
  companyId?: string;
  fingerprint?: string;
}

export interface JwtConfig {
  secret: Uint8Array;
  issuer: string;
  audience?: string;
  accessTokenTtl: string;
  refreshTokenTtl: string;
}

function getDefaultConfig(): JwtConfig {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET environment variable is required");
  }
  return {
    secret: new TextEncoder().encode(secret),
    issuer: "uvacas",
    accessTokenTtl: "15m",
    refreshTokenTtl: "7d",
  };
}

export function createJwt(config?: Partial<JwtConfig>) {
  const cfg: JwtConfig = { ...getDefaultConfig(), ...config } as JwtConfig;

  return {
    async signAccessToken(claims: Omit<JwtClaims, keyof JWTPayload>): Promise<string> {
      return new SignJWT(claims as unknown as JWTPayload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuer(cfg.issuer)
        .setIssuedAt()
        .setExpirationTime(cfg.accessTokenTtl)
        .sign(cfg.secret);
    },

    async signRefreshToken(claims: Omit<JwtClaims, keyof JWTPayload>): Promise<string> {
      return new SignJWT(claims as unknown as JWTPayload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuer(cfg.issuer)
        .setIssuedAt()
        .setExpirationTime(cfg.refreshTokenTtl)
        .sign(cfg.secret);
    },

    async signTempToken(claims: { userId: string }, ttl: string = "5m"): Promise<string> {
      return new SignJWT(claims as unknown as JWTPayload)
        .setProtectedHeader({ alg: "HS256" })
        .setIssuer(cfg.issuer)
        .setIssuedAt()
        .setExpirationTime(ttl)
        .sign(cfg.secret);
    },

    async verify<T extends JwtClaims = JwtClaims>(token: string): Promise<T> {
      const { payload } = await jwtVerify(token, cfg.secret, {
        issuer: cfg.issuer,
      });
      return payload as unknown as T;
    },
  };
}

export type JwtService = ReturnType<typeof createJwt>;
