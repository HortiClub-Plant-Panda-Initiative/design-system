import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Home, Package, ShoppingCart } from "lucide-react-native";
import { describe, expect, it, vi } from "vitest";
import {
  AddressPanel,
  Banner,
  BottomTabBar,
  Button,
  CartBar,
  CartItem,
  EmptyState,
  ErrorState,
  MapFrame,
  MapMarker,
  Logo,
  Mascot,
  NurseryCard,
  OrderCard,
  OrderTimeline,
  PlantCard,
  Price,
  Row,
  Screen,
  ScreenHeader,
  Sparkline,
  Stack,
  StatCard,
  VoucherCard,
  discountPercent,
} from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const click = (el: HTMLElement) => fireEvent.click(el);

describe("Price", () => {
  it("writes PKR with commas", () => {
    render(<Price amount={1200} />);
    expect(screen.getByText("PKR 1,200")).toBeInTheDocument();
  });

  it("says the old price to screen readers", () => {
    render(<Price amount={900} original={1200} />);
    expect(screen.getByRole("group", { name: "PKR 900, was PKR 1,200" })).toBeInTheDocument();
    expect(screen.getByText("PKR 1,200")).toBeInTheDocument();
  });

  it("ignores an original that is not higher", () => {
    render(<Price amount={900} original={900} />);
    expect(screen.queryByText(/was/i)).not.toBeInTheDocument();
  });

  it("uses the same discount sum as the web package", () => {
    expect(discountPercent(1200, 900)).toBe(25);
    expect(discountPercent(undefined, 900)).toBe(0);
    expect(discountPercent(900, 1200)).toBe(0);
  });
});

const variants = [
  { value: "4in", label: "4 in", price: 450 },
  { value: "6in", label: "6 in", price: 900, originalPrice: 1200 },
  { value: "8in", label: "8 in", price: 1500, outOfStock: true },
];

