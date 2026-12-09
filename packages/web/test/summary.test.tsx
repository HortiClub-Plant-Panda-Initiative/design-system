import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button, OrderSummary, Price } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("OrderSummary", () => {
  it("lists each line and the total as terms and values under a heading", async () => {
    const { container } = render(
      <OrderSummary
        rows={[
          { label: "Subtotal", value: <Price amount={4500} /> },
          { label: "Coupon SPRING", value: "−PKR 450", tone: "saving" },
          { label: "Delivery", value: "Choose an address" },
        ]}
        total={{ value: <Price amount={4050} /> }}
      >
        <Button block>Place order</Button>
      </OrderSummary>,
    );
    const region = screen.getByRole("region", { name: "Order summary" });
    expect(within(region).getByRole("heading", { level: 2, name: "Order summary" })).toBeInTheDocument();
    const terms = [...container.querySelectorAll("dt")].map((t) => t.textContent);
    expect(terms).toEqual(["Subtotal", "Coupon SPRING", "Delivery", "Total"]);
    expect(container.querySelector(".np-summary__row--saving")).toHaveTextContent("Coupon SPRING");
    expect(screen.getByRole("button", { name: "Place order" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("takes its own title, heading level and total label, and needs no button", async () => {
    const { container } = render(<OrderSummary title="What you paid" headingLevel={3} rows={[]} total={{ label: "Pay on delivery", value: "PKR 900" }} />);
    expect(screen.getByRole("heading", { level: 3, name: "What you paid" })).toBeInTheDocument();
    expect(screen.getByText("Pay on delivery")).toBeInTheDocument();
    expect(container.querySelector(".np-summary__foot")).toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });
});
