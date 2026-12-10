import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { LocationSearch, type LocationSuggestion } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const places: LocationSuggestion[] = [
  { id: "g1", label: "Gulberg", description: "Lahore" },
  { id: "g2", label: "Gulshan-e-Ravi", description: "Lahore" },
  { id: "g3", label: "Gulistan Colony", description: "Faisalabad" },
];

function Box({ items = places, loading = false, onSelect = () => undefined }: { items?: LocationSuggestion[]; loading?: boolean; onSelect?: (s: LocationSuggestion) => void }) {
  const [value, setValue] = useState("");
  return <LocationSearch value={value} onValueChange={setValue} suggestions={items} loading={loading} onSelect={onSelect} />;
}

describe("LocationSearch", () => {
  it("lists suggestions while typing and picks one with the arrow keys and Enter", async () => {
    const onSelect = vi.fn();
    const { container } = render(<Box onSelect={onSelect} />);
    const box = screen.getByRole("combobox", { name: "Search for your address" });
    expect(box).toHaveAttribute("aria-expanded", "false");
    await userEvent.type(box, "gul");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option")).toHaveLength(3);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(box).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[1]!.id);
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(places[1]);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("picks a suggestion with a click and closes on Escape", async () => {
    const onSelect = vi.fn();
    render(<Box onSelect={onSelect} />);
    const box = screen.getByRole("combobox");
    await userEvent.type(box, "gul");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    await userEvent.type(box, "b");
    await userEvent.click(screen.getByRole("option", { name: /Gulistan Colony/ }));
    expect(onSelect).toHaveBeenCalledWith(places[2]);
  });

  it("says it is searching while suggestions load", async () => {
    render(<Box items={[]} loading />);
    await userEvent.type(screen.getByRole("combobox"), "gul");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getAllByText("Searching").length).toBeGreaterThan(0);
  });

  it("says when nothing matches and what to do next", async () => {
    render(<Box items={[]} />);
    await userEvent.type(screen.getByRole("combobox"), "zzz");
    expect(screen.getAllByText("No places found. Check the spelling or drop a pin on the map.").length).toBeGreaterThan(0);
  });
});
