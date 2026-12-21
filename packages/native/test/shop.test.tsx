import { fireEvent, render, screen } from "@testing-library/react";
import { Plus, Store } from "lucide-react-native";
import { describe, expect, it, vi } from "vitest";
import {
  ActionTile,
  CategoryTile,
  CheckoutBar,
  HorizontalList,
  InfoPanel,
  ListRow,
  NurseryCard,
  NurseryHero,
  OfferTile,
  OptionGroup,
  OptionRow,
  PlantTile,
  PromoCard,
  SegmentedControl,
  SelectField,
  ShopHeader,
  SummaryRow,
} from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("ShopHeader", () => {
  it("names the address and opens search from the field", () => {
    const onSearch = vi.fn();
    const onLocation = vi.fn();
    render(<ShopHeader locationTitle="Gulberg III" locationSubtitle="Lahore" onLocationPress={onLocation} searchPlaceholder="Search plants and nurseries" onSearchPress={onSearch} />);
    fireEvent.click(screen.getByRole("button", { name: "Search plants and nurseries" }));
    fireEvent.click(screen.getByRole("button", { name: /Delivering to Gulberg III, Lahore/ }));
    expect(onSearch).toHaveBeenCalled();
    expect(onLocation).toHaveBeenCalled();
  });
});

describe("CategoryTile and PromoCard", () => {
  it("is a pressed button when selected", () => {
    render(<CategoryTile label="Indoor" icon={Store} selected onPress={() => {}} />);
    expect(screen.getByRole("button", { name: "Indoor" })).toHaveAttribute("aria-pressed", "true");
  });
  it("reads its title and subtitle", () => {
    render(<PromoCard title="PKR 200 off" subtitle="First order" onPress={() => {}} />);
    expect(screen.getByRole("button", { name: "PKR 200 off. First order" })).toBeInTheDocument();
  });
});

describe("NurseryHero", () => {
  it("has a back key and the name as the page heading", () => {
    const onBack = vi.fn();
    render(<NurseryHero name="Green Corner" rating={4.6} reviewCount={120} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: "Go back" }));
    expect(onBack).toHaveBeenCalled();
    expect(screen.getByRole("heading", { level: 1, name: "Green Corner" })).toBeInTheDocument();
  });
});

describe("SegmentedControl", () => {
  it("chooses one value", () => {
    const onChange = vi.fn();
    render(<SegmentedControl label="Delivery or pick-up" value="delivery" onValueChange={onChange} options={[{ value: "delivery", label: "Delivery" }, { value: "pickup", label: "Pick-up" }]} />);
    expect(screen.getByRole("radio", { name: "Delivery" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "Pick-up" }));
    expect(onChange).toHaveBeenCalledWith("pickup");
  });
});

describe("InfoPanel and OfferTile", () => {
  it("calls the link", () => {
    const onAction = vi.fn();
    render(<InfoPanel title="Delivery 40 to 60 min" detail="PKR 99 delivery" actionLabel="Change" onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: /Change/ }));
    expect(onAction).toHaveBeenCalled();
    render(<OfferTile title="PKR 200 off" condition="Orders from PKR 2,000" />);
    expect(screen.getByText("Orders from PKR 2,000")).toBeInTheDocument();
  });
});

describe("PlantTile", () => {
  it("adds from the plus key and opens from the photo", () => {
    const onAdd = vi.fn();
    const onPress = vi.fn();
    render(<PlantTile name="Money plant" price={450} onAdd={onAdd} onPress={onPress} />);
    fireEvent.click(screen.getByRole("button", { name: "Add Money plant" }));
    expect(onAdd).toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole("link", { name: /Money plant/ })[0]!);
    expect(onPress).toHaveBeenCalled();
  });
  it("shows a stepper once it is in the cart", () => {
    const onChange = vi.fn();
    render(<PlantTile name="Money plant" price={450} quantity={2} onAdd={() => {}} onQuantityChange={onChange} onPress={() => {}} />);
    expect(screen.queryByRole("button", { name: "Add Money plant" })).not.toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });
  it("has no add key when out of stock and says so", () => {
    render(<PlantTile name="Rubber plant" price={900} outOfStock onAdd={() => {}} onPress={() => {}} />);
    expect(screen.queryByRole("button", { name: "Add Rubber plant" })).not.toBeInTheDocument();
    expect(screen.getAllByText("Out of stock").length).toBeGreaterThan(0);
  });
  it("writes from and a struck old price", () => {
    render(<PlantTile name="Fern" price={450} originalPrice={600} from onAdd={() => {}} onPress={() => {}} />);
    expect(screen.getByText("from PKR 450")).toBeInTheDocument();
    expect(screen.getByText("PKR 600")).toBeInTheDocument();
    expect(screen.getByText("25% off")).toBeInTheDocument();
  });
});

