import { fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, Card, HoursEditor, twelveHour, ImageUpload, LedgerRow, NavRow, NewOrderAlert, PhotoGrid, StickyActionBar, VendorOrderCard, VendorPlantRow, type DayHours } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

const week = (): DayHours[] => Array.from({ length: 7 }, (_, i) => ({ open: i < 6, from: "09:00", to: i === 0 ? "17:00" : "18:00" }));

describe("StickyActionBar", () => {
  it("holds its buttons and sits above the tab bar by default", () => {
    const { container } = render(
      <StickyActionBar>
        <Button>Save</Button>
      </StickyActionBar>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("np-action-bar--above-tabs");
  });
});

describe("VendorOrderCard", () => {
  const base = { orderNumber: "NP-1042", customerName: "Ayesha", itemsSummary: "2 plants and 1 pot", total: 3200, minutesWaiting: 5 };
  it("shows the customer, the items and how long a new order has waited", async () => {
    const { container } = render(<VendorOrderCard {...base} stage="new" actions={<Button>Accept</Button>} />);
    expect(screen.getByRole("heading", { name: "Ayesha" })).toBeInTheDocument();
    expect(screen.getByText("2 plants and 1 pot")).toBeInTheDocument();
    expect(screen.getByText(/waiting 5 min/)).toBeInTheDocument();
    expect(container.querySelector(".np-vorder--urgent")).not.toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });
  it("does not show waiting time once the order is accepted", () => {
    render(<VendorOrderCard {...base} stage="preparing" pickup />);
    expect(screen.queryByText(/waiting/)).toBeNull();
    expect(screen.getByText(/pickup/)).toBeInTheDocument();
  });
});

describe("NewOrderAlert", () => {
  const props = { orderNumber: "NP-1042", customerName: "Ayesha", itemsSummary: "2 plants", total: 3200 };
  it("is an alert dialog with Accept, Reject and Open order", async () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    const onOpen = vi.fn();
    render(<NewOrderAlert open {...props} onAccept={onAccept} onReject={onReject} onOpen={onOpen} />);
    const dialog = screen.getByRole("alertdialog", { name: "New order" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Accept" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Reject" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Open order" }));
    expect([onAccept, onReject, onOpen].map((f) => f.mock.calls.length)).toEqual([1, 1, 1]);
  });
  it("cannot be closed with Escape and shows a red line after 3 minutes", async () => {
    render(<NewOrderAlert open {...props} waitingSeconds={200} onAccept={() => {}} onReject={() => {}} onOpen={() => {}} />);
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("waiting more than 3 minutes");
  });
  it("renders nothing when closed", () => {
    render(<NewOrderAlert open={false} {...props} onAccept={() => {}} onReject={() => {}} onOpen={() => {}} />);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
});

describe("HoursEditor", () => {
  it("shows times for open days and Closed for a closed day", () => {
    render(<HoursEditor value={week()} onChange={() => {}} />);
    expect(screen.getByLabelText("Monday opens")).toHaveTextContent("9:00 AM");
    expect(twelveHour("19:30")).toBe("7:30 PM");
    expect(twelveHour("00:00")).toBe("12:00 AM");
    expect(screen.queryByLabelText("Sunday opens")).toBeNull();
    expect(screen.getByText("Closed")).toBeInTheDocument();
  });
  it("reports a changed day and copies Monday to every day", async () => {
    const onChange = vi.fn();
    render(<HoursEditor value={week()} onChange={onChange} />);
    await userEvent.click(screen.getByRole("switch", { name: "Monday" }));
    expect(onChange.mock.calls[0]![0][0].open).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Copy Monday to all days" }));
    const copied = onChange.mock.calls[1]![0] as DayHours[];
    expect(copied).toHaveLength(7);
    expect(copied.every((d) => d.to === "17:00")).toBe(true);
  });
  it("has no accessibility problems", async () => {
    const { container } = render(<HoursEditor value={week()} onChange={() => {}} />);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("ImageUpload", () => {
  it("hands the chosen file to the app", async () => {
    const onSelect = vi.fn();
    const { container } = render(<ImageUpload label="Logo" onSelect={onSelect} />);
    const file = new File(["x"], "logo.png", { type: "image/png" });
    await userEvent.upload(container.querySelector("input[type=file]")!, file);
    expect(onSelect).toHaveBeenCalledWith(file);
  });
  it("shows the picture with Change and Remove, and removes on request", async () => {
    const onRemove = vi.fn();
    render(<ImageUpload label="Logo" value="/logo.png" onSelect={() => {}} onRemove={onRemove} />);
    expect(screen.getByRole("img", { name: "Logo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remove Logo" }));
    expect(onRemove).toHaveBeenCalled();
  });
  it("shows progress while uploading and an error when it fails", async () => {
    const { rerender, container } = render(<ImageUpload label="Banner" status="uploading" progress={40} onSelect={() => {}} />);
    expect(screen.getByRole("progressbar", { name: "Uploading Banner" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose photo" })).toBeDisabled();
    rerender(<ImageUpload label="Banner" status="error" error="The photo is over 5 MB. Choose a smaller one." onSelect={() => {}} />);
    expect(screen.getByRole("alert")).toHaveTextContent("over 5 MB");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("LedgerRow", () => {
  it("writes money in with a plus and money out with a minus, for screen readers too", () => {
    const { container } = render(
      <>
        <LedgerRow kind="earning" title="Order NP-1042" date="9 Dec" amount={2880} note="After 10% commission" />
        <LedgerRow kind="payout" title="Payout" date="10 Dec" amount={5000} />
      </>,
    );
    const rows = container.querySelectorAll(".np-ledger__amount");
    expect(rows[0]).toHaveTextContent("Plus +PKR 2,880");
    expect(rows[1]).toHaveTextContent("Minus −PKR 5,000");
    expect(screen.getByText(/Earned, 9 Dec. After 10% commission/)).toBeInTheDocument();
  });
});

describe("NavRow", () => {
  it("is a link with a title, a line under it and a count", async () => {
    const { container } = render(<NavRow href="/more/team" title="Team" description="Who can sign in" count={2} countLabel="invites" />);
    const link = screen.getByRole("link", { name: /Team/ });
    expect(link).toHaveAttribute("href", "/more/team");
    expect(link).toHaveTextContent("Who can sign in");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("VendorPlantRow", () => {
  const base = { name: "Areca palm", price: 1200, stock: 8, available: true };
  it("changes stock and availability with one tap each", async () => {
    const onStock = vi.fn();
    const onAvailable = vi.fn();
    const { container } = render(<VendorPlantRow {...base} onStockChange={onStock} onAvailableChange={onAvailable} />);
    await userEvent.click(screen.getByRole("button", { name: "Increase areca palm stock" }));
    expect(onStock).toHaveBeenCalledWith(9);
    await userEvent.click(screen.getByRole("switch", { name: "Areca palm available" }));
    expect(onAvailable).toHaveBeenCalledWith(false);
    expect(await a11yProblems(container)).toEqual([]);
  });
  it("says Sold out at zero and Low stock near zero", () => {
    const { rerender } = render(<VendorPlantRow {...base} stock={0} onStockChange={() => {}} onAvailableChange={() => {}} />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    rerender(<VendorPlantRow {...base} stock={3} onStockChange={() => {}} onAvailableChange={() => {}} />);
    expect(screen.getByText("Low stock")).toBeInTheDocument();
    expect(screen.queryByText("Sold out")).toBeNull();
  });
});

describe("PhotoGrid", () => {
  it("adds many photos at once and removes one", async () => {
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    const { container } = render(<PhotoGrid label="Photos" photos={[{ id: "a", url: "/a.jpg" }, { id: "b", url: "/b.jpg" }]} onAdd={onAdd} onRemove={onRemove} />);
    expect(screen.getByText("Cover")).toBeInTheDocument();
    const input = container.querySelector("input[type=file]") as HTMLInputElement;
    expect(input.multiple).toBe(true);
    const files = [new File(["x"], "1.jpg", { type: "image/jpeg" }), new File(["y"], "2.png", { type: "image/png" })];
    fireEvent.change(input, { target: { files } });
    expect(onAdd).toHaveBeenCalledWith(files);
    await userEvent.click(screen.getByRole("button", { name: "Remove photo 2" }));
    expect(onRemove).toHaveBeenCalledWith("b");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("hides the add button when full and shows an error", () => {
    render(<PhotoGrid label="Photos" max={1} photos={[{ id: "a", url: "/a.jpg" }]} onAdd={() => {}} onRemove={() => {}} error="One photo is over 5 MB." />);
    expect(screen.queryByRole("button", { name: /add/i })).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("over 5 MB");
  });
});

describe("PhotoGrid order", () => {
  const photos = [
    { id: "a", url: "/a.jpg" },
    { id: "b", url: "/b.jpg" },
    { id: "c", url: "/c.jpg" },
  ];
  it("makes a photo the cover with a button", async () => {
    const onReorder = vi.fn();
    render(<PhotoGrid label="Photos" photos={photos} onAdd={() => {}} onRemove={() => {}} onReorder={onReorder} />);
    const covers = screen.getAllByRole("button", { name: "Make cover" });
    expect(covers).toHaveLength(2);
    await userEvent.click(covers[1]!);
    expect(onReorder).toHaveBeenCalledWith(["c", "a", "b"]);
  });
  it("moves a photo when it is dragged onto another", () => {
    const onReorder = vi.fn();
    const { container } = render(<PhotoGrid label="Photos" photos={photos} onAdd={() => {}} onRemove={() => {}} onReorder={onReorder} />);
    const items = container.querySelectorAll("li.np-photos__item[draggable='true']");
    const data = { setData: () => {}, files: [] };
    fireEvent.dragStart(items[2]!, { dataTransfer: data });
    fireEvent.drop(items[0]!, { dataTransfer: data });
    expect(onReorder).toHaveBeenCalledWith(["c", "a", "b"]);
  });
  it("has no Make cover without onReorder", () => {
    render(<PhotoGrid label="Photos" photos={photos} onAdd={() => {}} onRemove={() => {}} />);
    expect(screen.queryByRole("button", { name: "Make cover" })).toBeNull();
  });
});

describe("Card", () => {
  it("boxes its content, and the whole card can be a link", async () => {
    const { container } = render(
      <>
        <Card>Cash you hold</Card>
        <Card as="a" href="/deliveries/1" interactive>
          Order 1001
        </Card>
      </>,
    );
    expect(screen.getByText("Cash you hold").closest(".np-card")).not.toBeNull();
    const link = screen.getByRole("link", { name: "Order 1001" });
    expect(link).toHaveAttribute("href", "/deliveries/1");
    expect(link).toHaveClass("np-card--interactive");
    expect(await a11yProblems(container)).toEqual([]);
  });
});
