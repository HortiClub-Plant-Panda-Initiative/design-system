import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AddressCard, CartItem, CategoryCard, CategoryLinks, DetailList, HoursList, OrderLines, InfoList, RadioGroup, RadioTile, discountPercent, NurseryCard, ORDER_STATUS, OrderCard, OrderStatusLabel, OrderTimeline, PlantCard, Price, type OrderStatus } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const sizes = [
  { value: "4in", label: "4 in", price: 450 },
  { value: "6in", label: "6 in", price: 800, originalPrice: 1000 },
  { value: "8in", label: "8 in", price: 1500, outOfStock: true },
];

describe("Price", () => {
  it("writes PKR with a thousands comma", () => {
    render(<Price amount={1200} />);
    expect(screen.getByText("PKR 1,200")).toBeInTheDocument();
  });

  it("shows the old price struck through and says so to screen readers", () => {
    const { container } = render(<Price amount={800} original={1000} />);
    const was = container.querySelector("s");
    expect(was).toHaveTextContent("Was PKR 1,000");
  });

  it("ignores an original price that is not higher", () => {
    const { container } = render(<Price amount={800} original={800} />);
    expect(container.querySelector("s")).toBeNull();
  });

  it("rounds the discount to a whole number and is zero without one", () => {
    expect(discountPercent(1000, 800)).toBe(20);
    expect(discountPercent(1500, 1000)).toBe(33);
    expect(discountPercent(undefined, 800)).toBe(0);
    expect(discountPercent(800, 800)).toBe(0);
  });
});

