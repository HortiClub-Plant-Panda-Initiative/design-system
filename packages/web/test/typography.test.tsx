import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Heading, Text } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Heading", () => {
  it("renders the level as the real heading level and the look follows it", () => {
    render(
      <>
        <Heading level={1}>Plants near you</Heading>
        <Heading level={2}>Nurseries</Heading>
        <Heading level={3}>Details</Heading>
      </>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Plants near you" })).toHaveClass("np-heading--h1");
    expect(screen.getByRole("heading", { level: 2, name: "Nurseries" })).toHaveClass("np-heading--h2");
    expect(screen.getByRole("heading", { level: 3, name: "Details" })).toHaveClass("np-heading--h3");
  });

  it("can look bigger than its level without changing what screen readers announce", () => {
    render(<Heading level={2} look="display">Welcome</Heading>);
    const h = screen.getByRole("heading", { level: 2, name: "Welcome" });
    expect(h).toHaveClass("np-heading--display");
  });

  it("adds the accent bar only when asked", () => {
    render(
      <>
        <Heading accent>With bar</Heading>
        <Heading>Plain</Heading>
      </>,
    );
    expect(screen.getByRole("heading", { name: "With bar" })).toHaveClass("np-heading--accent");
    expect(screen.getByRole("heading", { name: "Plain" })).not.toHaveClass("np-heading--accent");
  });

  it("defaults to level 2", () => {
    render(<Heading>Section</Heading>);
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
  });
});

describe("Text", () => {
  it("is a paragraph in the body size by default and takes any element", () => {
    const { container } = render(
      <>
        <Text>Delivered in 2 days.</Text>
        <Text as="span" variant="caption" tone="muted">
          3 items
        </Text>
      </>,
    );
    expect(screen.getByText("Delivered in 2 days.").tagName).toBe("P");
    expect(screen.getByText("Delivered in 2 days.")).toHaveClass("np-text--body");
    const span = screen.getByText("3 items");
    expect(span.tagName).toBe("SPAN");
    expect(span).toHaveClass("np-text--caption", "np-text--muted");
    expect(container.querySelectorAll(".np-text--danger")).toHaveLength(0);
  });

  it("marks an error tone with the danger class", () => {
    render(<Text tone="danger">Enter a valid phone number.</Text>);
    expect(screen.getByText("Enter a valid phone number.")).toHaveClass("np-text--danger");
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <main>
        <Heading level={1}>Sign in</Heading>
        <Text>Use the email you signed up with.</Text>
      </main>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});
