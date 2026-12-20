import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AddressPicker, Button, DataTable, MapFrame, MapMarker, MapPlot, StatCard, TableToolbar, type DataTableColumn, type TableSort } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

interface Order {
  id: string;
  customer: string;
  total: number;
  status: string;
}

const orders: Order[] = [
  { id: "NP-1042", customer: "Ayesha", total: 3200, status: "Packing" },
  { id: "NP-1043", customer: "Bilal", total: 450, status: "Placed" },
  { id: "NP-1044", customer: "Chaudhry", total: 12500, status: "On the way" },
];

const columns: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id, sortValue: (o) => o.id },
  { id: "customer", header: "Customer", cell: (o) => o.customer, sortValue: (o) => o.customer, hideOnPhone: true },
  { id: "total", header: "Total", cell: (o) => `PKR ${o.total}`, sortValue: (o) => o.total, align: "end" },
  { id: "status", header: "Status", cell: (o) => o.status },
];

const firstColumn = () => within(screen.getAllByRole("rowgroup")[1]!).getAllByRole("row").map((r) => within(r).getAllByRole("cell")[0]!.textContent);

describe("DataTable wrap", () => {
  it("marks a wrapping column's cells so long text can break", () => {
    render(<DataTable caption="Orders" columns={[{ id: "note", header: "Note", cell: () => "A long note", wrap: true }]} rows={[{ id: "1" }]} rowId={(r) => r.id} />);
    expect(screen.getByRole("cell", { name: "A long note" }).className).toContain("np-table__cell--wrap");
  });
});