describe("PlantCard", () => {
  it("starts on the first size that is in stock and shows its price", () => {
    render(<PlantCard name="Money plant" variants={sizes} onAdd={() => {}} />);
    expect(screen.getByRole("radio", { name: "4 in" })).toBeChecked();
    expect(screen.getByText("PKR 450")).toBeInTheDocument();
    expect(screen.queryByText(/% off/)).toBeNull();
  });

  it("changes the price and the discount badge when another size is chosen", async () => {
    const onVariantChange = vi.fn();
    render(<PlantCard name="Money plant" variants={sizes} onAdd={() => {}} onVariantChange={onVariantChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "6 in" }));
    expect(onVariantChange).toHaveBeenCalledWith("6in");
    expect(screen.getByText("PKR 800")).toBeInTheDocument();
    expect(screen.getByText("20% off")).toBeInTheDocument();
  });

  it("cannot choose a size that is out of stock", () => {
    render(<PlantCard name="Money plant" variants={sizes} onAdd={() => {}} />);
    expect(screen.getByRole("radio", { name: "8 in" })).toBeDisabled();
  });

  it("adds the chosen size, turns into Added, announces it, then goes back", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const onAdd = vi.fn();
      render(<PlantCard name="Money plant" variants={sizes} defaultVariant="6in" onAdd={onAdd} />);
      await userEvent.click(screen.getByRole("button", { name: "Add to cart" }));
      expect(onAdd).toHaveBeenCalledWith("6in");
      expect(screen.getByRole("button", { name: "Added" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Money plant added to cart");
      await vi.advanceTimersByTimeAsync(2100);
      await waitFor(() => expect(screen.getByRole("button", { name: "Add to cart" })).toBeInTheDocument());
      expect(screen.getByRole("status")).toHaveTextContent("");
    } finally {
      vi.useRealTimers();
    }
  });

  it("says Adding while a request is on its way, then Added once it works", async () => {
    let finish: () => void = () => {};
    const onAdd = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(<PlantCard name="Money plant" variants={sizes} onAdd={onAdd} />);
    await userEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(screen.getByRole("button", { name: "Adding" })).toBeDisabled();
    // a second press while waiting does nothing
    await userEvent.click(screen.getByRole("button", { name: "Adding" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    finish();
    await waitFor(() => expect(screen.getByRole("button", { name: "Added" })).toBeInTheDocument());
  });

  it("goes back to Add to cart, not Added, when adding fails", async () => {
    const onAdd = vi.fn(() => Promise.reject(new Error("Cart is for another nursery")));
    render(<PlantCard name="Money plant" variants={sizes} onAdd={onAdd} />);
    await userEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Add to cart" })).toBeEnabled());
    expect(screen.queryByRole("button", { name: "Added" })).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("shows Out of stock and disables Add when the only size is gone", () => {
    render(<PlantCard name="Snake plant" variants={[{ value: "6in", label: "6 in", price: 900, outOfStock: true }]} onAdd={() => {}} />);
    expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
  });

  it("hides the size chips when there is one size", () => {
    render(<PlantCard name="Snake plant" variants={[{ value: "6in", label: "6 in", price: 900 }]} onAdd={() => {}} />);
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });

  it("makes the name the link and keeps the controls out of it", async () => {
    const { container } = render(
      <PlantCard name="Money plant" href="/plants/money-plant" tags={["Pet friendly", "Low light"]} variants={sizes} onAdd={() => {}} />,
    );
    const link = screen.getByRole("link", { name: "Money plant" });
    expect(link).toHaveAttribute("href", "/plants/money-plant");
    expect(within(screen.getByRole("radiogroup", { name: "Size" })).getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByText("Pet friendly")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("says which nursery sells the plant", () => {
    render(<PlantCard name="Money plant" nursery="Green Corner Nursery" variants={sizes} onAdd={() => {}} />);
    expect(screen.getByText("Green Corner Nursery")).toBeInTheDocument();
  });

  it("has no accessibility problems with a photo", async () => {
    const { container } = render(<PlantCard name="Money plant" image="/p.jpg" imageAlt="A money plant in a white pot" variants={sizes} onAdd={() => {}} />);
    expect(screen.getByRole("img", { name: "A money plant in a white pot" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("NurseryCard", () => {
  it("shows name, rating, area, distance and time", async () => {
    const { container } = render(
      <NurseryCard name="Green Corner Nursery" href="/nurseries/green-corner" area="Gulberg" distanceKm={2.4} etaMinutes={35} rating={4.5} reviewCount={120} />,
    );
    expect(screen.getByRole("link", { name: "Green Corner Nursery" })).toBeInTheDocument();
    expect(screen.getByText("Gulberg")).toBeInTheDocument();
    expect(screen.getByText("2.4 km")).toBeInTheDocument();
    expect(screen.getByText("35 min")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("shows a heart that says whether the nursery is saved and reports the tap", async () => {
    const onSavedChange = vi.fn();
    const { container, rerender } = render(<NurseryCard name="Green Corner" onSavedChange={onSavedChange} />);
    const heart = screen.getByRole("button", { name: "Save Green Corner" });
    expect(heart).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(heart);
    expect(onSavedChange).toHaveBeenCalledWith(true);
    rerender(<NurseryCard name="Green Corner" saved onSavedChange={onSavedChange} />);
    const saved = screen.getByRole("button", { name: "Remove Green Corner from saved" });
    expect(saved).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(saved);
    expect(onSavedChange).toHaveBeenLastCalledWith(false);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("shows no heart unless asked", () => {
    render(<NurseryCard name="Green Corner" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("says when the nursery is closed", () => {
    render(<NurseryCard name="Green Corner Nursery" area="Gulberg" distanceKm={2.4} etaMinutes={35} closed />);
    expect(screen.getByText("Closed now")).toBeInTheDocument();
  });

  it("shows only what is known: no area, distance or time, just the item count", async () => {
    const { container } = render(<NurseryCard name="Green Corner Nursery" href="/nurseries/green-corner" itemCount={5} />);
    expect(screen.getByText("5 items")).toBeInTheDocument();
    expect(screen.queryByText(/km/)).toBeNull();
    expect(screen.queryByText(/min/)).toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("shows the delivery line, the rating row and the category line", async () => {
    const { container } = render(
      <NurseryCard
        name="Green Corner Nursery"
        href="/nurseries/green-corner"
        area="Gulberg"
        etaMinutes={35}
        distanceKm={2.4}
        rating={4.5}
        reviewCount={120}
        deliveryFee={250}
        freeDeliveryOver={3000}
        categories={["Indoor plants", "Pots", "Soil"]}
      />,
    );
    expect(screen.getByText("PKR 250 delivery")).toBeInTheDocument();
    expect(screen.getByText(/Free over PKR 3,000/)).toBeInTheDocument();
    expect(screen.getByText("Indoor plants \u00b7 Pots \u00b7 Soil")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /4\.5/ })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("says free delivery when the fee is 0 and leaves the line out when the fee is not known", () => {
    const { rerender } = render(<NurseryCard name="Green Corner Nursery" deliveryFee={0} />);
    expect(screen.getByText("Free delivery")).toBeInTheDocument();
    rerender(<NurseryCard name="Green Corner Nursery" />);
    expect(screen.queryByText(/delivery/i)).toBeNull();
  });

  it("keeps the closed label beside the badges", () => {
    render(<NurseryCard name="Green Corner Nursery" closed badges={["New", "Top rated"]} deliveryFee={250} />);
    expect(screen.getByText("Closed now")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["New", "Top rated"]);
  });

  it("says item, not items, for one", () => {
    render(<NurseryCard name="Small Nursery" itemCount={1} />);
    expect(screen.getByText("1 item")).toBeInTheDocument();
  });

  it("draws no empty list when nothing about the nursery is known", () => {
    const { container } = render(<NurseryCard name="New Nursery" />);
    expect(container.querySelector(".np-nursery-card__meta")).toBeNull();
  });

  it("leaves out the rating when there is none", () => {
    const { container } = render(<NurseryCard name="New Nursery" area="DHA" distanceKm={5} etaMinutes={50} />);
    expect(container.querySelector(".np-rating")).toBeNull();
  });
});

describe("CategoryCard", () => {
  it("opens the category from its name and says how many items it holds", async () => {
    const { container } = render(<CategoryCard name="Indoor plants" href="/lahore/search?category=indoor-plants" itemCount={12} />);
    expect(screen.getByRole("link", { name: "Indoor plants" })).toHaveAttribute("href", "/lahore/search?category=indoor-plants");
    expect(screen.getByText("12 items")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("shows a tinted block when the category has no photo, and no count when it is not known", () => {
    const { container } = render(<CategoryCard name="Soil and tools" />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".np-photo__empty")).not.toBeNull();
    expect(container.querySelector(".np-category-card__count")).toBeNull();
  });
});

describe("CartItem", () => {
  const base = { name: "Money plant", variant: "6 in", unitPrice: 800, onQuantityChange: () => {}, onRemove: () => {} };

  it("shows the line price and each price when more than one", () => {
    render(<CartItem {...base} quantity={3} />);
    expect(screen.getByText("PKR 2,400")).toBeInTheDocument();
    expect(screen.getByText(/each/)).toHaveTextContent("PKR 800 each");
  });

  it("hides the each price for a single plant", () => {
    render(<CartItem {...base} quantity={1} />);
    expect(screen.queryByText(/each/)).toBeNull();
  });

  it("reports quantity changes and removal", async () => {
    const onQuantityChange = vi.fn();
    const onRemove = vi.fn();
    const { container } = render(<CartItem {...base} quantity={2} onQuantityChange={onQuantityChange} onRemove={onRemove} />);
    await userEvent.click(screen.getByRole("button", { name: /increase|more|add/i }));
    expect(onQuantityChange).toHaveBeenCalledWith(3);
    await userEvent.click(screen.getByRole("button", { name: "Remove Money plant" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Order status", () => {
  it("has a word, a tone and an icon for every state", () => {
    for (const info of Object.values(ORDER_STATUS)) {
      expect(info.label.length).toBeGreaterThan(0);
      expect(info.icon).toBeTruthy();
    }
    expect(ORDER_STATUS.delivered.tone).toBe("success");
    expect(ORDER_STATUS.cancelled.tone).toBe("danger");
  });

  it("writes the state in words", () => {
    render(<OrderStatusLabel status="on-the-way" />);
    expect(screen.getByText("On the way")).toBeInTheDocument();
  });
});

describe("OrderCard", () => {
  it("shows the order and opens it through the nursery name", async () => {
    const { container } = render(
      <OrderCard
        orderNumber="NP-1042"
        nurseryName="Green Corner Nursery"
        placedAt="9 Dec, 2:10 pm"
        status="packing"
        itemsSummary="2 plants and 1 pot"
        total={3200}
        href="/orders/1042"
        actions={<button type="button">Track order</button>}
      />,
    );
    expect(screen.getByRole("link", { name: "Green Corner Nursery" })).toHaveAttribute("href", "/orders/1042");
    expect(screen.getByText("Order NP-1042, 9 Dec, 2:10 pm")).toBeInTheDocument();
    expect(screen.getByText("Packing")).toBeInTheDocument();
    expect(screen.getByText("PKR 3,200")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Track order" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("AddressCard", () => {
  it("shows the address, marks the default and holds its actions", async () => {
    const { container } = render(
      <AddressCard
        label="Home"
        recipient="Ayesha Khan"
        phone="0300 1234567"
        address="House 12, Street 4, Allama Iqbal Town, Lahore"
        instructions="Green gate"
        isDefault
        actions={<button type="button">Edit</button>}
      />,
    );
    expect(screen.getByRole("heading", { name: "Home", level: 3 })).toBeInTheDocument();
    expect(screen.getByText("Default")).toBeInTheDocument();
    expect(screen.getByText("Ayesha Khan, 0300 1234567")).toBeInTheDocument();
    expect(screen.getByText("House 12, Street 4, Allama Iqbal Town, Lahore")).toBeInTheDocument();
    expect(screen.getByText("Directions: Green gate")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("leaves out what it was not given", () => {
    render(<AddressCard label="Work" recipient="Bilal" address="Shop 4, Madina Town, Faisalabad" />);
    expect(screen.queryByText("Default")).toBeNull();
    expect(screen.queryByText(/Directions/)).toBeNull();
    expect(screen.getByText("Bilal")).toBeInTheDocument();
  });
});

describe("OrderTimeline", () => {
  const states = (status: OrderStatus) => screen.getAllByRole("listitem").map((li) => li.getAttribute("data-state"));

  it("marks earlier steps done, the current step now and later steps next", () => {
    render(<OrderTimeline status="packing" />);
    expect(states("packing")).toEqual(["done", "now", "next", "next"]);
  });

  it("marks the current step for assistive tech and says each state in words", () => {
    render(<OrderTimeline status="on-the-way" />);
    const current = screen.getAllByRole("listitem").filter((li) => li.getAttribute("aria-current") === "step");
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent("On the way, Now");
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Order placed, Done");
    expect(items[3]).toHaveTextContent("Delivered, Next");
  });

  it("finishes all four steps when delivered, with nothing marked current", () => {
    render(<OrderTimeline status="delivered" />);
    expect(states("delivered")).toEqual(["done", "done", "done", "done"]);
    expect(screen.getAllByRole("listitem").some((li) => li.hasAttribute("aria-current"))).toBe(false);
  });

  it("uses the words of a collected order when the order is picked up at the nursery", () => {
    render(<OrderTimeline status="on-the-way" pickup />);
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveTextContent("Being prepared, Done");
    expect(items[2]).toHaveTextContent("Ready to collect, Now");
    expect(items[3]).toHaveTextContent("Collected, Next");
  });

  it("shows only the steps a cancelled order got through, then Cancelled", () => {
    render(<OrderTimeline status="cancelled" times={{ placed: "2:10 pm", packing: "2:25 pm", cancelled: "2:40 pm" }} />);
    expect(states("cancelled")).toEqual(["done", "done", "cancelled"]);
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
  });

  it("shows only Order placed before Cancelled when no other step has a time", () => {
    render(<OrderTimeline status="cancelled" />);
    expect(states("cancelled")).toEqual(["done", "cancelled"]);
  });

  it("shows times and details in the vertical list but not in the bar", () => {
    const { rerender } = render(<OrderTimeline status="on-the-way" times={{ placed: "2:10 pm" }} details={{ "on-the-way": "Arrives by 3:30 pm" }} />);
    expect(screen.getByText("2:10 pm")).toBeInTheDocument();
    expect(screen.getByText("Arrives by 3:30 pm")).toBeInTheDocument();
    rerender(<OrderTimeline status="on-the-way" layout="bar" times={{ placed: "2:10 pm" }} details={{ "on-the-way": "Arrives by 3:30 pm" }} />);
    expect(screen.queryByText("2:10 pm")).toBeNull();
    expect(screen.queryByText("Arrives by 3:30 pm")).toBeNull();
  });

  it("is a named list with no accessibility problems in both layouts and every state", async () => {
    const statuses: OrderStatus[] = ["placed", "packing", "on-the-way", "delivered", "cancelled"];
    for (const layout of ["vertical", "bar"] as const) {
      for (const status of statuses) {
        const { container, unmount } = render(<OrderTimeline status={status} layout={layout} label="Order NP-1042 progress" />);
        expect(screen.getByRole("list", { name: "Order NP-1042 progress" })).toBeInTheDocument();
        expect(await a11yProblems(container)).toEqual([]);
        unmount();
      }
    }
  });
});

describe("card photos and page speed", () => {
  const photo = (container: HTMLElement) => container.querySelector("img.np-photo__img");

  it("loads a card photo lazily unless the card says it is at the top of the page", () => {
    const { container } = render(<NurseryCard name="Green Corner Nursery" image="/n.jpg" />);
    expect(photo(container)).toHaveAttribute("loading", "lazy");
    expect(photo(container)).not.toHaveAttribute("fetchpriority");
  });

  it("loads the photo of a priority card at once and first", () => {
    const nursery = render(<NurseryCard name="Green Corner Nursery" image="/n.jpg" priority />);
    expect(photo(nursery.container)).toHaveAttribute("loading", "eager");
    expect(photo(nursery.container)).toHaveAttribute("fetchpriority", "high");
    const plant = render(<PlantCard name="Money plant" image="/p.jpg" variants={[{ value: "a", label: "6 in", price: 500 }]} onAdd={() => {}} priority />);
    expect(photo(plant.container)).toHaveAttribute("fetchpriority", "high");
    const category = render(<CategoryCard name="Indoor plants" image="/c.jpg" priority />);
    expect(photo(category.container)).toHaveAttribute("loading", "eager");
  });
});

describe("QA round 1 parts", () => {
  it("PlantCard shows a heart only when asked, and reports the tap", () => {
    const onSavedChange = vi.fn();
    const { rerender } = render(<PlantCard name="Pothos" variants={sizes} onAdd={() => undefined} />);
    expect(screen.queryByRole("button", { name: /Save Pothos/ })).toBeNull();
    rerender(<PlantCard name="Pothos" variants={sizes} onAdd={() => undefined} onSavedChange={onSavedChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Save Pothos" }));
    expect(onSavedChange).toHaveBeenCalledWith(true);
    rerender(<PlantCard name="Pothos" variants={sizes} onAdd={() => undefined} saved onSavedChange={onSavedChange} />);
    expect(screen.getByRole("button", { name: "Remove Pothos from saved" })).toHaveAttribute("aria-pressed", "true");
  });

  it("NurseryCard words a lowest fee as Delivery from", () => {
    render(<NurseryCard name="Green Corner" deliveryFee={150} deliveryFrom />);
    expect(screen.getByText(/Delivery from PKR 150/)).toBeInTheDocument();
  });

  it("NurseryCard says Too far for delivery instead of a fee", () => {
    render(<NurseryCard name="Green Corner" deliveryFee={284} deliveryFrom tooFar />);
    expect(screen.getByText("Too far for delivery")).toBeInTheDocument();
    expect(screen.queryByText(/PKR 284/)).not.toBeInTheDocument();
  });

  it("CategoryLinks are real links", async () => {
    const { container } = render(<CategoryLinks label="Categories" items={[{ label: "Indoor plants", href: "/lahore/search?category=indoor-plants" }]} />);
    expect(screen.getByRole("link", { name: "Indoor plants" })).toHaveAttribute("href", "/lahore/search?category=indoor-plants");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("HoursList marks today and InfoList lists notes", async () => {
    const { container } = render(
      <>
        <HoursList id="h" title="Opening hours" rows={[{ day: "Monday", hours: "9 am to 8 pm", today: true }, { day: "Sunday", hours: "Closed", closed: true }]} />
        <InfoList id="i" title="Ordering" items={["Pay cash to the rider."]} />
      </>,
    );
    expect(screen.getByText("(today)")).toBeInTheDocument();
    expect(screen.getByText("Pay cash to the rider.")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("DetailList shows each fact with its label", async () => {
    const { container } = render(<DetailList id="d" title="Collect from Green Corner" rows={[{ icon: <svg aria-hidden="true" />, label: "Address", value: "Gulberg, Lahore" }]} />);
    expect(screen.getByText("Address")).toBeInTheDocument();
    expect(screen.getByText("Gulberg, Lahore")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("OrderLines shows photo, name, size, quantity and price", async () => {
    const { container } = render(<OrderLines label="Items" lines={[{ id: "1", name: "Pothos", detail: "Medium pot", quantity: 2, image: "/p.jpg", price: "PKR 3,680" }]} />);
    expect(screen.getByText("Pothos")).toBeInTheDocument();
    expect(screen.getByText("Quantity 2")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("RadioTile can show a photo", () => {
    const { container } = render(
      <RadioGroup value="a">
        <RadioTile value="a" title="Nursery pot" image="/pot.jpg" />
      </RadioGroup>,
    );
    expect(container.querySelector(".np-tile__photo img")).toHaveAttribute("src", "/pot.jpg");
  });
});
