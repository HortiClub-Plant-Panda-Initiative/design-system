import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, buttonClassName } from "../src/index.js";

describe("Button", () => {
  it("is a real button that does not submit a form by default", () => {
    render(<Button>Add to cart</Button>);
    const b = screen.getByRole("button", { name: "Add to cart" });
    expect(b).toHaveAttribute("type", "button");
    expect(b).toHaveClass("np-button", "np-button--primary");
  });

  it("takes variant, size and block", () => {
    render(
      <Button variant="secondary" size="large" block>
        Details
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Details" })).toHaveClass(
      "np-button--secondary",
      "np-button--large",
      "np-button--block",
    );
  });

  it("can be disabled and keeps the caller's own type and class", () => {
    render(
      <Button type="submit" disabled className="mt-4">
        Place order
      </Button>,
    );
    const b = screen.getByRole("button", { name: "Place order" });
    expect(b).toBeDisabled();
    expect(b).toHaveAttribute("type", "submit");
    expect(b).toHaveClass("mt-4");
  });

  it("forwards a ref (React 19 ref prop)", () => {
    let node: HTMLButtonElement | null = null;
    render(<Button ref={(n) => void (node = n)}>Ref</Button>);
    expect(node).toBeInstanceOf(HTMLButtonElement);
  });

  it("buttonClassName styles a link as a button", () => {
    expect(buttonClassName({ variant: "warm" })).toBe("np-button np-button--warm");
    expect(buttonClassName()).toBe("np-button np-button--primary");
  });
});
