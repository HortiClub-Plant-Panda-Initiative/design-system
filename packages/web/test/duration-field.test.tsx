import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DurationField, durationWords } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("durationWords", () => {
  it("writes plain words for each mode", () => {
    expect(durationWords(5400)).toBe("1 hour 30 minutes");
    expect(durationWords(0)).toBe("0 minutes");
    expect(durationWords(135, "minutes-seconds")).toBe("2 minutes 15 seconds");
    expect(durationWords(7 * 86400, "days")).toBe("7 days");
    expect(durationWords(86400, "days")).toBe("1 day");
  });
});

describe("DurationField", () => {
  it("shows hours and minutes as two named dropdowns", () => {
    render(<DurationField aria-label="Ready time" value={5400} onValueChange={() => {}} />);
    expect(screen.getByRole("group", { name: "Ready time" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Ready time, hours" })).toHaveTextContent("1 hour");
    expect(screen.getByRole("combobox", { name: "Ready time, minutes" })).toHaveTextContent("30 minutes");
  });

  it("changes minutes and keeps the hours, in whole seconds", async () => {
    const onValueChange = vi.fn();
    render(<DurationField aria-label="Ready time" value={5400} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Ready time, minutes" }));
    await userEvent.click(await screen.findByRole("option", { name: "45 minutes" }));
    expect(onValueChange).toHaveBeenCalledWith(3600 + 45 * 60);
  });

  it("works in minutes and seconds with 15 second steps", async () => {
    const onValueChange = vi.fn();
    render(<DurationField aria-label="Offer time" parts="minutes-seconds" value={120} onValueChange={onValueChange} />);
    expect(screen.getByRole("combobox", { name: "Offer time, minutes" })).toHaveTextContent("2 minutes");
    await userEvent.click(screen.getByRole("combobox", { name: "Offer time, seconds" }));
    expect(await screen.findAllByRole("option")).toHaveLength(4);
    await userEvent.click(screen.getByRole("option", { name: "30 seconds" }));
    expect(onValueChange).toHaveBeenCalledWith(150);
  });

  it("shows a stored value that is off the step instead of hiding it", () => {
    render(<DurationField aria-label="Ready time" value={3600 + 7 * 60} onValueChange={() => {}} />);
    expect(screen.getByRole("combobox", { name: "Ready time, minutes" })).toHaveTextContent("7 minutes");
  });

  it("uses one dropdown for whole days", async () => {
    const onValueChange = vi.fn();
    render(<DurationField aria-label="Hold time" parts="days" value={5 * 86400} onValueChange={onValueChange} />);
    expect(screen.getAllByRole("combobox")).toHaveLength(1);
    await userEvent.click(screen.getByRole("combobox", { name: "Hold time" }));
    await userEvent.click(await screen.findByRole("option", { name: "7 days" }));
    expect(onValueChange).toHaveBeenCalledWith(7 * 86400);
  });

  it("has no accessibility problems", async () => {
    const { container } = render(<DurationField aria-label="Ready time" value={0} onValueChange={() => {}} />);
    expect(await a11yProblems(container)).toEqual([]);
  });
});
