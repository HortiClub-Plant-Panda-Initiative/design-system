import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReviewCard, starSpreadTotal, StarSpread } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("ReviewCard", () => {
  it("shows the name, stars, date and text", async () => {
    const { container } = render(<ReviewCard name="Ayesha K." rating={4} date="2026-11-28" text="The monstera arrived healthy and well packed." />);
    expect(screen.getByText("Ayesha K.")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Rated 4\.0 out of 5/ })).toBeInTheDocument();
    expect(screen.getByText("28 Nov 2026")).toBeInTheDocument();
    expect(screen.getByRole("time")).toHaveAttribute("datetime", "2026-11-28");
    expect(screen.getByText("The monstera arrived healthy and well packed.")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("leaves the text out when the review has none", () => {
    render(<ReviewCard name="Bilal" rating={5} date="2026-11-01" />);
    expect(screen.getByText("Bilal")).toBeInTheDocument();
    expect(screen.queryByText("undefined")).toBeNull();
  });
});

describe("StarSpread", () => {
  const counts = { 5: 60, 4: 25, 3: 10, 2: 3, 1: 2 };

  it("adds up the counts", () => {
    expect(starSpreadTotal(counts)).toBe(100);
    expect(starSpreadTotal({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 })).toBe(0);
  });

  it("shows one bar per star with its count and share, and the average", async () => {
    const { container } = render(<StarSpread counts={counts} />);
    expect(screen.getByText("4.4")).toBeInTheDocument();
    expect(screen.getByText("100 reviews")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Reviews by stars" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(5);
    expect(items[0]).toHaveTextContent("5 stars");
    expect(items[0]).toHaveTextContent("60");
    expect(within(items[0]!).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("says there are no reviews yet when nothing is counted", () => {
    render(<StarSpread counts={{ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }} />);
    expect(screen.getByText("No reviews yet")).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });
});
