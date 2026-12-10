import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { missingRequiredOptions, OptionGroup, type OptionGroupData } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const pot: OptionGroupData = {
  id: "pot",
  title: "Pot",
  required: true,
  type: "single",
  options: [
    { value: "none", label: "No pot" },
    { value: "clay", label: "Clay pot", price: 350 },
    { value: "ceramic", label: "Ceramic pot", price: 900 },
  ],
};
const extras: OptionGroupData = {
  id: "extras",
  title: "Extras",
  type: "multiple",
  options: [
    { value: "soil", label: "Potting soil", price: 200 },
    { value: "feed", label: "Plant food", price: 150 },
  ],
};

describe("missingRequiredOptions", () => {
  it("lists the required groups with nothing chosen, so Add stays off", () => {
    expect(missingRequiredOptions([pot, extras], {})).toEqual(["pot"]);
    expect(missingRequiredOptions([pot, extras], { pot: ["clay"] })).toEqual([]);
    expect(missingRequiredOptions([pot, extras], { pot: [] })).toEqual(["pot"]);
  });
});

describe("OptionGroup single choice", () => {
  it("is a named radio group marked required, with the price each option adds", async () => {
    const { container } = render(<OptionGroup group={pot} value={[]} onChange={() => {}} />);
    const group = screen.getByRole("radiogroup", { name: /Pot/ });
    expect(group).toHaveAttribute("aria-required", "true");
    expect(screen.getByText("Required")).toBeInTheDocument();
    expect(screen.getByText("+ PKR 350")).toBeInTheDocument();
    expect(screen.queryByText(/No pot.*PKR/)).toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("reports the chosen option", async () => {
    const onChange = vi.fn();
    render(<OptionGroup group={pot} value={[]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: /Clay pot/ }));
    expect(onChange).toHaveBeenCalledWith(["clay"]);
  });
});

describe("OptionGroup multiple choice", () => {
  function Extras() {
    const [v, setV] = useState<string[]>([]);
    return <OptionGroup group={extras} value={v} onChange={setV} />;
  }
  it("lets several be chosen and says optional", async () => {
    render(<Extras />);
    expect(screen.getByText("Optional")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: /Potting soil/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: /Plant food/ }));
    expect(screen.getByRole("checkbox", { name: /Potting soil/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Plant food/ })).toBeChecked();
  });
});

describe("OptionGroup error", () => {
  it("shows the error with the group and points the group at it", async () => {
    const { container } = render(<OptionGroup group={pot} value={[]} onChange={() => {}} error="Choose a pot to continue." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a pot to continue.");
    expect(screen.getByRole("radiogroup", { name: /Pot/ })).toHaveAttribute("aria-invalid", "true");
    expect(await a11yProblems(container)).toEqual([]);
  });
});
