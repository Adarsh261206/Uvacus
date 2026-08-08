import { describe, it, expect } from "vitest";

describe("uvacas-api", () => {
  it("loads server module", async () => {
    const mod = await import("./index.js");
    expect(mod).toBeDefined();
  });
});
