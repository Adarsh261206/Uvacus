import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

describe("revalidate API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects requests without valid secret", async () => {
    const { POST } = await import("../route");

    const request = new Request("http://localhost/api/revalidate", {
      method: "POST",
      body: JSON.stringify({ secret: "wrong" }),
      headers: { "Content-Type": "application/json" },
    });

    const response = await POST(request);
    expect(response.status).toBe(401);

    const body = await response.json();
    expect(body.error).toBe("Invalid secret");
  });
});
