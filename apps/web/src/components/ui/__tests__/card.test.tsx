import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import { Card, CardHeader, CardContent, CardFooter } from "../card";

describe("Card", () => {
  it("renders children", () => {
    render(
      <Card>
        <p>Content</p>
      </Card>,
    );
    expect(screen.getByText("Content")).toBeInTheDocument();
  });
});

describe("CardHeader", () => {
  it("renders title and description", () => {
    render(<CardHeader title="Test Title" description="Test Description" />);
    expect(screen.getByText("Test Title")).toBeInTheDocument();
    expect(screen.getByText("Test Description")).toBeInTheDocument();
  });
});

describe("CardContent", () => {
  it("renders children", () => {
    render(<CardContent>Body</CardContent>);
    expect(screen.getByText("Body")).toBeInTheDocument();
  });
});

describe("CardFooter", () => {
  it("renders children", () => {
    render(
      <CardFooter>
        <button>Save</button>
      </CardFooter>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });
});
