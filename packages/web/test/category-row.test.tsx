import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CategoryRow, type CategoryRowItem } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const items: CategoryRowItem[] = [
  { value: "all", label: "All" },
  { value: "indoor", label: "Indoor plants", image: "/indoor.jpg" },
  { value: "pots", label: "Pots" },
];

describe("CategoryRow", () => {
  it("shows every item and marks the chosen one", async () => {
    const { container } = render(<CategoryRow label="Categories" items={items} value="indoor" onValueChange={() => {}} />);
    expect(screen.getByRole("radiogroup", { name: "Categories" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "Indoor plants" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Pots" })).toHaveAttribute("aria-checked", "false");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("reports the choice on click and keeps one chosen", async () => {
    const onValueChange = vi.fn();
    render(<CategoryRow label="Categories" items={items} defaultValue="all" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Pots" }));
    expect(onValueChange).toHaveBeenCalledWith("pots");
    expect(screen.getByRole("radio", { name: "Pots" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("radio", { name: "Pots" }));
    expect(screen.getByRole("radio", { name: "Pots" })).toHaveAttribute("aria-checked", "true");
  });

  it("draws round pictures: the photo when there is one, a leaf when not", () => {
    const { container } = render(<CategoryRow label="Categories" items={items} defaultValue="all" />);
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(container.querySelectorAll(".np-category-row__picture")).toHaveLength(3);
    expect(container.querySelectorAll(".np-category-row__picture svg")).toHaveLength(2);
  });
});
