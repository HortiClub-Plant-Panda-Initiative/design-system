import { render, screen } from "@testing-library/react";
import { forwardRef } from "react";
import { describe, expect, it } from "vitest";
import { Logo, SkipLink } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Logo", () => {
  it("is a link to the home page with one accessible name", () => {
    render(<Logo href="/" />);
    const link = screen.getByRole("link", { name: "Nursery Panda, home" });
    expect(link).toHaveAttribute("href", "/");
    expect(link).toHaveClass("np-logo");
  });

  it("carries the name for wide screens and the panda for phones, under one accessible name", () => {
    const { container } = render(<Logo href="/" mascotBase="/pandas" />);
    expect(container.querySelector(".np-logo__word")).toHaveTextContent("Nursery Panda");
    const marks = container.querySelectorAll(".np-logo__mark img");
    expect(marks).toHaveLength(2);
    expect(marks[0]).toHaveAttribute("src", "/pandas/happy-light.svg");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("uses the router link it is given, so the page does not reload", () => {
    const RouterLink = forwardRef<HTMLAnchorElement, { to: string; className?: string; "aria-label"?: string; children?: React.ReactNode }>(
      ({ to, ...rest }, ref) => <a ref={ref} href={to} data-router="yes" {...rest} />,
    );
    render(<Logo as={RouterLink} to="/faisalabad" />);
    const link = screen.getByRole("link", { name: "Nursery Panda, home" });
    expect(link).toHaveAttribute("data-router", "yes");
    expect(link).toHaveAttribute("href", "/faisalabad");
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <>
        <SkipLink />
        <Logo href="/" />
        <main id="main">Content</main>
      </>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("SkipLink", () => {
  it("points at the main content by default and can be renamed", () => {
    render(<SkipLink />);
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main");
  });
  it("takes another target and wording", () => {
    render(<SkipLink href="#content">Jump to the plants</SkipLink>);
    expect(screen.getByRole("link", { name: "Jump to the plants" })).toHaveAttribute("href", "#content");
  });
});
