import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DataTable, DocumentViewer, ReasonDialog, type DataTableColumn } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("ReasonDialog", () => {
  const open = (onConfirm = vi.fn()) =>
    render(<ReasonDialog open onOpenChange={() => {}} title="Reject this nursery" description="The owner will read this." label="Reason" confirmLabel="Reject" onConfirm={onConfirm} />);

  it("keeps the confirm button off until a note is typed", async () => {
    open();
    const dialog = await screen.findByRole("dialog", { name: "Reject this nursery" });
    expect(within(dialog).getByRole("button", { name: "Reject" })).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText("Reason"), "   ");
    expect(within(dialog).getByRole("button", { name: "Reject" })).toBeDisabled();
    await userEvent.type(within(dialog).getByLabelText("Reason"), "Documents are blurry");
    expect(within(dialog).getByRole("button", { name: "Reject" })).toBeEnabled();
  });

  it("sends the trimmed note on confirm", async () => {
    const onConfirm = vi.fn();
    open(onConfirm);
    await userEvent.type(await screen.findByLabelText("Reason"), "  Pin is missing  ");
    await userEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(onConfirm).toHaveBeenCalledWith("Pin is missing");
  });

  it("closes with Cancel and forgets the note when reopened", async () => {
    function Demo() {
      const [isOpen, setOpen] = useState(true);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <ReasonDialog open={isOpen} onOpenChange={setOpen} title="Suspend" label="Reason" confirmLabel="Suspend" onConfirm={() => {}} />
        </>
      );
    }
    render(<Demo />);
    await userEvent.type(await screen.findByLabelText("Reason"), "Late");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await userEvent.click(screen.getByText("Open"));
    expect(await screen.findByLabelText("Reason")).toHaveValue("");
  });

  it("disables the buttons and shows the loading state while sending", async () => {
    render(<ReasonDialog open onOpenChange={() => {}} title="Cancel order" label="Reason" confirmLabel="Cancel order" busy onConfirm={() => {}} />);
    expect(await screen.findByRole("button", { name: "Cancel order" })).toHaveAttribute("aria-busy", "true");
  });

  it("has no accessibility problems", async () => {
    open();
    await screen.findByRole("dialog");
    expect(await a11yProblems(document.body)).toEqual([]);
  });
});

describe("DocumentViewer", () => {
  it("shows an image with its name and zoom buttons", async () => {
    render(<DocumentViewer open onOpenChange={() => {}} title="CNIC front" kind="image" src="/doc.png" alt="CNIC front side" />);
    const dialog = await screen.findByRole("dialog", { name: "CNIC front" });
    expect(within(dialog).getByRole("img", { name: "CNIC front side" })).toHaveAttribute("src", "/doc.png");
    expect(within(dialog).getByRole("button", { name: "Zoom in" })).toBeEnabled();
    expect(within(dialog).getByRole("button", { name: "Zoom out" })).toBeDisabled();
  });

  it("zooms in steps, stops at the limits and resets", async () => {
    render(<DocumentViewer open onOpenChange={() => {}} title="Licence" kind="image" src="/l.png" alt="Licence" />);
    const img = await screen.findByRole("img", { name: "Licence" });
    const zoomIn = screen.getByRole("button", { name: "Zoom in" });
    await userEvent.click(zoomIn);
    expect(img.style.getPropertyValue("--np-viewer-zoom")).toBe("1.5");
    await userEvent.click(zoomIn);
    await userEvent.click(zoomIn);
    await userEvent.click(zoomIn);
    expect(zoomIn).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Reset zoom" }));
    expect(img.style.getPropertyValue("--np-viewer-zoom")).toBe("1");
  });

  it("opens a PDF in a new tab instead of embedding it", async () => {
    render(<DocumentViewer open onOpenChange={() => {}} title="Trade licence" kind="pdf" src="https://files.example/x.pdf" />);
    const link = await screen.findByRole("link", { name: "Open in a new tab" });
    expect(link).toHaveAttribute("href", "https://files.example/x.pdf");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("says so when the file cannot load", async () => {
    render(<DocumentViewer open onOpenChange={() => {}} title="Licence" kind="image" src="/broken.png" alt="Licence" />);
    const img = await screen.findByRole("img", { name: "Licence" });
    img.dispatchEvent(new Event("error"));
    expect(await screen.findByRole("alert")).toHaveTextContent("This file could not be shown.");
  });

  it("has no accessibility problems", async () => {
    render(<DocumentViewer open onOpenChange={() => {}} title="Licence" kind="image" src="/l.png" alt="Licence" />);
    await screen.findByRole("dialog");
    expect(await a11yProblems(document.body)).toEqual([]);
  });
});

describe("DataTable phone cards", () => {
  interface Row { id: string; name: string; city: string }
  const columns: DataTableColumn<Row>[] = [
    { id: "name", header: "Name", cell: (r) => r.name },
    { id: "city", header: "City", cell: (r) => r.city },
  ];
  const rows = [{ id: "1", name: "Green Corner", city: "Lahore" }];

  it("labels every cell with its column when the cards layout is on", () => {
    const { container } = render(<DataTable caption="Nurseries" columns={columns} rows={rows} rowId={(r) => r.id} phoneLayout="cards" />);
    expect(container.firstElementChild).toHaveClass("np-table--cards");
    expect(screen.getByRole("cell", { name: "Green Corner" })).toHaveAttribute("data-label", "Name");
    expect(screen.getByRole("cell", { name: "Lahore" })).toHaveAttribute("data-label", "City");
  });

  it("keeps the scrolling table by default", () => {
    const { container } = render(<DataTable caption="Nurseries" columns={columns} rows={rows} rowId={(r) => r.id} />);
    expect(container.firstElementChild).not.toHaveClass("np-table--cards");
    expect(screen.getByRole("cell", { name: "Lahore" })).not.toHaveAttribute("data-label");
  });

  it("keeps hidden-on-phone columns in the cards unless asked", () => {
    const hide: DataTableColumn<Row>[] = [columns[0]!, { ...columns[1]!, hideOnPhone: true }];
    render(<DataTable caption="Nurseries" columns={hide} rows={rows} rowId={(r) => r.id} phoneLayout="cards" />);
    expect(screen.getByRole("cell", { name: "Lahore" })).toHaveClass("np-table__cell--phone-hidden");
  });
});

describe("DataTable row click", () => {
  interface Row { id: string; name: string }
  const columns: DataTableColumn<Row>[] = [
    { id: "name", header: "Name", cell: (r) => <a href={`#${r.id}`}>{r.name}</a> },
    { id: "act", header: "Act", cell: () => <button type="button">Edit</button> },
    { id: "city", header: "City", cell: () => "Lahore" },
  ];
  const rows = [{ id: "1", name: "Green Corner" }];

  it("opens the row when any plain part of it is clicked", async () => {
    const onRowClick = vi.fn();
    render(<DataTable caption="Nurseries" columns={columns} rows={rows} rowId={(r) => r.id} onRowClick={onRowClick} />);
    await userEvent.click(screen.getByRole("cell", { name: "Lahore" }));
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });

  it("leaves links and buttons inside the row alone", async () => {
    const onRowClick = vi.fn();
    render(<DataTable caption="Nurseries" columns={columns} rows={rows} rowId={(r) => r.id} onRowClick={onRowClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    await userEvent.click(screen.getByRole("link", { name: "Green Corner" }));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("is not clickable unless asked", () => {
    render(<DataTable caption="Nurseries" columns={columns} rows={rows} rowId={(r) => r.id} />);
    expect(screen.getAllByRole("row")[1]).not.toHaveAttribute("data-clickable");
  });
});
