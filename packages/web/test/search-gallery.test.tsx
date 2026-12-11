import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Gallery, SearchBar, type SearchSuggestion } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const suggestions: SearchSuggestion[] = [
  { id: "p1", label: "Monstera Deliciosa", description: "Green Pakistan Nursery", href: "/nurseries/green/monstera", group: "Plants" },
  { id: "p2", label: "Money plant", href: "/nurseries/green/money", group: "Plants" },
  { id: "n1", label: "Green Pakistan Nursery", href: "/nurseries/green", group: "Nurseries" },
];

function Searching({ items = suggestions, loading = false, onSelect, onSearch }: { items?: SearchSuggestion[]; loading?: boolean; onSelect?: (s: SearchSuggestion) => void; onSearch?: (v: string) => void }) {
  const [value, setValue] = useState("");
  return <SearchBar value={value} onValueChange={setValue} suggestions={items} suggestionsLoading={loading} onSuggestionSelect={onSelect} onSearch={onSearch ?? (() => undefined)} />;
}

describe("SearchBar suggestions", () => {
  it("stays a plain field until the person types enough, then lists matches under headings", async () => {
    const { container } = render(<Searching />);
    const box = screen.getByRole("combobox", { name: "Search" });
    expect(box).toHaveAttribute("aria-expanded", "false");
    await userEvent.type(box, "m");
    expect(screen.queryByRole("listbox")).toBeNull();
    await userEvent.type(box, "o");
    expect(screen.getByRole("listbox", { name: "Suggestions" })).toBeInTheDocument();
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option")).toHaveLength(4); // three matches and "See all results"
    expect(screen.getByRole("group", { name: "Plants" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("3 suggestions");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("moves with the arrow keys and opens the chosen suggestion with Enter", async () => {
    const onSelect = vi.fn();
    render(<Searching onSelect={onSelect} />);
    const box = screen.getByRole("combobox");
    await userEvent.type(box, "mon");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(box.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: /Money plant/ }).id);
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(suggestions[1]);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("closes with Escape and searches everything from the last row", async () => {
    const onSearch = vi.fn();
    render(<Searching onSearch={onSearch} />);
    const box = screen.getByRole("combobox");
    await userEvent.type(box, "mon");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("option", { name: /See all results for/ }));
    expect(onSearch).toHaveBeenCalledWith("mon");
  });

  it("says when it is searching and when nothing matches", async () => {
    const { rerender, container } = render(<SearchBar suggestions={[]} suggestionsLoading onSearch={() => undefined} />);
    await userEvent.type(screen.getByRole("combobox"), "xyz");
    expect(screen.getAllByText("Searching").length).toBeGreaterThan(0);
    rerender(<SearchBar suggestions={[]} onSearch={() => undefined} />);
    expect(screen.getAllByText("No matches").length).toBeGreaterThan(0);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("is a taller field for a hero when asked for the large size", () => {
    const { container, rerender } = render(<SearchBar />);
    expect(container.querySelector(".np-search")).not.toHaveClass("np-search--large");
    rerender(<SearchBar size="large" />);
    expect(container.querySelector(".np-search")).toHaveClass("np-search--large");
  });

  it("is still the same plain search field when no suggestions are passed", () => {
    render(<SearchBar />);
    expect(screen.getByRole("searchbox", { name: "Search" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).toBeNull();
  });
});

describe("Gallery", () => {
  const items = [
    { src: "/a.jpg", alt: "Monstera, whole plant" },
    { src: "/b.jpg", alt: "Monstera, leaf close up" },
    { src: "/c.mp4", alt: "Monstera in bloom", type: "video" as const },
  ];

  it("shows a magnified view while the mouse is over the photo and hides it when it leaves", async () => {
    const { container } = render(<Gallery items={items} label="Photos of Monstera" />);
    const stage = container.querySelector(".np-gallery__stage") as HTMLElement;
    expect(container.querySelector(".np-gallery__zoom")).toBeNull();
    await userEvent.hover(stage);
    await userEvent.pointer({ target: stage, coords: { clientX: 5, clientY: 5 } });
    expect(container.querySelector(".np-gallery__zoom")).not.toBeNull();
    await userEvent.unhover(stage);
    expect(container.querySelector(".np-gallery__zoom")).toBeNull();
  });

  it("shows the first photo first and moves with the arrows and the small photos", async () => {
    const { container } = render(<Gallery items={items} label="Photos of Monstera" />);
    expect(screen.getByRole("img", { name: "Monstera, whole plant" })).toHaveAttribute("fetchpriority", "high");
    await userEvent.click(screen.getByRole("button", { name: "Next photo" }));
    expect(screen.getByRole("img", { name: "Monstera, leaf close up" })).toHaveAttribute("loading", "lazy");
    expect(screen.getByRole("button", { name: "Show photo 2 of 3" })).toHaveAttribute("aria-current", "true");
    await userEvent.click(screen.getByRole("button", { name: "Show video 3 of 3" }));
    expect(screen.getByLabelText("Monstera in bloom").tagName).toBe("VIDEO");
    expect(screen.getByLabelText("Monstera in bloom")).not.toHaveAttribute("autoplay");
    await userEvent.click(screen.getByRole("button", { name: "Next photo" }));
    expect(screen.getByRole("img", { name: "Monstera, whole plant" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("uses the small copy for the row of small photos when there is one", () => {
    const { container } = render(<Gallery items={[{ src: "/big-a.jpg", thumbSrc: "/small-a.jpg", alt: "A" }, { src: "/big-b.jpg", alt: "B" }]} label="Photos" />);
    const thumbs = [...container.querySelectorAll(".np-gallery__thumb img")].map((img) => img.getAttribute("src"));
    expect(thumbs).toEqual(["/small-a.jpg", "/big-b.jpg"]);
  });

  it("has no arrows or small photos for a single photo, and a quiet box for none", async () => {
    const { rerender, container } = render(<Gallery items={items.slice(0, 1)} label="Photos" />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<Gallery items={[]} label="Photos" />);
    expect(screen.getByText("No photo yet")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });
});
