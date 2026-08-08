import { describe, it, expect } from "vitest";

describe("Home", () => {
  it("renders without crashing", async () => {
    // Homepage moved to (marketing) route group for universal navbar
    const Home = await import("./(marketing)/page");
    expect(Home.default).toBeDefined();
  });
});
