import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import { Breadcrumbs } from "../breadcrumbs";

describe("Breadcrumbs", () => {
  it("renders breadcrumb items", () => {
    render(
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Gifts", href: "/gifts" }, { label: "Luxury Hamper" }]}
      />,
    );

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Gifts")).toBeInTheDocument();
    expect(screen.getByText("Luxury Hamper")).toBeInTheDocument();
  });

  it("marks last item as current page", () => {
    render(<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Current" }]} />);

    const current = screen.getByText("Current");
    expect(current.getAttribute("aria-current")).toBe("page");
  });

  it("renders JSON-LD script", () => {
    render(<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Page" }]} />);

    const script = document.querySelector("#breadcrumb-schema");
    expect(script).toBeInTheDocument();
    expect(script?.getAttribute("type")).toBe("application/ld+json");
  });
});
