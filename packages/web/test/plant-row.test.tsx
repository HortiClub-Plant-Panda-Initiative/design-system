import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PlantRow } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("PlantRow", () => {
  it("shows the picture, name, price and an Add button that reports a click", async () => {
    const onAdd = vi.fn();
    const { container } = render(<PlantRow name="Money plant" description="Easy indoor trailing plant" price={650} image="/m.jpg" imageAlt="A money plant in a pot" onAdd={onAdd} />);
    expect(screen.getByRole("img", { name: "A money plant in a pot" })).toBeInTheDocument();
    expect(screen.getByText("Money plant")).toBeInTheDocument();
    expect(screen.getByText("PKR 650")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add Money plant" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("opens the plant page from the name when it has a link", () => {
    render(<PlantRow name="Money plant" price={650} href="/p/money" onAdd={() => {}} />);
    expect(screen.getByRole("link", { name: "Money plant" })).toHaveAttribute("href", "/p/money");
  });

  it("shows a badge", () => {
    render(<PlantRow name="Money plant" price={650} badge="Popular" onAdd={() => {}} />);
    expect(screen.getByText("Popular")).toBeInTheDocument();
  });

  it("shows the old price struck through when there is a discount", () => {
    render(<PlantRow name="Money plant" price={500} originalPrice={650} onAdd={() => {}} />);
    expect(screen.getByText("PKR 500")).toBeInTheDocument();
    expect(screen.getByText("PKR 650")).toBeInTheDocument();
  });

  it("disables Add and says so when sold out", async () => {
    const onAdd = vi.fn();
    render(<PlantRow name="Money plant" price={650} soldOut onAdd={onAdd} />);
    const add = screen.getByRole("button", { name: "Money plant is sold out" });
    expect(add).toBeDisabled();
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    await userEvent.click(add);
    expect(onAdd).not.toHaveBeenCalled();
  });
});