describe("PlantCard", () => {
  it("starts on the first size in stock and shows its price", () => {
    render(<PlantCard name="Money plant" variants={variants} onAdd={() => {}} />);
    expect(screen.getByRole("radio", { name: "4 in" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("PKR 450")).toBeInTheDocument();
  });

  it("the price and percent off follow the chosen size", () => {
    render(<PlantCard name="Money plant" variants={variants} onAdd={() => {}} />);
    click(screen.getByRole("radio", { name: "6 in" }));
    expect(screen.getByText("PKR 900")).toBeInTheDocument();
    expect(screen.getByText("25% off")).toBeInTheDocument();
  });

  it("adds the chosen size and says Added for two seconds", () => {
    vi.useFakeTimers();
    const onAdd = vi.fn();
    render(<PlantCard name="Money plant" variants={variants} defaultVariant="6in" onAdd={onAdd} />);
    click(screen.getByRole("button", { name: "Add to cart" }));
    expect(onAdd).toHaveBeenCalledWith("6in");
    expect(screen.getByRole("button", { name: "Added" })).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(2100);
    });
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeInTheDocument();
    vi.useRealTimers();
  });

  it("cannot add a size that is out of stock", () => {
    render(<PlantCard name="Money plant" variants={[variants[2]!]} onAdd={() => {}} />);
    expect(screen.getByRole("button", { name: "Out of stock" })).toHaveAttribute("aria-disabled", "true");
  });

  it("hides the size chips when there is one size", () => {
    render(<PlantCard name="Cactus" variants={[{ value: "one", label: "One", price: 300 }]} onAdd={() => {}} />);
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
  });

  it("opens the plant when the card is pressed, separately from the Add button", () => {
    const onPress = vi.fn();
    const onAdd = vi.fn();
    render(<PlantCard name="Money plant" variants={variants} onPress={onPress} onAdd={onAdd} />);
    click(screen.getByRole("link", { name: "Money plant" }));
    expect(onPress).toHaveBeenCalledOnce();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("shows care tags", () => {
    render(<PlantCard name="Money plant" tags={["Pet friendly", "Low light"]} variants={variants} onAdd={() => {}} />);
    expect(screen.getByText("Pet friendly")).toBeInTheDocument();
  });

  it("has no accessibility problems", async () => {
    const { container } = render(<PlantCard name="Money plant" tags={["Pet friendly"]} variants={variants} onAdd={() => {}} onPress={() => {}} />);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("NurseryCard", () => {
  it("shows no distance or time until they are known", () => {
    render(<NurseryCard name="Green Corner" area="Gulberg" />);
    expect(screen.getByText("Gulberg")).toBeInTheDocument();
    expect(screen.queryByText(/km/)).toBeNull();
    expect(screen.queryByText(/min/)).toBeNull();
  });

  it("says the facts people choose by in one name", () => {
    render(<NurseryCard name="Green Corner" area="Gulberg" distanceKm={2.34} etaMinutes={35} rating={4.6} reviewCount={120} onPress={() => {}} />);
    expect(screen.getByRole("link", { name: "Green Corner, Gulberg, 2.3 km, 35 minutes" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Rated 4.6 out of 5, 120 reviews" })).toBeInTheDocument();
  });

  it("says when it is closed", () => {
    render(<NurseryCard name="Green Corner" area="Gulberg" distanceKm={2} etaMinutes={35} closed />);
    expect(screen.getByRole("link", { name: /Closed now/ })).toBeInTheDocument();
  });

  it("says Too far for delivery instead of a delivery time", () => {
    render(<NurseryCard name="Green Corner" area="Gulberg" distanceKm={26} etaMinutes={110} tooFar />);
    expect(screen.getByText("Too far for delivery")).toBeInTheDocument();
    expect(screen.queryByText(/110 min/)).toBeNull();
  });
});

describe("CartItem", () => {
  it("shows the line total and each price when more than one", () => {
    render(<CartItem name="Money plant" variant="6 in" unitPrice={900} quantity={2} onQuantityChange={() => {}} onRemove={() => {}} />);
    expect(screen.getByText("PKR 1,800")).toBeInTheDocument();
    expect(screen.getByText("PKR 900 each")).toBeInTheDocument();
  });

  it("shows no each price for one", () => {
    render(<CartItem name="Money plant" unitPrice={900} quantity={1} onQuantityChange={() => {}} onRemove={() => {}} />);
    expect(screen.queryByText(/each/)).not.toBeInTheDocument();
  });

  it("changes the quantity, never below 1, and removes", () => {
    const onQuantityChange = vi.fn();
    const onRemove = vi.fn();
    render(<CartItem name="Money plant" unitPrice={900} quantity={1} onQuantityChange={onQuantityChange} onRemove={onRemove} />);
    expect(screen.getByRole("button", { name: "Decrease money plant quantity" })).toHaveAttribute("aria-disabled", "true");
    click(screen.getByRole("button", { name: "Increase money plant quantity" }));
    expect(onQuantityChange).toHaveBeenCalledWith(2);
    click(screen.getByRole("button", { name: "Remove Money plant from cart" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });
});

describe("OrderCard", () => {
  it("shows the state in words and works as a link", () => {
    const onPress = vi.fn();
    render(<OrderCard orderNumber="NP-1042" nurseryName="Green Corner" placedAt="9 Dec, 2:10 pm" status="on-the-way" itemsSummary="2 plants and 1 pot" total={3200} onPress={onPress} actions={<Button>Track order</Button>} />);
    expect(screen.getByText("On the way")).toBeInTheDocument();
    expect(screen.getByText("Order NP-1042, 9 Dec, 2:10 pm")).toBeInTheDocument();
    click(screen.getByRole("link", { name: "Green Corner, order NP-1042, On the way" }));
    expect(onPress).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Track order" })).toBeInTheDocument();
  });
});

describe("OrderTimeline", () => {
  const labelOf = (name: string | RegExp) => screen.getByRole("listitem", { name });

  it("lists the four steps and marks where the order is", () => {
    render(<OrderTimeline status="packing" times={{ placed: "2:10 pm", packing: "2:25 pm" }} />);
    expect(screen.getByRole("list", { name: "Order progress" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(labelOf("Order placed, Done, 2:10 pm")).toBeInTheDocument();
    expect(labelOf("Packed, Now, 2:25 pm")).toBeInTheDocument();
    expect(labelOf("On the way, Next")).toBeInTheDocument();
  });

  it("shows details under a step", () => {
    render(<OrderTimeline status="on-the-way" details={{ "on-the-way": "Arriving in about 12 minutes" }} />);
    expect(labelOf("On the way, Now, Arriving in about 12 minutes")).toBeInTheDocument();
  });

  it("a delivered order has every step done", () => {
    render(<OrderTimeline status="delivered" />);
    expect(labelOf("Delivered, Done")).toBeInTheDocument();
    expect(screen.queryByRole("listitem", { name: /Now/ })).not.toBeInTheDocument();
  });

  it("a cancelled order shows only the steps it got through, then Cancelled", () => {
    render(<OrderTimeline status="cancelled" times={{ placed: "2:10 pm", cancelled: "2:20 pm" }} />);
    expect(screen.getAllByRole("listitem").map((i) => i.getAttribute("aria-label"))).toEqual(["Order placed, Done, 2:10 pm", "Cancelled, 2:20 pm"]);
  });

  it("the bar layout leaves out the times", () => {
    render(<OrderTimeline status="packing" layout="bar" times={{ placed: "2:10 pm" }} />);
    expect(screen.queryByText("2:10 pm")).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <>
        <OrderTimeline status="packing" times={{ placed: "2:10 pm" }} />
        <OrderTimeline status="cancelled" times={{ placed: "2:10 pm" }} />
      </>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("StatCard and Sparkline", () => {
  it("says the change in words", () => {
    render(<StatCard label="Orders today" value="48" delta={{ value: "12%", direction: "up", comparedTo: "than yesterday" }} chart={<Sparkline label="Orders over 12 days" values={[1, 3, 2, 5]} />} />);
    expect(screen.getByRole("group", { name: "Up 12% than yesterday" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Orders over 12 days" })).toBeInTheDocument();
    expect(screen.getByText("48")).toBeInTheDocument();
  });

  it("calls a fall in cancellations good", () => {
    render(<StatCard label="Cancellations" value="3" delta={{ value: "2", direction: "down", goodDirection: "down" }} />);
    expect(screen.getByRole("group", { name: "Down 2" })).toBeInTheDocument();
  });

  it("copes with flat and no delta", () => {
    render(<StatCard label="On time" value="92%" delta={{ value: "No change", direction: "flat" }} />);
    expect(screen.getByRole("group", { name: "No change No change" })).toBeInTheDocument();
  });

  it("Sparkline survives a flat line and one value", () => {
    const { container, rerender } = render(<Sparkline label="Flat" values={[4, 4, 4]} />);
    expect(container.querySelector("path")?.getAttribute("d")).not.toMatch(/NaN/);
    rerender(<Sparkline label="One" values={[4]} />);
    expect(container.querySelector("path")?.getAttribute("d")).not.toMatch(/NaN/);
  });
});

describe("EmptyState, ErrorState and Banner", () => {
  it("empty state has the panda, a heading and the next step", () => {
    const { container } = render(<EmptyState title="Your cart is empty" description="Plants you add show up here." action={<Button>Browse plants</Button>} />);
    expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Browse plants" })).toBeInTheDocument();
    expect(container.querySelector("[data-svgxml]")).not.toBeNull();
  });

  it("error states never use the panda and use calm words", () => {
    const words = /sorry|oops|!|seamless|effortless|curated|journey|unlock|elevate|discover/i;
    for (const kind of ["offline", "failed", "not-found"] as const) {
      const { container, unmount } = render(<ErrorState kind={kind} />);
      expect(container.querySelector("[data-svgxml]")).toBeNull();
      expect(container.textContent).not.toMatch(words);
      expect(screen.getByRole("alert")).toBeInTheDocument();
      unmount();
    }
  });

  it("error state takes its own words", () => {
    render(<ErrorState kind="failed" title="Payment did not go through" description="Your card was not charged." />);
    expect(screen.getByRole("heading", { name: "Payment did not go through" })).toBeInTheDocument();
  });

  it("banner: only danger interrupts", () => {
    const { rerender } = render(<Banner tone="danger" title="Payment failed" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Payment failed");
    rerender(<Banner tone="info" title="Delivery is slower today">Orders may take longer.</Banner>);
    expect(screen.getByRole("status")).toHaveTextContent("Delivery is slower today");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("banner dismisses when it can", () => {
    const onDismiss = vi.fn();
    render(<Banner title="Delivery is slower today" onDismiss={onDismiss} />);
    click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("every pose has a light and a dark drawing", () => {
    for (const pose of ["happy", "empty-cart", "error", "loading", "order-done", "delivering"] as const) {
      const { container, unmount } = render(<Mascot pose={pose} label={pose} />);
      expect(container.querySelector("[data-svgxml] svg")).not.toBeNull();
      unmount();
    }
  });

  it("draws the logo as a lockup and as the seal", () => {
    for (const variant of ["lockup", "emblem"] as const) {
      const { container, unmount } = render(<Logo variant={variant} />);
      expect(screen.getByRole("img", { name: "Nursery Panda" })).toBeTruthy();
      expect(container.querySelector("[data-svgxml] svg")).not.toBeNull();
      unmount();
    }
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <>
        <EmptyState title="Your cart is empty" />
        <ErrorState kind="offline" />
        <Banner tone="warning" title="Slower today">Orders may take longer.</Banner>
      </>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Screen frame", () => {
  it("Screen draws its content inside the frame", () => {
    const { container } = render(
      <Screen>
        <p>Content</p>
      </Screen>,
    );
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.className).toBeTruthy();
    expect(within(frame).getByText("Content")).toBeInTheDocument();
  });

  it("Screen keeps its last line clear of the navigation bar", () => {
    const { container } = render(
      <Screen header={<ScreenHeader title="Sign up" />}>
        <p>Last line</p>
      </Screen>,
    );
    const frame = container.firstElementChild as HTMLElement;
    // The stub reports a 16 pt bottom inset. The padding sits on the outer frame, which holds only the keyboard view:
    // if the header and content were the frame's own children, the padding would be on the keyboard view, and on
    // Android that view replaces its bottom padding with the keyboard height (zero when closed).
    expect(getComputedStyle(frame).paddingBottom).toBe("16px");
    expect(frame.children).toHaveLength(1);
  });

  it("ScreenHeader goes back and names the page", () => {
    const onBack = vi.fn();
    render(<ScreenHeader title="Checkout" onBack={onBack} actions={<Button>Help</Button>} />);
    expect(screen.getByRole("heading", { level: 1, name: "Checkout" })).toBeInTheDocument();
    click(screen.getByRole("button", { name: "Go back" }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it("ScreenHeader has no back key without a handler", () => {
    render(<ScreenHeader title="Home" />);
    expect(screen.queryByRole("button", { name: "Go back" })).not.toBeInTheDocument();
  });

  it("BottomTabBar marks the current tab, names the count and selects", () => {
    const onSelect = vi.fn();
    render(
      <BottomTabBar
        label="Main"
        current="orders"
        onSelect={onSelect}
        items={[
          { id: "home", label: "Home", icon: Home },
          { id: "orders", label: "Orders", icon: ShoppingCart, count: 3, countLabel: "new orders" },
          { id: "plants", label: "Plants", icon: Package },
        ]}
      />,
    );
    expect(screen.getByRole("tablist", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Orders, 3 new orders" })).toHaveAttribute("aria-selected", "true");
    click(screen.getByRole("tab", { name: "Plants" }));
    expect(onSelect).toHaveBeenCalledWith("plants");
  });

  it("Stack and Row lay out children on the spacing scale", () => {
    const { container } = render(
      <Stack gap="6">
        <Row gap="2" justify="between">
          <span>a</span>
          <span>b</span>
        </Row>
      </Stack>,
    );
    expect(container.querySelectorAll("span")).toHaveLength(2);
    expect(container.querySelector("span")?.parentElement?.parentElement).toBe(container.firstElementChild);
  });
});

describe("Map pieces", () => {
  it("MapMarker is named when it has a label and hidden when it does not", () => {
    const { rerender } = render(<MapMarker kind="rider" label="Rider, 6 minutes away" />);
    expect(screen.getByRole("img", { name: "Rider, 6 minutes away" })).toBeInTheDocument();
    rerender(<MapMarker kind="home" />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("MapFrame is a named group and can hold a centre pin and overlay", () => {
    render(
      <MapFrame label="Where to deliver" centerPin overlay={<MapMarker kind="nursery" label="Green Corner" />}>
        <div>map</div>
      </MapFrame>,
    );
    const frame = screen.getByRole("group", { name: "Where to deliver" });
    expect(within(frame).getByText("map")).toBeInTheDocument();
    expect(within(frame).getByRole("img", { name: "Green Corner" })).toBeInTheDocument();
  });

  it("AddressPanel keeps Confirm off while the map moves or has no address", () => {
    const onConfirm = vi.fn();
    const { rerender } = render(<AddressPanel moving onConfirm={onConfirm} />);
    expect(screen.getByText("Finding the address")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm location" })).toHaveAttribute("aria-disabled", "true");
    rerender(<AddressPanel address={{ line: "House 12, Street 4", area: "Gulberg III" }} onConfirm={onConfirm} onUseLocation={() => {}} />);
    expect(screen.getByText("House 12, Street 4")).toBeInTheDocument();
    click(screen.getByRole("button", { name: "Confirm location" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Use my location" })).toBeInTheDocument();
  });
});

describe("CartBar", () => {
  it("says the item count, total and nursery, and opens the cart", async () => {
    const onPress = vi.fn();
    const { container } = render(<CartBar itemCount={3} total={2700} nurseryName="Green Corner" onPress={onPress} />);
    const bar = screen.getByRole("button", { name: "View cart, 3 items, PKR 2,700, from Green Corner" });
    click(bar);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("uses the singular for one item", () => {
    render(<CartBar itemCount={1} total={900} nurseryName="Green Corner" onPress={() => {}} />);
    expect(screen.getByRole("button", { name: /1 item, / })).toBeInTheDocument();
  });
});

describe("VoucherCard", () => {
  it("shows the offer, the rule, the code and the end date, and runs its action", () => {
    const onAction = vi.fn();
    render(<VoucherCard title="PKR 200 off your first order" condition="Orders from PKR 2,000. App orders only." code="WELCOME" expires="Ends 31 Dec" actionLabel="Apply" onAction={onAction} />);
    expect(screen.getByText("Code WELCOME")).toBeInTheDocument();
    expect(screen.getByText("Ends 31 Dec")).toBeInTheDocument();
    click(screen.getByRole("button", { name: "Apply" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("writes Applied and switches the action off once applied", () => {
    const onAction = vi.fn();
    render(<VoucherCard title="Free delivery" condition="Orders from PKR 3,000." actionLabel="Apply" onAction={onAction} applied />);
    expect(screen.getByText("Applied")).toBeInTheDocument();
    click(screen.getByRole("button", { name: "Apply" }));
    expect(onAction).not.toHaveBeenCalled();
  });
});

import { DeliveryTimeline } from "../src/index.js";

describe("DeliveryTimeline", () => {
  it("names the step that is now", () => {
    render(<DeliveryTimeline stage="ON_THE_WAY" times={{ placed: "2:10 pm" }} />);
    expect(screen.getByLabelText(/On the way, Now/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Order placed, Done, 2:10 pm/)).toBeInTheDocument();
  });
  it("ends a late order with a Late row and its note", () => {
    render(<DeliveryTimeline stage="DELAYED" delayNote="New arrival: Friday 1 Jan" />);
    expect(screen.getByLabelText(/Late, New arrival: Friday 1 Jan/)).toBeInTheDocument();
  });
});
