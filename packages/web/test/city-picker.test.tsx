import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CityPicker, Header, Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const cities = [
  { value: "faisalabad", label: "Faisalabad" },
  { value: "lahore", label: "Lahore" },
];

describe("CityPicker", () => {
  it("shows the chosen city on the button and names the action", () => {
    render(<CityPicker cities={cities} value="faisalabad" onChange={() => {}} />);
    const button = screen.getByRole("button", { name: "Faisalabad, change city" });
    expect(button).toHaveTextContent("Faisalabad");
    expect(button).toHaveAttribute("aria-haspopup", "menu");
  });

  it("opens with the keyboard, marks the chosen city, changes city and closes", async () => {
    const onChange = vi.fn();
    render(<CityPicker cities={cities} value="faisalabad" onChange={onChange} />);
    screen.getByRole("button", { name: "Faisalabad, change city" }).focus();
    await userEvent.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(await a11yProblems(menu)).toEqual([]);
    expect(screen.getByRole("menuitemradio", { name: "Faisalabad" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitemradio", { name: "Lahore" })).toHaveAttribute("aria-checked", "false");
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Lahore" }));
    expect(onChange).toHaveBeenCalledWith("lahore");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("offers Use my current location only when the app can do it", async () => {
    const onUseLocation = vi.fn();
    const { rerender } = render(<CityPicker cities={cities} value="lahore" onChange={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Lahore, change city" }));
    expect(screen.queryByRole("menuitem", { name: "Use my current location" })).toBeNull();
    await userEvent.keyboard("{Escape}");
    rerender(<CityPicker cities={cities} value="lahore" onChange={() => {}} onUseLocation={onUseLocation} />);
    await userEvent.click(screen.getByRole("button", { name: "Lahore, change city" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Use my current location" }));
    expect(onUseLocation).toHaveBeenCalledTimes(1);
  });

  it("says Choose a city when the saved city is not in the list", () => {
    render(<CityPicker cities={cities} value="karachi" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Choose a city, change city" })).toBeInTheDocument();
  });

  it("sits in the header's city slot", () => {
    render(<Header logo={<span>Logo</span>} city={<CityPicker cities={cities} value="faisalabad" onChange={() => {}} />} />);
    expect(screen.getByRole("banner")).toContainElement(screen.getByRole("button", { name: "Faisalabad, change city" }));
  });
});

describe("MenuRadioGroup", () => {
  it("works for any single choice, such as the sort order", async () => {
    const onValueChange = vi.fn();
    render(
      <Menu>
        <MenuTrigger>Sort</MenuTrigger>
        <MenuContent>
          <MenuRadioGroup value="nearest" onValueChange={onValueChange}>
            <MenuRadioItem value="nearest">Nearest</MenuRadioItem>
            <MenuRadioItem value="rating">Highest rated</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Sort" }));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "Highest rated" }));
    expect(onValueChange).toHaveBeenCalledWith("rating");
  });
});
