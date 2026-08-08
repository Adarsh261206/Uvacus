import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import { JsonLd } from "../json-ld";

describe("JsonLd", () => {
  it("renders script tag with JSON-LD content", () => {
    const code = '{"@context":"https://schema.org","@type":"Organization"}';
    render(<JsonLd code={code} id="test-schema" />);

    const script = document.querySelector("#test-schema");
    expect(script).toBeInTheDocument();
    expect(script?.getAttribute("type")).toBe("application/ld+json");
    expect(script?.innerHTML).toContain("@type");
  });

  it("renders without id", () => {
    const code = '{"test": true}';
    render(<JsonLd code={code} />);

    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts.length).toBeGreaterThan(0);
  });
});