describe("DataTable", () => {
  it("is a named table with column headers and one row per order", async () => {
    const { container } = render(<DataTable caption="Orders" columns={columns} rows={orders} rowId={(o) => o.id} />);
    expect(screen.getByRole("table", { name: "Orders" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Order", "Customer", "Total", "Status"]);
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("has a keyboard-reachable scroll region named after the table", () => {
    render(<DataTable caption="Orders" columns={columns} rows={orders} rowId={(o) => o.id} />);
    const region = screen.getByRole("region", { name: "Orders" });
    expect(region).toHaveAttribute("tabindex", "0");
  });

  it("sorts ascending, then descending, and says which column is sorted", async () => {
    render(<DataTable caption="Orders" columns={columns} rows={orders} rowId={(o) => o.id} />);
    const total = screen.getByRole("columnheader", { name: "Total" });
    expect(total).toHaveAttribute("aria-sort", "none");
    await userEvent.click(within(total).getByRole("button"));
    expect(total).toHaveAttribute("aria-sort", "ascending");
    expect(firstColumn()).toEqual(["NP-1043", "NP-1042", "NP-1044"]);
    expect(screen.getByRole("status")).toHaveTextContent("Sorted by Total, ascending");
    await userEvent.click(within(total).getByRole("button"));
    expect(total).toHaveAttribute("aria-sort", "descending");
    expect(firstColumn()).toEqual(["NP-1044", "NP-1042", "NP-1043"]);
    expect(screen.getByRole("columnheader", { name: "Order" })).toHaveAttribute("aria-sort", "none");
  });

  it("sorts text in natural order, so numbers inside it count as numbers", async () => {
    const rows = [{ id: "NP-10", customer: "a", total: 1, status: "" }, { id: "NP-9", customer: "b", total: 2, status: "" }, { id: "NP-100", customer: "c", total: 3, status: "" }];
    render(<DataTable caption="Orders" columns={columns} rows={rows} rowId={(o) => o.id} defaultSort={{ column: "id", direction: "ascending" }} />);
    expect(firstColumn()).toEqual(["NP-9", "NP-10", "NP-100"]);
  });

  it("only offers sorting on columns that can be sorted", () => {
    render(<DataTable caption="Orders" columns={columns} rows={orders} rowId={(o) => o.id} />);
    expect(within(screen.getByRole("columnheader", { name: "Status" })).queryByRole("button")).toBeNull();
    expect(screen.getByRole("columnheader", { name: "Status" })).not.toHaveAttribute("aria-sort");
  });

  it("leaves the order alone and reports the choice when the page sorts", async () => {
    const onSortChange = vi.fn();
    render(<DataTable caption="Orders" columns={columns} rows={orders} rowId={(o) => o.id} manualSort onSortChange={onSortChange} />);
    await userEvent.click(within(screen.getByRole("columnheader", { name: "Total" })).getByRole("button"));
    expect(onSortChange).toHaveBeenCalledWith({ column: "total", direction: "ascending" });
    expect(firstColumn()).toEqual(["NP-1042", "NP-1043", "NP-1044"]);
  });

  it("can be controlled", async () => {
    function Controlled() {
      const [sort, setSort] = useState<TableSort | null>({ column: "customer", direction: "descending" });
      return <DataTable caption="Orders" columns={columns} rows={orders} rowId={(o) => o.id} sort={sort} onSortChange={setSort} />;
    }
    render(<Controlled />);
    expect(firstColumn()).toEqual(["NP-1044", "NP-1043", "NP-1042"]);
    await userEvent.click(within(screen.getByRole("columnheader", { name: "Customer" })).getByRole("button"));
    expect(firstColumn()).toEqual(["NP-1042", "NP-1043", "NP-1044"]);
  });

  describe("selection", () => {
    const table = (extra: Partial<React.ComponentProps<typeof DataTable<Order>>> = {}) => (
      <DataTable
        caption="Orders"
        columns={columns}
        rows={orders}
        rowId={(o) => o.id}
        selectable
        rowLabel={(o) => `order ${o.id}`}
        bulkActions={(ids) => <Button>Mark {ids.length} as packed</Button>}
        {...extra}
      />
    );

    it("names each row's check box after the order", () => {
      render(table());
      expect(screen.getByRole("checkbox", { name: "Select order NP-1042" })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeInTheDocument();
    });

    it("shows the bulk bar with a count and the actions once a row is chosen, and hides it when none is", async () => {
      render(table());
      expect(screen.queryByText("1 selected")).toBeNull();
      await userEvent.click(screen.getByRole("checkbox", { name: "Select order NP-1043" }));
      expect(screen.getByText("1 selected")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Mark 1 as packed" })).toBeInTheDocument();
      await userEvent.click(screen.getByRole("checkbox", { name: "Select order NP-1043" }));
      expect(screen.queryByText("1 selected")).toBeNull();
    });

    it("selects all, shows a mixed state for some, and clears", async () => {
      render(table());
      const all = screen.getByRole("checkbox", { name: "Select all rows" });
      await userEvent.click(screen.getByRole("checkbox", { name: "Select order NP-1042" }));
      expect(all).toHaveAttribute("aria-checked", "mixed");
      await userEvent.click(all);
      expect(screen.getByText("3 selected")).toBeInTheDocument();
      expect(all).toHaveAttribute("aria-checked", "true");
      await userEvent.click(screen.getByRole("button", { name: "Clear selection" }));
      expect(screen.queryByText("3 selected")).toBeNull();
      expect(all).toHaveAttribute("aria-checked", "false");
    });

    it("reports the chosen ids and marks the chosen rows", async () => {
      const onSelectedChange = vi.fn();
      render(table({ onSelectedChange }));
      await userEvent.click(screen.getByRole("checkbox", { name: "Select order NP-1044" }));
      expect(onSelectedChange).toHaveBeenLastCalledWith(["NP-1044"]);
      const row = screen.getByRole("checkbox", { name: "Select order NP-1044" }).closest("tr");
      expect(row).toHaveAttribute("data-selected");
    });

    it("has no accessibility problems with rows selected", async () => {
      const { container } = render(table({ defaultSelected: ["NP-1042", "NP-1043"] }));
      expect(await a11yProblems(container)).toEqual([]);
    });
  });

  it("shows the empty message in place of rows", () => {
    render(<DataTable caption="Orders" columns={columns} rows={[]} rowId={(o) => o.id} empty={<p>No orders match.</p>} />);
    expect(screen.getByText("No orders match.")).toBeInTheDocument();
  });

  it("shows placeholder rows and says it is busy while loading", async () => {
    const { container } = render(<DataTable caption="Orders" columns={columns} rows={[]} rowId={(o) => o.id} loading loadingRows={3} selectable />);
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("can show the caption above the table", () => {
    render(<DataTable caption="Orders" captionVisible columns={columns} rows={orders} rowId={(o) => o.id} />);
    expect(screen.getByText("Orders", { selector: "caption" })).not.toHaveClass("np-sr-only");
  });
});

describe("TableToolbar", () => {
  it("puts search, filters and actions in one row", () => {
    render(<TableToolbar search={<input aria-label="Search orders" />} filters={<button type="button">Packing</button>} actions={<button type="button">Export</button>} />);
    expect(screen.getByRole("textbox", { name: "Search orders" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export" })).toBeInTheDocument();
  });
});

describe("StatCard", () => {
  it("shows the label and value", async () => {
    const { container } = render(<StatCard label="Orders today" value="48" />);
    expect(screen.getByText("Orders today")).toBeInTheDocument();
    expect(screen.getByText("48")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("says the change in words for screen readers and marks good and bad news", () => {
    const { container, rerender } = render(<StatCard label="Orders today" value="48" delta={{ value: "12%", direction: "up", comparedTo: "than last week" }} />);
    expect(screen.getByText("Up 12% than last week")).toBeInTheDocument();
    expect(container.querySelector(".np-stat__delta")).toHaveAttribute("data-tone", "good");
    rerender(<StatCard label="Orders today" value="48" delta={{ value: "12%", direction: "down", comparedTo: "than last week" }} />);
    expect(screen.getByText("Down 12% than last week")).toBeInTheDocument();
    expect(container.querySelector(".np-stat__delta")).toHaveAttribute("data-tone", "bad");
  });

  it("treats a fall as good news when asked, such as fewer cancellations", () => {
    const { container } = render(<StatCard label="Cancelled" value="3" delta={{ value: "2", direction: "down", goodDirection: "down" }} />);
    expect(container.querySelector(".np-stat__delta")).toHaveAttribute("data-tone", "good");
  });

  it("shows no arrow and a quiet tone when nothing changed", () => {
    const { container } = render(<StatCard label="Rating" value="4.6" delta={{ value: "0", direction: "flat" }} />);
    expect(screen.getByText("No change 0")).toBeInTheDocument();
    expect(container.querySelector(".np-stat__delta")).toHaveAttribute("data-tone", "flat");
    expect(container.querySelector(".np-stat__arrow svg")).toBeNull();
  });
});

describe("MapMarker and MapFrame", () => {
  it("is decorative unless it has a label", () => {
    const { container, rerender } = render(<MapMarker kind="rider" />);
    expect(container.querySelector("[role=img]")).toBeNull();
    rerender(<MapMarker kind="rider" label="Your rider" />);
    expect(screen.getByRole("img", { name: "Your rider" })).toBeInTheDocument();
  });

  it("frames whatever map the app plugs in and can hold a centred pin", async () => {
    const { container } = render(
      <MapFrame centerPin label="Delivery map">
        <div>App map</div>
      </MapFrame>,
    );
    expect(screen.getByRole("group", { name: "Delivery map" })).toBeInTheDocument();
    expect(screen.getByText("App map")).toBeInTheDocument();
    expect(container.querySelector(".np-map__center .np-marker")).not.toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("lifts the pin while the map moves", () => {
    const { container } = render(<MapFrame centerPin lifted />);
    expect(container.querySelector(".np-marker--lifted")).not.toBeNull();
  });
});

describe("MapPlot", () => {
  const points = [
    { id: "nursery", kind: "nursery" as const, label: "Green Corner Nursery", x: 20, y: 70 },
    { id: "rider", kind: "rider" as const, label: "Your rider", x: 50, y: 50 },
    { id: "home", kind: "home" as const, label: "Your address", x: 80, y: 30 },
  ];

  it("puts each marker where it belongs and names it", async () => {
    const { container } = render(<MapPlot points={points} route={["nursery", "rider", "home"]} label="Rider on the way" />);
    expect(screen.getByRole("group", { name: "Rider on the way" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Your rider" })).toBeInTheDocument();
    const spots = [...container.querySelectorAll<HTMLElement>(".np-plot__point")].map((el) => [el.style.left, el.style.top]);
    expect(spots).toEqual([["20%", "70%"], ["50%", "50%"], ["80%", "30%"]]);
    expect(container.querySelector(".np-plot__route")?.getAttribute("points")).toBe("20,70 50,50 80,30");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("draws no route for fewer than two places", () => {
    const { container } = render(<MapPlot points={points.slice(0, 1)} route={["nursery"]} />);
    expect(container.querySelector(".np-plot__route")).toBeNull();
    expect(screen.getByRole("img", { name: "Green Corner Nursery" })).toBeInTheDocument();
  });

  it("skips route ids it does not know", () => {
    const { container } = render(<MapPlot points={points} route={["nursery", "missing", "home"]} />);
    expect(container.querySelector(".np-plot__route")?.getAttribute("points")).toBe("20,70 80,30");
  });
});

describe("AddressPicker", () => {
  const address = { line: "House 12, Street 4", area: "Madina Town, Faisalabad" };

  it("shows the address under the pin and confirms it", async () => {
    const onConfirm = vi.fn();
    const { container } = render(<AddressPicker map={<div>App map</div>} address={address} onConfirm={onConfirm} onUseLocation={() => {}} />);
    expect(screen.getByText("House 12, Street 4")).toBeInTheDocument();
    expect(screen.getByText("Madina Town, Faisalabad")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirm location" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("says it is finding the address and blocks confirming while the map moves", () => {
    render(<AddressPicker map={<div />} address={address} moving onConfirm={() => {}} />);
    expect(screen.getByText("Finding the address")).toBeInTheDocument();
    expect(screen.queryByText("House 12, Street 4")).toBeNull();
    expect(screen.getByRole("button", { name: "Confirm location" })).toBeDisabled();
  });

  it("blocks confirming before there is an address", () => {
    render(<AddressPicker map={<div />} onConfirm={() => {}} />);
    expect(screen.getByRole("button", { name: "Confirm location" })).toBeDisabled();
  });

  it("offers Use my location only when the app can supply it", async () => {
    const onUseLocation = vi.fn();
    const { rerender } = render(<AddressPicker map={<div />} address={address} onConfirm={() => {}} />);
    expect(screen.queryByRole("button", { name: "Use my location" })).toBeNull();
    rerender(<AddressPicker map={<div />} address={address} onConfirm={() => {}} onUseLocation={onUseLocation} />);
    await userEvent.click(screen.getByRole("button", { name: "Use my location" }));
    expect(onUseLocation).toHaveBeenCalledTimes(1);
  });

  it("holds the search and extra fields the app adds", () => {
    render(
      <AddressPicker map={<div />} address={address} onConfirm={() => {}} search={<input aria-label="Search address" />}>
        <input aria-label="House number" />
      </AddressPicker>,
    );
    expect(screen.getByRole("textbox", { name: "Search address" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "House number" })).toBeInTheDocument();
  });
});
