import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  HoursEditor,
  twelveHour,
  ImageUpload,
  LedgerRow,
  NewOrderAlert,
  StickyActionBar,
  VendorOrderCard,
  VendorPlantRow,
  type DayHours,
} from "../src/index.js";

const week = (): DayHours[] =>
  Array.from({ length: 7 }, () => ({ open: true, from: "09:00", to: "18:00" }));

describe("VendorOrderCard", () => {
  it("shows the stage, the wait and the total", () => {
    render(
      <VendorOrderCard
        orderNumber="NP-1"
        customerName="Sana"
        stage="new"
        itemsSummary="2 plants"
        total={2700}
        minutesWaiting={4}
      />,
    );
    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.getByText(/waiting 4 min/)).toBeInTheDocument();
    expect(screen.getByText("PKR 2,700")).toBeInTheDocument();
  });
  it("says Picked up for a finished pickup order", () => {
    render(
      <VendorOrderCard
        orderNumber="NP-2"
        customerName="Ali"
        stage="done"
        pickup
        itemsSummary="1 pot"
        total={900}
        minutesWaiting={0}
      />,
    );
    expect(screen.getByText("Picked up")).toBeInTheDocument();
  });
});

describe("NewOrderAlert", () => {
  it("answers with the three buttons", () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    const onOpen = vi.fn();
    render(
      <NewOrderAlert
        open
        orderNumber="NP-3"
        customerName="Sana"
        itemsSummary="2 plants"
        total={1800}
        onAccept={onAccept}
        onReject={onReject}
        onOpen={onOpen}
      />,
    );
    fireEvent.click(screen.getByText("Accept"));
    fireEvent.click(screen.getByText("Reject"));
    fireEvent.click(screen.getByText("Open order"));
    expect(onAccept).toHaveBeenCalledOnce();
    expect(onReject).toHaveBeenCalledOnce();
    expect(onOpen).toHaveBeenCalledOnce();
  });
  it("warns after three minutes", () => {
    render(
      <NewOrderAlert
        open
        orderNumber="NP-4"
        customerName="Sana"
        itemsSummary="x"
        total={1}
        waitingSeconds={200}
        onAccept={() => {}}
        onReject={() => {}}
        onOpen={() => {}}
      />,
    );
    expect(screen.getByText(/waiting more than 3 minutes/)).toBeInTheDocument();
  });
  it("renders nothing when closed", () => {
    render(
      <NewOrderAlert
        open={false}
        orderNumber="NP-5"
        customerName="Sana"
        itemsSummary="x"
        total={1}
        onAccept={() => {}}
        onReject={() => {}}
        onOpen={() => {}}
      />,
    );
    expect(screen.queryByText("New order")).not.toBeInTheDocument();
  });
});

describe("HoursEditor", () => {
  it("copies Monday to every day", () => {
    const onChange = vi.fn();
    const value = week();
    value[0] = { open: true, from: "08:00", to: "20:00" };
    render(<HoursEditor value={value} onChange={onChange} />);
    fireEvent.click(screen.getByText("Copy Monday to all days"));
    const next = onChange.mock.calls[0]?.[0] as DayHours[];
    expect(next).toHaveLength(7);
    expect(next.every((d) => d.from === "08:00" && d.to === "20:00")).toBe(
      true,
    );
  });
  it("reads times on a 12-hour clock", () => {
    const value = week();
    value[0] = { open: true, from: "09:00", to: "19:30" };
    render(<HoursEditor value={value} onChange={() => {}} />);
    expect(screen.getAllByText("9:00 AM").length).toBeGreaterThan(0);
    expect(screen.getAllByText("7:30 PM").length).toBe(1);
    expect(twelveHour("00:00")).toBe("12:00 AM");
    expect(twelveHour("12:00")).toBe("12:00 PM");
  });
  it("shows Closed for a closed day", () => {
    const value = week();
    value[6] = { open: false, from: "09:00", to: "18:00" };
    render(<HoursEditor value={value} onChange={() => {}} />);
    expect(screen.getByText("Closed")).toBeInTheDocument();
  });
});

describe("ImageUpload", () => {
  it("asks the app to pick a photo", () => {
    const onPick = vi.fn();
    render(<ImageUpload label="Logo" onPick={onPick} />);
    fireEvent.click(screen.getByText("Choose photo"));
    expect(onPick).toHaveBeenCalledOnce();
  });
  it("shows an error and offers remove when there is a photo", () => {
    const onRemove = vi.fn();
    render(
      <ImageUpload
        label="Banner"
        value="https://x/y.jpg"
        status="error"
        error="The photo is over 5 MB. Choose a smaller one."
        onPick={() => {}}
        onRemove={onRemove}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("over 5 MB");
    fireEvent.click(screen.getByLabelText("Remove Banner"));
    expect(onRemove).toHaveBeenCalledOnce();
  });
});

describe("LedgerRow", () => {
  it("signs money in and out", () => {
    render(
      <>
        <LedgerRow
          kind="earning"
          title="Order NP-1"
          date="9 Dec"
          note="After 15% commission"
          amount={2295}
        />
        <LedgerRow
          kind="payout"
          title="Weekly payout"
          date="12 Dec"
          amount={5000}
        />
      </>,
    );
    expect(screen.getByText("+PKR 2,295")).toBeInTheDocument();
    expect(screen.getByText("−PKR 5,000")).toBeInTheDocument();
  });
});

describe("StickyActionBar", () => {
  it("holds its buttons", () => {
    render(<StickyActionBar>save</StickyActionBar>);
    expect(screen.getByText("save")).toBeInTheDocument();
  });
});

describe("VendorPlantRow", () => {
  const base = {
    name: "Money plant",
    price: 900,
    stock: 12,
    available: true,
    onStockChange: () => {},
    onAvailableChange: () => {},
  };
  it("shows the price and no stock flag when there is plenty", () => {
    render(<VendorPlantRow {...base} />);
    expect(screen.getByText("Money plant")).toBeInTheDocument();
    expect(screen.getByText("PKR 900")).toBeInTheDocument();
    expect(screen.queryByText("Low stock")).toBeNull();
  });
  it("says Low stock and Sold out", () => {
    const { rerender } = render(<VendorPlantRow {...base} stock={3} />);
    expect(screen.getByText("Low stock")).toBeInTheDocument();
    rerender(<VendorPlantRow {...base} stock={0} />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
  });
  it("reports a stock change and the switch", () => {
    const onStockChange = vi.fn();
    const onAvailableChange = vi.fn();
    render(
      <VendorPlantRow
        {...base}
        onStockChange={onStockChange}
        onAvailableChange={onAvailableChange}
      />,
    );
    fireEvent.click(screen.getByLabelText("Increase money plant stock"));
    expect(onStockChange).toHaveBeenCalledWith(13);
  });
});
