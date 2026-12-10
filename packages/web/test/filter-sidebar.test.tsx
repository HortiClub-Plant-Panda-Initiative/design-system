import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FilterSidebar } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "fastest", label: "Fastest delivery" },
  { value: "rating", label: "Top rated" },
];

function sidebar(props: Partial<React.ComponentProps<typeof FilterSidebar>> = {}) {
  return (
    <FilterSidebar
      sort={{ options: sortOptions, value: "recommended", onChange: () => {} }}
      minRating={{ value: 0, onChange: () => {} }}
      openNow={{ value: false, onChange: () => {} }}
      {...props}
    />
  );
}

describe("FilterSidebar sort group", () => {
  it("lists the sort choices as a named radio group with the current one chosen", async () => {
    const { container } = render(sidebar());
    const group = screen.getByRole("radiogroup", { name: "Sort by" });
    expect(within(group).getAllByRole("radio")).toHaveLength(3);
    expect(within(group).getByRole("radio", { name: "Recommended" })).toBeChecked();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("reports a new sort choice", async () => {
    const onChange = vi.fn();
    render(sidebar({ sort: { options: sortOptions, value: "recommended", onChange } }));
    await userEvent.click(screen.getByRole("radio", { name: "Fastest delivery" }));
    expect(onChange).toHaveBeenCalledWith("fastest");
  });
});

describe("FilterSidebar rating and open now", () => {
  it("reports the lowest rating chosen", async () => {
    const onChange = vi.fn();
    render(sidebar({ minRating: { value: 0, onChange } }));
    const group = screen.getByRole("radiogroup", { name: "Rating" });
    expect(within(group).getByRole("radio", { name: "Any rating" })).toBeChecked();
    await userEvent.click(within(group).getByRole("radio", { name: "4.0 and up" }));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("reports the open now switch", async () => {
    const onChange = vi.fn();
    render(sidebar({ openNow: { value: false, onChange } }));
    await userEvent.click(screen.getByRole("switch", { name: "Open now" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("has a clear button only when something is filtered", async () => {
    const onClear = vi.fn();
    const { rerender } = render(sidebar({ onClear }));
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
    rerender(sidebar({ onClear, openNow: { value: true, onChange: () => {} } }));
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onClear).toHaveBeenCalled();
  });
});
