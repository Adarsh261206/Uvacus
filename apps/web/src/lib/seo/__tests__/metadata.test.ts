import type { Metadata } from "next";
import { describe, it, expect } from "vitest";

import { buildMetadata, buildProductMetadata } from "../metadata";

describe("buildMetadata", () => {
  it("builds basic metadata", () => {
    const meta: Metadata = buildMetadata({
      title: "Test Page",
      description: "Test description",
      path: "/test",
    });

    expect(meta.title).toBe("Test Page");
    expect(meta.description).toBe("Test description");
  });

  it("sets canonical URL", () => {
    const meta: Metadata = buildMetadata({
      title: "T",
      description: "D",
      path: "/page",
      canonical: "https://example.com/canonical",
    });

    expect(meta.alternates?.canonical).toBe("https://example.com/canonical");
  });

  it("sets noIndex when requested", () => {
    const meta: Metadata = buildMetadata({
      title: "T",
      description: "D",
      path: "/private",
      noIndex: true,
    });

    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("includes OG metadata", () => {
    const meta: Metadata = buildMetadata({
      title: "T",
      description: "D",
      path: "/page",
    });

    const og = meta.openGraph as Record<string, unknown> | undefined;
    expect(og?.title).toBe("T");
    expect(og?.description).toBe("D");
    expect(og?.siteName).toBeTruthy();
  });

  it("includes twitter metadata", () => {
    const meta: Metadata = buildMetadata({
      title: "T",
      description: "D",
      path: "/page",
    });

    const tw = meta.twitter as Record<string, unknown> | undefined;
    expect(tw?.card).toBe("summary_large_image");
    expect(tw?.title).toBe("T");
  });
});

describe("buildProductMetadata", () => {
  it("builds product metadata from product data", () => {
    const product = {
      name: "Luxury Hamper",
      description: "A premium gift hamper with assorted items. Perfect for corporate events.",
      slug: "luxury-hamper",
      basePrice: 2499,
    };

    const meta: Metadata = buildProductMetadata(product);

    expect(meta.title).toBe("Luxury Hamper | UVACAS");
    const og = meta.openGraph as Record<string, unknown> | undefined;
    expect(og?.title).toBe("Luxury Hamper");
  });
});
