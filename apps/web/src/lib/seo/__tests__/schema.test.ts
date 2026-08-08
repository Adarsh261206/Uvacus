import { describe, it, expect } from "vitest";

import {
  organizationSchema,
  productSchema,
  breadcrumbSchema,
  faqSchema,
  localBusinessSchema,
} from "../schema";

describe("organizationSchema", () => {
  it("returns valid JSON string", () => {
    const json = organizationSchema();
    const parsed = JSON.parse(json);
    expect(parsed["@type"]).toBe("Organization");
    expect(parsed.name).toBe("UVACAS Gifting Solution");
    expect(parsed.founder.name).toBe("Shweta Karundia");
  });
});

describe("productSchema", () => {
  it("returns valid product schema", () => {
    const json = productSchema({
      name: "Test Product",
      description: "A test product",
      sku: "SKU-001",
      price: 999,
      url: "https://uvacas.com/gifts/test",
    });

    const parsed = JSON.parse(json);
    expect(parsed["@type"]).toBe("Product");
    expect(parsed.offers.price).toBe(999);
    expect(parsed.offers.priceCurrency).toBe("INR");
  });

  it("accepts optional fields", () => {
    const json = productSchema({
      name: "P",
      description: "D",
      sku: "S",
      price: 100,
      url: "https://uvacas.com/gifts/p",
      image: "https://uvacas.com/img.jpg",
      brand: "UVACAS",
      currency: "USD",
      availability: "OutOfStock",
    });

    const parsed = JSON.parse(json);
    expect(parsed.image).toBe("https://uvacas.com/img.jpg");
    expect(parsed.brand.name).toBe("UVACAS");
  });
});

describe("breadcrumbSchema", () => {
  it("builds breadcrumb list", () => {
    const json = breadcrumbSchema([
      { name: "Home", href: "/" },
      { name: "Gifts", href: "/gifts" },
      { name: "Luxury Hamper" },
    ]);

    const parsed = JSON.parse(json);
    expect(parsed["@type"]).toBe("BreadcrumbList");
    expect(parsed.itemListElement).toHaveLength(3);
    expect(parsed.itemListElement[0].position).toBe(1);
    expect(parsed.itemListElement[2].position).toBe(3);
  });
});

describe("faqSchema", () => {
  it("builds FAQ schema", () => {
    const json = faqSchema([
      { question: "Q1?", answer: "A1." },
      { question: "Q2?", answer: "A2." },
    ]);

    const parsed = JSON.parse(json);
    expect(parsed["@type"]).toBe("FAQPage");
    expect(parsed.mainEntity).toHaveLength(2);
    expect(parsed.mainEntity[0].acceptedAnswer.text).toBe("A1.");
  });
});

describe("localBusinessSchema", () => {
  it("builds city-specific schema", () => {
    const json = localBusinessSchema("Mumbai", "Corporate gifting in Mumbai");
    const parsed = JSON.parse(json);
    expect(parsed["@type"]).toBe("LocalBusiness");
    expect(parsed.name).toBe("UVACAS — Mumbai");
    expect(parsed.areaServed).toBe("Mumbai");
  });
});
