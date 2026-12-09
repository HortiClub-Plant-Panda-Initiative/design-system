import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  Checkbox,
  Field,
  IconButton,
  Input,
  Link,
  QuantityStepper,
  Radio,
  RadioGroup,
  RadioTile,
  SearchBar,
  Select,
  Switch,
  Textarea,
} from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Button and IconButton", () => {
  it("shows dots and announces busy while loading, and ignores clicks", async () => {
    const onClick = vi.fn();
    const { container } = render(
      <Button loading onClick={onClick}>
        Place order
      </Button>,
    );
    const b = screen.getByRole("button", { name: /place order/i });
    expect(b).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector(".np-dots")).not.toBeNull();
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("IconButton needs and uses an accessible name", async () => {
    const { container } = render(<IconButton label="Open cart">
        <svg aria-hidden="true" />
      </IconButton>);
    expect(screen.getByRole("button", { name: "Open cart" })).toHaveClass("np-button--icon");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Link", () => {
  it("is an anchor with the link class and passes axe", async () => {
    const { container } = render(<Link href="/plants">All plants</Link>);
    expect(screen.getByRole("link", { name: "All plants" })).toHaveClass("np-link");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Field with Input and Textarea", () => {
  it("joins label, help and error to the control", async () => {
    const { container } = render(
      <Field label="Phone number" help="We call only about your order" error="Enter 11 digits, like 03001234567">
        <Input name="phone" />
      </Field>,
    );
    const input = screen.getByLabelText("Phone number");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const described = input.getAttribute("aria-describedby") ?? "";
    expect(described.split(" ")).toHaveLength(2);
    expect(container.querySelector(`#${CSS.escape(described.split(" ")[0] ?? "")}`)).toHaveTextContent("Enter 11 digits");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("is valid with no error and marks optional fields in words", async () => {
    const { container } = render(
      <Field label="Delivery note" optional>
        <Textarea name="note" />
      </Field>,
    );
    expect(screen.getByLabelText(/Delivery note/)).not.toHaveAttribute("aria-invalid");
    expect(screen.getByText("Optional")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("takes typing", async () => {
    render(
      <Field label="Name">
        <Input />
      </Field>,
    );
    await userEvent.type(screen.getByLabelText("Name"), "Ayesha");
    expect(screen.getByLabelText("Name")).toHaveValue("Ayesha");
  });
});

describe("SearchBar", () => {
  it("clears with the key and searches on Enter", async () => {
    const onSearch = vi.fn();
    const { container } = render(<SearchBar onSearch={onSearch} />);
    const box = screen.getByRole("searchbox", { name: "Search" });
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    await userEvent.type(box, "rose{Enter}");
    expect(onSearch).toHaveBeenCalledWith("rose");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(box).toHaveValue("");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Select", () => {
  const options = [
    { value: "lhr", label: "Lahore" },
    { value: "fsd", label: "Faisalabad" },
    { value: "khi", label: "Karachi", disabled: true },
  ];

  it("opens with the keyboard, picks an option and reports it", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Field label="City">
        <Select options={options} onValueChange={onValueChange} />
      </Field>,
    );
    const trigger = screen.getByRole("combobox", { name: "City" });
    expect(await a11yProblems(container)).toEqual([]);
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const option = await screen.findByRole("option", { name: "Faisalabad" });
    await userEvent.click(option);
    expect(onValueChange).toHaveBeenCalledWith("fsd");
    await waitFor(() => expect(trigger).toHaveTextContent("Faisalabad"));
  });

  it("shows the placeholder and keeps disabled options out of reach", async () => {
    render(<Select options={options} placeholder="Choose a city" aria-label="City" />);
    const trigger = screen.getByRole("combobox", { name: "City" });
    expect(trigger).toHaveTextContent("Choose a city");
    await userEvent.click(trigger);
    expect(await screen.findByRole("option", { name: "Karachi" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("Checkbox", () => {
  it("toggles with the mouse and the space key", async () => {
    const onCheckedChange = vi.fn();
    const { container } = render(<Checkbox label="Leave at the gate" description="The rider will not ring" onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: /leave at the gate/i });
    expect(box).toHaveAttribute("aria-checked", "false");
    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    box.focus();
    await userEvent.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("clicking the label toggles it too", async () => {
    render(<Checkbox label="Remember me" />);
    await userEvent.click(screen.getByText("Remember me"));
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
  });

  it("can show a mixed state", () => {
    render(<Checkbox label="All plants" checked="indeterminate" />);
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "mixed");
  });
});

describe("RadioGroup, Radio and RadioTile", () => {
  it("moves with arrow keys and selects one", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <RadioGroup aria-label="Delivery speed" defaultValue="standard" onValueChange={onValueChange}>
        <Radio value="standard" label="Standard" description="2 to 3 days" />
        <Radio value="fast" label="Next day" />
      </RadioGroup>,
    );
    const standard = screen.getByRole("radio", { name: /standard/i });
    expect(standard).toBeChecked();
    standard.focus();
    // Hold the key until Radix has moved focus (it does that on the next tick), as a real key press lasts longer.
    await userEvent.keyboard("{ArrowDown>}");
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith("fast"));
    await userEvent.keyboard("{/ArrowDown}");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("tiles behave as radios and show a tick when chosen", async () => {
    function Demo() {
      const [v, setV] = useState("cod");
      return (
        <RadioGroup aria-label="How to pay" value={v} onValueChange={setV}>
          <RadioTile value="cod" title="Cash on delivery" description="Pay the rider" aside="PKR 0" />
          <RadioTile value="card" title="Card" />
        </RadioGroup>
      );
    }
    const { container } = render(<Demo />);
    expect(screen.getByRole("radio", { name: /cash on delivery/i })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Card" }));
    expect(screen.getByRole("radio", { name: "Card" })).toBeChecked();
    expect(container.querySelectorAll(".np-tile__tick")).toHaveLength(1);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Switch", () => {
  it("is a switch with its label, toggled by click and space", async () => {
    const onCheckedChange = vi.fn();
    const { container } = render(<Switch label="Order updates" description="Messages when your order moves" onCheckedChange={onCheckedChange} />);
    const s = screen.getByRole("switch", { name: /order updates/i });
    await userEvent.click(s);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    s.focus();
    await userEvent.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("QuantityStepper", () => {
  it("steps within its limits and disables the ends", async () => {
    const onValueChange = vi.fn();
    const { container } = render(<QuantityStepper label="Money plant quantity" defaultValue={1} min={1} max={3} onValueChange={onValueChange} />);
    const minus = screen.getByRole("button", { name: "Decrease money plant quantity" });
    const plus = screen.getByRole("button", { name: "Increase money plant quantity" });
    expect(minus).toBeDisabled();
    await userEvent.click(plus);
    await userEvent.click(plus);
    expect(screen.getByRole("status")).toHaveTextContent("3");
    expect(plus).toBeDisabled();
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual([2, 3]);
    await userEvent.click(minus);
    expect(screen.getByRole("status")).toHaveTextContent("2");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("can be controlled from outside", async () => {
    function Demo() {
      const [n, setN] = useState(5);
      return <QuantityStepper value={n} onValueChange={setN} />;
    }
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: /increase/i }));
    expect(screen.getByRole("status")).toHaveTextContent("6");
  });
});