describe("OptionGroup and OptionRow", () => {
  it("shows Required and picks one row", () => {
    const onPress = vi.fn();
    render(
      <OptionGroup title="Choose size" hint="Select one" status="required">
        <OptionRow label="6 in" trailing="Free" selected={false} onPress={onPress} />
        <OptionRow label="8 in" trailing="+ PKR 300" selected onPress={() => {}} />
      </OptionGroup>,
    );
    expect(screen.getByText("Required")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "8 in, + PKR 300" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "6 in, Free" }));
    expect(onPress).toHaveBeenCalled();
  });
  it("uses checkboxes for add-ons", () => {
    render(<OptionRow kind="checkbox" label="Pot" trailing="+ PKR 250" selected={false} onPress={() => {}} />);
    expect(screen.getByRole("checkbox", { name: "Pot, + PKR 250" })).toBeInTheDocument();
  });
});

describe("CheckoutBar and SummaryRow", () => {
  it("shows the total and fires the action", () => {
    const onAction = vi.fn();
    const onSummary = vi.fn();
    render(<CheckoutBar total={1770.99} totalNote="incl. fees" actionLabel="Confirm payment and address" onAction={onAction} onSummary={onSummary} />);
    expect(screen.getByText("Total")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "See summary" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm payment and address" }));
    expect(onAction).toHaveBeenCalled();
    expect(onSummary).toHaveBeenCalled();
  });
  it("disables the action", () => {
    render(<CheckoutBar total={500} actionLabel="Checkout" onAction={() => {}} actionDisabled />);
    expect(screen.getByRole("button", { name: "Checkout" })).toBeDisabled();
  });
  it("writes label and value", () => {
    render(<SummaryRow label="Delivery" value="PKR 99" />);
    expect(screen.getByText("PKR 99")).toBeInTheDocument();
  });
});

describe("ListRow, ActionTile and HorizontalList", () => {
  it("opens from the whole row", () => {
    const onPress = vi.fn();
    render(<ListRow label="Help centre" icon={Plus} onPress={onPress} />);
    fireEvent.click(screen.getByRole("link", { name: "Help centre" }));
    expect(onPress).toHaveBeenCalled();
  });
  it("tile and list are reachable", () => {
    render(
      <HorizontalList label="Categories">
        <ActionTile label="Orders" icon={Store} onPress={() => {}} />
      </HorizontalList>,
    );
    expect(screen.getByRole("list", { name: "Categories" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Orders" })).toBeInTheDocument();
  });
});

describe("NurseryCard fee and tags", () => {
  it("says the fee and the offers", () => {
    render(<NurseryCard name="Green Corner" area="Gulberg" feeLabel="PKR 99 delivery" tags={["PKR 200 off first order"]} />);
    expect(screen.getByText("PKR 99 delivery")).toBeInTheDocument();
    expect(screen.getByText("PKR 200 off first order")).toBeInTheDocument();
  });
});

describe("shop parts accessibility", () => {
  it("has no a11y problems", async () => {
    const { container } = render(
      <div>
        <ShopHeader locationTitle="Gulberg III" searchPlaceholder="Search" onSearchPress={() => {}} />
        <PlantTile name="Money plant" price={450} onAdd={() => {}} onPress={() => {}} />
        <OptionRow label="6 in" selected onPress={() => {}} />
        <ListRow label="Orders" onPress={() => {}} />
      </div>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("ShopHeader search input", () => {
  it("types on the same screen when given a change handler", () => {
    const onChange = vi.fn();
    render(<ShopHeader locationTitle="Gulberg III" searchPlaceholder="Search plants" searchValue="" onSearchChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Search plants"), { target: { value: "rose" } });
    expect(onChange).toHaveBeenCalledWith("rose");
  });
});

describe("SelectField", () => {
  it("opens a list and reports the choice", () => {
    const onChange = vi.fn();
    render(<SelectField label="Area" value="" placeholder="Choose your area" options={[{ value: "a", label: "Paradise Valley" }, { value: "b", label: "Millat Road" }]} onValueChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Area, Choose your area" }));
    fireEvent.click(screen.getByRole("radio", { name: "Millat Road" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });
});
