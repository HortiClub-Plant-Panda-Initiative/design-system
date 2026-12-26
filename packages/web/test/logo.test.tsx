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

  it("carries the locked logo for wide screens and the emblem for phones, under one accessible name", () => {
    const { container } = render(<Logo href="/" base="/brand" />);
    const lockup = container.querySelectorAll(".np-logo__lockup img");
    expect(lockup).toHaveLength(2);
    expect(lockup[0]).toHaveAttribute("src", "/brand/lockup-heritage-light.svg");
    expect(lockup[1]).toHaveAttribute("src", "/brand/lockup-heritage-dark.svg");
    const emblem = container.querySelectorAll(".np-logo__emblem img");
    expect(emblem).toHaveLength(2);
    expect(emblem[0]).toHaveAttribute("src", "/brand/emblem-small-light.svg");
    expect(emblem[1]).toHaveAttribute("src", "/brand/emblem-small-dark.svg");
    // The drawings repeat the name, so the link's own label is the only name read out.
    for (const img of [...lockup, ...emblem]) expect(img).toHaveAttribute("alt", "");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("gives every drawing its own width and height so the page does not shift while they load", () => {
    const { container } = render(<Logo href="/" />);
    for (const img of container.querySelectorAll(".np-logo__lockup img")) {
      expect(img).toHaveAttribute("width", "865");
      expect(img).toHaveAttribute("height", "158");
    }
    for (const img of container.querySelectorAll(".np-logo__emblem img")) {
      expect(img).toHaveAttribute("width", "240");
      expect(img).toHaveAttribute("height", "240");
    }
  });

  it("lets the browser skip the drawing the page theme hides", () => {
    const { container } = render(<Logo href="/" />);
    for (const img of container.querySelectorAll(".np-logo img")) expect(img).toHaveAttribute("loading", "lazy");
  });

  it("keeps the whole logo on phones when asked to", () => {
    const { rerender } = render(<Logo href="/" full />);
    expect(screen.getByRole("link")).toHaveClass("np-logo--full");
    rerender(<Logo href="/" />);
    expect(screen.getByRole("link")).not.toHaveClass("np-logo--full");
  });

  it("looks for the drawings in /logo unless told otherwise", () => {
    const { container } = render(<Logo href="/" />);
    expect(container.querySelector(".np-logo__lockup img")).toHaveAttribute("src", "/logo/lockup-heritage-light.svg");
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
