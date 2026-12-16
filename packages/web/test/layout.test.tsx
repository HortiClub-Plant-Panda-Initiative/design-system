import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container, Grid, Stack } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Stack", () => {
  it("is a column with a gap from the spacing scale by default", () => {
    render(<Stack data-testid="s" />);
    const s = screen.getByTestId("s");
    expect(s).toHaveClass("np-stack");
    expect(s.style.getPropertyValue("--np-stack-gap")).toBe("var(--np-space-4)");
  });

  it("takes direction, alignment, wrapping and a different element", () => {
    const { container } = render(
      <Stack as="ul" direction="row" gap="2" align="center" justify="between" wrap>
        <li>One</li>
        <li>Two</li>
      </Stack>,
    );
    const ul = container.querySelector("ul");
    expect(ul).toHaveClass("np-stack--row", "np-stack--wrap", "np-stack--align-center", "np-stack--justify-between");
    expect(ul?.style.getPropertyValue("--np-stack-gap")).toBe("var(--np-space-2)");
  });

  it("writes half steps the way the stylesheet names them", () => {
    const { container } = render(<Stack gap="0.5" />);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--np-stack-gap")).toBe("var(--np-space-0_5)");
  });

  it("only accepts steps that exist on the scale", () => {
    // @ts-expect-error 7 is not a step on the spacing scale
    render(<Stack gap="7" />);
  });
});

describe("Grid", () => {
  it("passes columns for each screen size and each inherits the one before", () => {
    const { container } = render(<Grid cols={2} colsLg={4} gap="3" />);
    const g = container.firstElementChild as HTMLElement;
    expect(g.style.getPropertyValue("--np-grid-cols")).toBe("2");
    expect(g.style.getPropertyValue("--np-grid-cols-md")).toBe("2");
    expect(g.style.getPropertyValue("--np-grid-cols-lg")).toBe("4");
    expect(g.style.getPropertyValue("--np-grid-gap")).toBe("var(--np-space-3)");
  });

  it("defaults to one column", () => {
    const { container } = render(<Grid />);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--np-grid-cols-lg")).toBe("1");
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--np-grid-cols-xl")).toBe("1");
  });

  it("takes its own column count from 1280 px wide, and without one keeps the count from 1024 px", () => {
    const { container, rerender } = render(<Grid cols={2} colsLg={4} colsXl={5} />);
    const g = () => container.firstElementChild as HTMLElement;
    expect(g().style.getPropertyValue("--np-grid-cols-xl")).toBe("5");
    rerender(<Grid cols={2} colsLg={4} />);
    expect(g().style.getPropertyValue("--np-grid-cols-xl")).toBe("4");
  });
});

describe("Container", () => {
  it("is the page container, or the narrow one, as the element asked for", async () => {
    const { container, rerender } = render(<Container as="main">Hello</Container>);
    expect(container.querySelector("main")).toHaveClass("np-container");
    rerender(
      <Container as="main" size="narrow">
        Hello
      </Container>,
    );
    expect(container.querySelector("main")).toHaveClass("np-container--narrow");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("has a content width for carts, checkout and account pages that sits between narrow and the full page", () => {
    const { container } = render(<Container size="content">Hello</Container>);
    expect(container.firstElementChild).toHaveClass("np-container", "np-container--content");
    expect(container.firstElementChild).not.toHaveClass("np-container--narrow");
  });

  it("can stay against the start edge instead of being centred", () => {
    const { container } = render(<Container align="start">Hello</Container>);
    expect(container.firstElementChild).toHaveClass("np-container--start");
  });
});
