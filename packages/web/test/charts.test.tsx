import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { BarChart, LineChart, Sparkline, niceTicks } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const thisWeek = { label: "This week", values: [12, 18, 9, 24, 30, 41, 27] };
const lastWeek = { label: "Last week", values: [10, 14, 11, 20, 22, 35, 25] };

describe("niceTicks", () => {
  it("starts at zero and ends at or above the largest value", () => {
    for (const max of [1, 7, 41, 130, 999, 12500, 0.8]) {
      const ticks = niceTicks(max);
      expect(ticks[0]).toBe(0);
      expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(max);
    }
  });
  it("uses round steps", () => {
    expect(niceTicks(41)).toEqual([0, 10, 20, 30, 40, 50]);
    expect(niceTicks(12500)).toEqual([0, 2500, 5000, 7500, 10000, 12500]);
    expect(niceTicks(30)).toEqual([0, 10, 20, 30]);
  });
  it("copes with empty or zero data", () => {
    expect(niceTicks(0)).toEqual([0, 1]);
    expect(niceTicks(-3)).toEqual([0, 1]);
  });
});

describe("BarChart", () => {
  it("is a figure named by its visible title", () => {
    render(<BarChart title="Orders per day" categories={days} series={[thisWeek]} />);
    expect(screen.getByRole("figure", { name: "Orders per day" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Orders per day" })).toBeInTheDocument();
  });

  it("gives the picture a text summary with the highest value", () => {
    render(<BarChart title="Orders per day" categories={days} series={[thisWeek]} />);
    const img = screen.getByRole("img");
    expect(img).toHaveAccessibleName(/Orders per day\..*Highest: 41, This week, Sat\..*View as table/);
  });

  it("shows no legend for one series and a legend for two", () => {
    const { rerender } = render(<BarChart title="Orders" categories={days} series={[thisWeek]} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    rerender(<BarChart title="Orders" categories={days} series={[thisWeek, lastWeek]} />);
    expect(within(screen.getByRole("list")).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["This week", "Last week"]);
  });

  it("draws one bar per value and names only the tallest", () => {
    const { container } = render(<BarChart title="Orders" categories={days} series={[thisWeek]} />);
    expect(container.querySelectorAll(".np-chart__bar")).toHaveLength(7);
    const values = container.querySelectorAll(".np-chart__value");
    expect(values).toHaveLength(1);
    expect(values[0]).toHaveTextContent("41");
  });

  it("paints the first two series with the brand pair and the third from the standard set", () => {
    const { container } = render(<BarChart title="Orders" categories={["A"]} series={[{ label: "One", values: [1] }, { label: "Two", values: [2] }, { label: "Three", values: [3] }]} />);
    const classes = [...container.querySelectorAll(".np-chart__bar")].map((b) => b.getAttribute("class"));
    expect(classes[0]).toContain("np-chart__series--1");
    expect(classes[1]).toContain("np-chart__series--2");
    expect(classes[2]).toContain("np-chart__series--3");
  });

  it("caps the series at eight", () => {
    const many = Array.from({ length: 11 }, (_, i) => ({ label: `S${i + 1}`, values: [i + 1] }));
    render(<BarChart title="Many" categories={["A"]} series={many} />);
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(8);
  });

  it("shows a tooltip with every series when a column is hovered, and hides it on leave", () => {
    const { container } = render(<BarChart title="Orders" categories={days} series={[thisWeek, lastWeek]} />);
    expect(container.querySelector(".np-chart__tooltip")).toBeNull();
    const hits = container.querySelectorAll(".np-chart__hit");
    fireEvent.pointerEnter(hits[5]!);
    const tip = container.querySelector<HTMLElement>(".np-chart__tooltip")!;
    expect(tip).toHaveTextContent("Sat");
    expect(tip).toHaveTextContent("This week");
    expect(tip).toHaveTextContent("41");
    expect(tip).toHaveTextContent("Last week");
    expect(tip).toHaveTextContent("35");
    fireEvent.pointerLeave(container.querySelector(".np-chart__frame")!);
    expect(container.querySelector(".np-chart__tooltip")).toBeNull();
  });

  it("formats numbers with the function you pass", () => {
    render(<BarChart title="Sales" categories={["A", "B"]} series={[{ label: "Sales", values: [1200, 3400] }]} formatValue={(n) => `PKR ${n.toLocaleString("en-US")}`} />);
    expect(screen.getByRole("img")).toHaveAccessibleName(/Highest: PKR 3,400/);
  });

  it("switches to a table that lists every value, and back", async () => {
    const user = userEvent.setup();
    const { container } = render(<BarChart title="Orders per day" categories={days} series={[thisWeek, lastWeek]} />);
    const toggle = screen.getByRole("button", { name: "View as table" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await user.click(toggle);
    const table = screen.getByRole("table", { name: "Orders per day" });
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Category", "This week", "Last week"]);
    expect(within(table).getAllByRole("row")).toHaveLength(8);
    expect(within(table).getByRole("row", { name: /Sat\s*41\s*35/ })).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
    const back = screen.getByRole("button", { name: "View as chart" });
    expect(back).toHaveAttribute("aria-pressed", "true");
    await user.click(back);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("makes the table region keyboard reachable", async () => {
    const user = userEvent.setup();
    render(<BarChart title="Orders" categories={days} series={[thisWeek]} />);
    await user.click(screen.getByRole("button", { name: "View as table" }));
    expect(screen.getByRole("region", { name: "Orders" })).toHaveAttribute("tabindex", "0");
  });

  it("takes its own labels", () => {
    render(<BarChart title="Orders" categories={days} series={[thisWeek]} labels={{ viewTable: "Dekhein jadwal" }} />);
    expect(screen.getByRole("button", { name: "Dekhein jadwal" })).toBeInTheDocument();
  });

  it("has no accessibility problems", async () => {
    const { container } = render(<BarChart title="Orders per day" description="Last 7 days" categories={days} series={[thisWeek, lastWeek]} />);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("LineChart", () => {
  it("draws one line per series with an end dot each", () => {
    const { container } = render(<LineChart title="Revenue" categories={days} series={[thisWeek, lastWeek]} />);
    expect(container.querySelectorAll(".np-chart__line")).toHaveLength(2);
    expect(container.querySelectorAll(".np-chart__dot")).toHaveLength(2);
    expect(container.querySelector(".np-chart__area")).toBeNull();
  });

  it("names the last value and shades under the line when there is one series", () => {
    const { container } = render(<LineChart title="Revenue" categories={days} series={[thisWeek]} />);
    expect(container.querySelector(".np-chart__area")).not.toBeNull();
    expect(container.querySelector(".np-chart__value")).toHaveTextContent("27");
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("moves the dots, crosshair and tooltip to the point under the pointer", () => {
    const { container } = render(<LineChart title="Revenue" categories={days} series={[thisWeek, lastWeek]} />);
    const svg = container.querySelector("svg")!;
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, right: 480, bottom: 240, width: 480, height: 240, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.pointerMove(svg, { clientX: 470 });
    expect(container.querySelector(".np-chart__crosshair")).not.toBeNull();
    expect(container.querySelector(".np-chart__tooltip")).toHaveTextContent("Sun");
    fireEvent.pointerMove(svg, { clientX: 0 });
    expect(container.querySelector(".np-chart__tooltip")).toHaveTextContent("Mon");
    fireEvent.pointerLeave(container.querySelector(".np-chart__frame")!);
    expect(container.querySelector(".np-chart__tooltip")).toBeNull();
  });

  it("copes with one point", () => {
    const { container } = render(<LineChart title="One" categories={["Mon"]} series={[{ label: "A", values: [5] }]} />);
    expect(container.querySelectorAll(".np-chart__dot")).toHaveLength(1);
  });

  it("offers the table view", async () => {
    const user = userEvent.setup();
    render(<LineChart title="Revenue" categories={days} series={[thisWeek]} />);
    await user.click(screen.getByRole("button", { name: "View as table" }));
    expect(screen.getByRole("table", { name: "Revenue" })).toBeInTheDocument();
  });

  it("has no accessibility problems", async () => {
    const { container } = render(<LineChart title="Revenue" categories={days} series={[thisWeek, lastWeek]} />);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Sparkline", () => {
  it("is a named picture with a line and one end dot", () => {
    const { container } = render(<Sparkline label="Orders over the last 12 days" values={[3, 5, 4, 8, 7, 9, 12, 10, 11, 14, 13, 16]} />);
    expect(screen.getByRole("img", { name: "Orders over the last 12 days" })).toBeInTheDocument();
    expect(container.querySelectorAll(".np-sparkline__line")).toHaveLength(1);
    expect(container.querySelectorAll("circle")).toHaveLength(1);
  });

  it("copes with a flat line and a single value", () => {
    const { container, rerender } = render(<Sparkline label="Flat" values={[4, 4, 4]} />);
    expect(container.querySelector(".np-sparkline__line")?.getAttribute("d")).not.toMatch(/NaN/);
    rerender(<Sparkline label="One" values={[4]} />);
    expect(container.querySelector(".np-sparkline__line")?.getAttribute("d")).not.toMatch(/NaN/);
  });
});

describe("measuring the space", () => {
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
  const OriginalObserver = globalThis.ResizeObserver;
  afterEach(() => {
    if (original) Object.defineProperty(HTMLElement.prototype, "clientWidth", original);
    globalThis.ResizeObserver = OriginalObserver;
  });

  it("draws every chart at the width of the space it sits in, and follows when that changes", () => {
    Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => 300 });
    const callbacks: ((width: number) => void)[] = [];
    globalThis.ResizeObserver = class {
      constructor(cb: ResizeObserverCallback) {
        callbacks.push((width) => act(() => cb([{ contentRect: { width } } as ResizeObserverEntry], this as unknown as ResizeObserver)));
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;

    const { container } = render(
      <>
        <BarChart title="Bars" categories={days} series={[thisWeek]} />
        <LineChart title="Lines" categories={days} series={[thisWeek]} />
        <Sparkline label="Trend" values={[1, 2, 3]} />
      </>,
    );
    const widths = () => [...container.querySelectorAll("svg")].map((s) => s.getAttribute("width"));
    expect(widths()).toEqual(["300", "300", "300"]);
    expect(callbacks).toHaveLength(3);
    callbacks.forEach((notify) => notify(220));
    expect(widths().every((w) => w === "220")).toBe(true);
  });
});
