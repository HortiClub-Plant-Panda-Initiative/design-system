import { fireEvent, render, screen, within } from "@testing-library/react";
import { House, ShoppingBag } from "lucide-react-native";
import { describe, expect, it, vi } from "vitest";
import { BottomTabBar, IconButton, Icon, Row, Screen, ScreenHeader, Stack, Text } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Screen", () => {
  it("shows its content, header and footer", () => {
    render(
      <Screen header={<ScreenHeader title="Home" />} footer={<Text>Footer</Text>}>
        <Text>Content</Text>
      </Screen>,
    );
    expect(screen.getByRole("heading", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByText("Content")).toBeInTheDocument();
    expect(screen.getByText("Footer")).toBeInTheDocument();
  });

  // Regression: with pull to refresh on, React Native hands the scroll content to the refresh control element.
  // A wrapper component that drops its children made every refreshable screen blank.
  it("still shows its content when pull to refresh is on", () => {
    render(
      <Screen onRefresh={() => {}} refreshing={false}>
        <Text>Content</Text>
      </Screen>,
    );
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <Screen header={<ScreenHeader title="Home" onBack={() => {}} actions={<IconButton label="Search" onPress={() => {}}><Icon icon={House} /></IconButton>} />} onRefresh={() => {}}>
        <Stack gap="2">
          <Text>One</Text>
          <Row>
            <Text>Two</Text>
          </Row>
        </Stack>
      </Screen>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("ScreenHeader", () => {
  it("has a back key only when asked and it calls onBack", () => {
    const onBack = vi.fn();
    const { rerender } = render(<ScreenHeader title="Cart" />);
    expect(screen.queryByRole("button", { name: "Go back" })).not.toBeInTheDocument();
    rerender(<ScreenHeader title="Cart" onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: "Go back" }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});

describe("BottomTabBar", () => {
  const items = [
    { id: "home", label: "Home", icon: House },
    { id: "cart", label: "Cart", icon: ShoppingBag, count: 2, countLabel: "items" },
  ];

  it("marks the current tab, names the count and reports a choice", () => {
    const onSelect = vi.fn();
    render(<BottomTabBar label="Main" items={items} current="home" onSelect={onSelect} />);
    const bar = screen.getByRole("tablist", { name: "Main" });
    expect(within(bar).getByRole("tab", { name: "Home" })).toHaveAttribute("aria-selected", "true");
    const cart = within(bar).getByRole("tab", { name: "Cart, 2 items" });
    expect(cart).toHaveAttribute("aria-selected", "false");
    fireEvent.click(cart);
    expect(onSelect).toHaveBeenCalledWith("cart");
  });

  it("centres each icon above its label", () => {
    render(<BottomTabBar label="Main" items={items} current="home" onSelect={() => {}} />);
    expect(screen.getByTestId("tab-icon-home")).toHaveStyle({ alignItems: "center" });
  });

  it("has no accessibility problems", async () => {
    const { container } = render(<BottomTabBar label="Main" items={items} current="home" onSelect={() => {}} />);
    expect(await a11yProblems(container)).toEqual([]);
  });
});
