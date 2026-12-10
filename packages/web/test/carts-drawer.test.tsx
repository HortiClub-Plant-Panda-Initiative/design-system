import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CartsDrawer, type NurseryCartSummary } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const carts: NurseryCartSummary[] = [
  {
    id: "c1",
    nursery: "Green Corner Nursery",
    items: [
      { id: "a", name: "Monstera Deliciosa", variant: "8 in", quantity: 1, unitPrice: 2490 },
      { id: "b", name: "Money plant", quantity: 2, unitPrice: 650 },
    ],
  },
  { id: "c2", nursery: "Shalimar Plant House", items: [{ id: "c", name: "Snake plant", quantity: 1, unitPrice: 1200 }] },
];

function drawer(props: Partial<React.ComponentProps<typeof CartsDrawer>> = {}) {
  return <CartsDrawer open onOpenChange={() => {}} carts={carts} onCheckout={() => {}} {...props} />;
}

describe("CartsDrawer blocks", () => {
  it("shows one block per nursery with its own checkout button", async () => {
    const onCheckout = vi.fn();
    render(drawer({ onCheckout }));
    const dialog = screen.getByRole("dialog", { name: "Your baskets" });
    const blocks = within(dialog).getAllByRole("region");
    expect(blocks).toHaveLength(2);
    expect(within(blocks[0]!).getByRole("heading", { name: "Green Corner Nursery" })).toBeInTheDocument();
    expect(within(blocks[0]!).getByText("2 × Money plant")).toBeInTheDocument();
    expect(within(blocks[0]!).getByText("PKR 3,790")).toBeInTheDocument();
    expect(within(blocks[1]!).getByText("PKR 1,200")).toBeInTheDocument();
    await userEvent.click(within(blocks[1]!).getByRole("button", { name: "Check out Shalimar Plant House" }));
    expect(onCheckout).toHaveBeenCalledWith("c2");
    expect(await a11yProblems(document.body)).toEqual([]);
  });
});

describe("CartsDrawer empty and loading", () => {
  it("says there are no baskets and what to do", () => {
    render(drawer({ carts: [] }));
    expect(screen.getByText("No baskets yet")).toBeInTheDocument();
    expect(screen.getByText("Add a plant and it will wait for you here.")).toBeInTheDocument();
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("shows grey placeholders while loading and marks the drawer busy", () => {
    const { baseElement } = render(drawer({ loading: true, carts: [] }));
    expect(baseElement.querySelectorAll(".np-skeleton").length).toBeGreaterThan(0);
    expect(baseElement.querySelector("[aria-busy='true']")).not.toBeNull();
    expect(screen.queryByText("No baskets yet")).toBeNull();
  });
});
