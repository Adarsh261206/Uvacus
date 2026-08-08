import { describe, it, expect, beforeAll } from "vitest";

import { createJwt } from "../jwt.js";

describe("JwtService", () => {
  let jwt: ReturnType<typeof createJwt>;

  beforeAll(() => {
    process.env.AUTH_SECRET = "test-secret-key-min-32-chars-long-for-hs256!";
    jwt = createJwt();
  });

  it("signs and verifies access tokens", async () => {
    const token = await jwt.signAccessToken({
      userId: "user-1",
      role: "COMPANY_ADMIN",
      companyId: "company-1",
    });

    const claims = await jwt.verify(token);
    expect(claims.userId).toBe("user-1");
    expect(claims.role).toBe("COMPANY_ADMIN");
    expect(claims.companyId).toBe("company-1");
  });

  it("signs and verifies temp tokens", async () => {
    const token = await jwt.signTempToken({ userId: "user-1" });
    const claims = await jwt.verify(token);
    expect(claims.userId).toBe("user-1");
  });

  it("rejects expired tokens", async () => {
    const token = await jwt.signTempToken({ userId: "user-1" }, "0s");
    await new Promise((r) => setTimeout(r, 100));
    await expect(jwt.verify(token)).rejects.toThrow();
  });

  it("rejects invalid tokens", async () => {
    await expect(jwt.verify("invalid-token")).rejects.toThrow();
  });
});
