import { describe, it, expect } from "vitest";

import { createPasswordService } from "../password.js";

describe("PasswordService", () => {
  const password = createPasswordService();

  it("hashes and verifies passwords", async () => {
    const hashed = await password.hash("correct-horse-battery-staple");
    expect(hashed).not.toBe("correct-horse-battery-staple");

    const valid = await password.verify("correct-horse-battery-staple", hashed);
    expect(valid).toBe(true);

    const invalid = await password.verify("wrong-password", hashed);
    expect(invalid).toBe(false);
  });

  it("generates reset tokens", () => {
    const token = password.generateResetToken();
    expect(token).toHaveLength(64);
  });
});
