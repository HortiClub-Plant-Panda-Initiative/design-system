import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CartPanel, type CartPanelLine } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const lines: CartPanelLine[] = [
  { id: "a", name: "Monstera Deliciosa", variant: "8 in", unitPrice: 2490, quantity: 1 },
  { id: "b", name: "Money plant", variant: "6 in", unitPrice: 650, quantity: 2 },
];

describe("CartPanel lines and subtotal", () => {
  it("lists each line and adds up the subtotal", async () => {
    const { container } = render(<CartPanel title="Green Corner Nursery" lines={lines} mode="delivery" onModeChange={() => {}} onQuantityChange={() => {}} onRemove={() => {}} />);
    expect(screen.getByRole("heading", { name: "Green Corner Nursery" })).toBeInTheDocument();
    expect(screen.getByText("Monstera Deliciosa")).toBeInTheDocument();
    expect(screen.getByText("Money plant")).toBeInTheDocument();
    expect(screen.getByText("Subtotal")).toBeInTheDocument();
    expect(screen.getByText("PKR 3,790")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("passes quantity changes and removals up with the line id", async () => {
    const onQuantityChange = vi.fn();
    const onRemove = vi.fn();
    render(<CartPanel title="Green Corner Nursery" lines={lines} mode="delivery" onModeChange={() => {}} onQuantityChange={onQuantityChange} onRemove={onRemove} />);
    await userEvent.click(screen.getAllByRole("button", { name: /Increase|More/i })[0]!);
    expect(onQuantityChange).toHaveBeenCalledWith("a", 2);
    await userEvent.click(screen.getAllByRole("button", { name: /Remove/i })[1]!);
    expect(onRemove).toHaveBeenCalledWith("b");
  });
});

describe("CartPanel Delivery and Pick-up tabs", () => {
  it("shows both tabs with the current mode selected and reports a change", async () => {
    const onModeChange = vi.fn();
    render(<CartPanel title="Green Corner Nursery" lines={lines} mode="delivery" onModeChange={onModeChange} onQuantityChange={() => {}} onRemove={() => {}} />);
    const tabs = screen.getByRole("tablist");
    expect(within(tabs).getAllByRole("tab")).toHaveLength(2);
    expect(within(tabs).getByRole("tab", { name: "Delivery" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(within(tabs).getByRole("tab", { name: "Pick-up" }));
    expect(onModeChange).toHaveBeenCalledWith("pickup");
  });
});

describe("CartPanel empty look", () => {
  it("says the basket is empty and gives the next step, with no tabs or subtotal", async () => {
    const { container } = render(<CartPanel title="Green Corner Nursery" lines={[]} mode="delivery" onModeChange={() => {}} onQuantityChange={() => {}} onRemove={() => {}} />);
    expect(screen.getByText("Your basket is empty")).toBeInTheDocument();
    expect(screen.getByText("Add a plant from this nursery to start an order.")).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByText("Subtotal")).toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("CartPanel with one way to get the order", () => {
  it("shows no tabs when only delivery is on offer", () => {
    render(
      <CartPanel
        title="PlantMart"
        modes={["delivery"]}
        mode="delivery"
        onModeChange={() => {}}
        onQuantityChange={() => {}}
        onRemove={() => {}}
        lines={[{ id: "1", name: "Pothos", unitPrice: 1000, quantity: 2 }]}
      />,
    );
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.getByText("Pothos")).toBeTruthy();
    expect(screen.getByText("Subtotal")).toBeTruthy();
  });
});
