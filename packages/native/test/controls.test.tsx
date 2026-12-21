import { fireEvent, render, screen, within } from "@testing-library/react";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button, Checkbox, Chip, ChipGroup, ChipGroupItem, Field, HapticsProvider, IconButton, Icon, Input, Form, NpThemeProvider, PasswordInput, ThemeModePicker, QuantityStepper, Radio, RadioGroup, RadioTile, SearchBar, Switch, Textarea } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const press = (el: HTMLElement) => fireEvent.click(el);

describe("IconButton", () => {
  it("is a button named by its label and presses", () => {
    const onPress = vi.fn();
    render(
      <IconButton label="Add one" onPress={onPress}>
        <Icon icon={Plus} />
      </IconButton>,
    );
    press(screen.getByRole("button", { name: "Add one" }));
    expect(onPress).toHaveBeenCalledOnce();
  });

  it("does not press while disabled", () => {
    const onPress = vi.fn();
    render(
      <IconButton label="Add one" disabled onPress={onPress}>
        <Icon icon={Plus} />
      </IconButton>,
    );
    press(screen.getByRole("button", { name: "Add one" }));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Add one" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("Field and Input", () => {
  it("names the input after the label", () => {
    render(
      <Field label="Phone number" help="We call only about your order.">
        <Input />
      </Field>,
    );
    expect(screen.getByLabelText("Phone number")).toBeInTheDocument();
    expect(screen.getByText("We call only about your order.")).toBeInTheDocument();
  });

  it("shows an error with an icon and announces it, and marks the input invalid", () => {
    const { container } = render(
      <Field label="Phone number" error="Enter 11 digits, for example 0300 1234567.">
        <Input />
      </Field>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Enter 11 digits");
    expect(screen.getByLabelText("Phone number")).toHaveAttribute("aria-invalid", "true");
    expect(within(screen.getByRole("alert")).getByText("Enter 11 digits, for example 0300 1234567.")).toBeInTheDocument();
    expect(container.querySelector("[role=alert] svg")).not.toBeNull();
  });

  it("marks a required field", () => {
    render(
      <Field label="Address" required>
        <Input />
      </Field>,
    );
    expect(screen.getByLabelText("Address")).toHaveAttribute("aria-required", "true");
  });

  it("types text", () => {
    const onChangeText = vi.fn();
    render(
      <Field label="Name">
        <Input onChangeText={onChangeText} />
      </Field>,
    );
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ayesha" } });
    expect(onChangeText).toHaveBeenCalledWith("Ayesha");
  });

  it("Textarea is multi-line", () => {
    render(
      <Field label="Note for the rider">
        <Textarea />
      </Field>,
    );
    expect(screen.getByLabelText("Note for the rider").tagName).toBe("TEXTAREA");
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <>
        <Field label="Phone number" error="Enter 11 digits.">
          <Input />
        </Field>
        <Field label="Name" help="As on your ID.">
          <Input />
        </Field>
      </>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("SearchBar", () => {
  it("clears and searches", () => {
    const onValueChange = vi.fn();
    const onSearch = vi.fn();
    const { rerender } = render(<SearchBar value="" onValueChange={onValueChange} onSearch={onSearch} />);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
    rerender(<SearchBar value="rose" onValueChange={onValueChange} onSearch={onSearch} />);
    press(screen.getByRole("button", { name: "Clear search" }));
    expect(onValueChange).toHaveBeenCalledWith("");
    fireEvent.keyDown(screen.getByLabelText("Search"), { key: "Enter", code: "Enter", keyCode: 13 });
    expect(onSearch).toHaveBeenCalledWith("rose");
  });

  it("is named Search", () => {
    render(<SearchBar value="" onValueChange={() => {}} placeholder="Search plants" />);
    expect(screen.getByLabelText("Search")).toHaveAttribute("placeholder", "Search plants");
  });
});

describe("Checkbox", () => {
  it("toggles and says its state", () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(<Checkbox checked={false} onCheckedChange={onCheckedChange} label="Gift wrap" />);
    const box = screen.getByRole("checkbox", { name: "Gift wrap" });
    expect(box).toHaveAttribute("aria-checked", "false");
    press(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    rerender(<Checkbox checked onCheckedChange={onCheckedChange} label="Gift wrap" />);
    expect(screen.getByRole("checkbox", { name: "Gift wrap" })).toHaveAttribute("aria-checked", "true");
  });

  it("can be mixed for a select-all box", () => {
    render(<Checkbox checked={false} indeterminate onCheckedChange={() => {}} label="Select all" />);
    expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "mixed");
  });

  it("buzzes a tap when changed", () => {
    const tap = vi.fn();
    render(
      <HapticsProvider adapter={{ tap, success: vi.fn(), warning: vi.fn() }}>
        <Checkbox checked={false} onCheckedChange={() => {}} label="Gift wrap" />
      </HapticsProvider>,
    );
    press(screen.getByRole("checkbox"));
    expect(tap).toHaveBeenCalledOnce();
  });
});

describe("RadioGroup", () => {
  function Group() {
    const [value, setValue] = useState<string | undefined>("morning");
    return (
      <RadioGroup label="Delivery slot" value={value} onValueChange={setValue}>
        <Radio value="morning" label="Morning" />
        <RadioTile value="evening" title="Evening" description="5 to 8 pm" />
      </RadioGroup>
    );
  }

  it("is a named group and moves the choice", () => {
    render(<Group />);
    expect(screen.getByRole("radiogroup", { name: "Delivery slot" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Morning" })).toHaveAttribute("aria-checked", "true");
    press(screen.getByRole("radio", { name: /Evening/ }));
    expect(screen.getByRole("radio", { name: /Evening/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Morning" })).toHaveAttribute("aria-checked", "false");
  });

  it("refuses a Radio outside a group", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Radio value="a" label="A" />)).toThrow(/RadioGroup/);
    spy.mockRestore();
  });
});

describe("Switch", () => {
  it("is a named switch that flips", () => {
    const onValueChange = vi.fn();
    render(<Switch value={false} onValueChange={onValueChange} label="Online" />);
    const sw = screen.getByRole("switch", { name: "Online" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    press(sw);
    expect(onValueChange).toHaveBeenCalledWith(true);
  });
});

describe("QuantityStepper", () => {
  it("steps within its limits", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<QuantityStepper value={2} onValueChange={onValueChange} min={1} max={3} label="Plant quantity" />);
    press(screen.getByRole("button", { name: "Increase plant quantity" }));
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    press(screen.getByRole("button", { name: "Decrease plant quantity" }));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    rerender(<QuantityStepper value={1} onValueChange={onValueChange} min={1} max={3} label="Plant quantity" />);
    expect(screen.getByRole("button", { name: "Decrease plant quantity" })).toHaveAttribute("aria-disabled", "true");
    rerender(<QuantityStepper value={3} onValueChange={onValueChange} min={1} max={3} label="Plant quantity" />);
    expect(screen.getByRole("button", { name: "Increase plant quantity" })).toHaveAttribute("aria-disabled", "true");
  });

  it("shows the number", () => {
    render(<QuantityStepper value={2} onValueChange={() => {}} label="Plant quantity" />);
    expect(within(screen.getByRole("group", { name: "Plant quantity" })).getByText("2")).toBeInTheDocument();
  });
});

describe("Chip and ChipGroup", () => {
  it("a lone chip is a toggle button", () => {
    const onPress = vi.fn();
    render(
      <Chip selected onPress={onPress}>
        In stock only
      </Chip>,
    );
    const chip = screen.getByRole("button", { name: "In stock only" });
    expect(chip).toHaveAttribute("aria-pressed", "true");
    press(chip);
    expect(onPress).toHaveBeenCalledOnce();
  });

  it("a single group chooses one, like radio buttons", () => {
    function Single() {
      const [v, setV] = useState<string | undefined>("6");
      return (
        <ChipGroup label="Pot size" value={v} onValueChange={setV}>
          <ChipGroupItem value="4">4 in</ChipGroupItem>
          <ChipGroupItem value="6">6 in</ChipGroupItem>
        </ChipGroup>
      );
    }
    render(<Single />);
    expect(screen.getByRole("radiogroup", { name: "Pot size" })).toBeInTheDocument();
    press(screen.getByRole("radio", { name: "4 in" }));
    expect(screen.getByRole("radio", { name: "4 in" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "6 in" })).toHaveAttribute("aria-checked", "false");
    press(screen.getByRole("radio", { name: "4 in" }));
    expect(screen.getByRole("radio", { name: "4 in" })).toHaveAttribute("aria-checked", "true");
  });

  it("a multiple group chooses several and can clear each", () => {
    function Multi() {
      const [v, setV] = useState<string[]>(["indoor"]);
      return (
        <ChipGroup type="multiple" label="Plant filters" value={v} onValueChange={setV}>
          <ChipGroupItem value="indoor">Indoor</ChipGroupItem>
          <ChipGroupItem value="pet">Pet safe</ChipGroupItem>
        </ChipGroup>
      );
    }
    render(<Multi />);
    press(screen.getByRole("checkbox", { name: "Pet safe" }));
    expect(screen.getByRole("checkbox", { name: "Pet safe" })).toHaveAttribute("aria-checked", "true");
    press(screen.getByRole("checkbox", { name: "Indoor" }));
    expect(screen.getByRole("checkbox", { name: "Indoor" })).toHaveAttribute("aria-checked", "false");
  });

  it("a clearable single group lets the chosen chip be chosen off", () => {
    function Clearable() {
      const [v, setV] = useState<string | undefined>("a");
      return (
        <ChipGroup label="Filter" clearable value={v} onValueChange={setV}>
          <ChipGroupItem value="a">A</ChipGroupItem>
        </ChipGroup>
      );
    }
    render(<Clearable />);
    press(screen.getByRole("radio", { name: "A" }));
    expect(screen.getByRole("radio", { name: "A" })).toHaveAttribute("aria-checked", "false");
  });

  it("a scrolling group still lists its chips", () => {
    render(
      <ChipGroup scroll label="Categories" value="indoor" onValueChange={() => {}}>
        <ChipGroupItem value="indoor">Indoor</ChipGroupItem>
        <ChipGroupItem value="outdoor">Outdoor</ChipGroupItem>
      </ChipGroup>,
    );
    expect(screen.getAllByRole("radio")).toHaveLength(2);
  });

  it("an item outside a group is refused", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ChipGroupItem value="a">A</ChipGroupItem>)).toThrow(/ChipGroup/);
    spy.mockRestore();
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <>
        <Checkbox checked onCheckedChange={() => {}} label="Gift wrap" />
        <Switch value onValueChange={() => {}} label="Online" />
        <ChipGroup label="Pot size" value="6" onValueChange={() => {}}>
          <ChipGroupItem value="4">4 in</ChipGroupItem>
          <ChipGroupItem value="6">6 in</ChipGroupItem>
        </ChipGroup>
        <QuantityStepper value={1} onValueChange={() => {}} label="Plant quantity" />
      </>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("PasswordInput", () => {
  it("hides the password until the person asks to see it", () => {
    render(
      <Field label="Password">
        <PasswordInput purpose="new" />
      </Field>,
    );
    const box = screen.getByLabelText("Password") as HTMLInputElement;
    expect(box.type).toBe("password");
    press(screen.getByRole("button", { name: "Show password" }));
    expect((screen.getByLabelText("Password") as HTMLInputElement).type).toBe("text");
    expect(screen.getByRole("button", { name: "Hide password" })).toBeInTheDocument();
  });
});

describe("Form", () => {
  it("moves to the next field on Enter and submits from the last", () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit}>
        <Input accessibilityLabel="Email" />
        <Input accessibilityLabel="Name" />
      </Form>,
    );
    const email = screen.getByLabelText("Email");
    const name = screen.getByLabelText("Name");
    expect(email.getAttribute("enterkeyhint")).toBe("next");
    expect(name.getAttribute("enterkeyhint")).toBe("done");
    fireEvent.keyDown(email, { key: "Enter" });
    expect(document.activeElement).toBe(name);
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(name, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe("ThemeModePicker", () => {
  it("starts light and keeps the choice", async () => {
    const saved: string[] = [];
    const storage = { get: async () => null, set: async (v: string) => void saved.push(v) };
    render(
      <NpThemeProvider storage={storage}>
        <ThemeModePicker />
      </NpThemeProvider>,
    );
    expect(screen.getByRole("radio", { name: "Light" })).toHaveAttribute("aria-checked", "true");
    press(screen.getByRole("radio", { name: "Dark" }));
    expect(saved).toEqual(["dark"]);
    expect(screen.getByRole("radio", { name: "Dark" })).toHaveAttribute("aria-checked", "true");
  });
});

describe("Button loading", () => {
  it("shows a spinner, reports busy and ignores presses", () => {
    const onPress = vi.fn();
    render(<Button loading onPress={onPress}>Saving</Button>);
    const button = screen.getByRole("button", { name: /Saving/ });
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });
});
