import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AddOnRow } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("AddOnRow", () => {
  it("shows picture, name and price, and adds with one tap", async () => {
    const onAdd = vi.fn();
    const { container } = render(<AddOnRow name="Potting soil" price={200} image="/soil.jpg" imageAlt="A bag of potting soil" onAdd={onAdd} />);
    expect(screen.getByRole("img", { name: "A bag of potting soil" })).toBeInTheDocument();
    expect(screen.getByText("Potting soil")).toBeInTheDocument();
    expect(screen.getByText("PKR 200")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add Potting soil" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("draws a leaf when there is no picture and turns Add off when added", () => {
    const { container } = render(<AddOnRow name="Plant food" price={150} added onAdd={() => {}} />);
    expect(container.querySelector(".np-add-on-row__picture svg")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Plant food is in your basket" })).toBeDisabled();
  });
});
