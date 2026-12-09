import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Trash } from "lucide-react-native";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Accordion, ActionSheet, Button, Dialog, Sheet, Tabs, Text, ToastProvider, useToast } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

afterEach(() => vi.useRealTimers());

describe("Sheet", () => {
  it("is a named dialog with a heading and a close key", () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Pick a time">
        <Text>Morning</Text>
      </Sheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "Pick a time" });
    expect(within(dialog).getByRole("heading", { name: "Pick a time" })).toBeInTheDocument();
    expect(within(dialog).getByText("Morning")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("draws nothing while closed", () => {
    render(
      <Sheet open={false} onClose={() => {}} title="Pick a time">
        <Text>Morning</Text>
      </Sheet>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("has no accessibility problems", async () => {
    render(
      <Sheet open onClose={() => {}} title="Pick a time">
        <Text>Morning</Text>
      </Sheet>,
    );
    expect(await a11yProblems(document.body)).toEqual([]);
  });
});

describe("Dialog", () => {
  it("asks a question and offers the answers", () => {
    const onYes = vi.fn();
    render(
      <Dialog
        open
        onClose={() => {}}
        title="Remove this plant?"
        description="It leaves your cart."
        actions={
          <Button onPress={onYes} variant="primary">
            Remove
          </Button>
        }
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "Remove this plant?" });
    expect(within(dialog).getByText("It leaves your cart.")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Remove" }));
    expect(onYes).toHaveBeenCalledOnce();
  });

  it("is not drawn while closed", () => {
    render(<Dialog open={false} onClose={() => {}} title="Remove this plant?" actions={null} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("ActionSheet", () => {
  it("closes first, then runs the chosen action", () => {
    const order: string[] = [];
    render(
      <ActionSheet
        open
        onClose={() => order.push("close")}
        title="Order options"
        actions={[
          { label: "Share", onPress: () => order.push("share") },
          { label: "Cancel order", icon: Trash, destructive: true, onPress: () => order.push("cancel") },
        ]}
      />,
    );
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["Share", "Cancel order"]);
    fireEvent.click(screen.getByRole("menuitem", { name: "Cancel order" }));
    expect(order).toEqual(["close", "cancel"]);
  });
});

function ToastButton({ options }: { options: Parameters<ReturnType<typeof useToast>["toast"]>[0] }) {
  const { toast } = useToast();
  return <Button onPress={() => toast(options)}>Show</Button>;
}

describe("Toast", () => {
  it("shows a status message that goes away on its own", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastButton options={{ title: "Added to cart", tone: "success" }} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(screen.getByRole("status")).toHaveTextContent("Added to cart");
    act(() => {
      vi.advanceTimersByTime(4100);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("interrupts for a danger message", () => {
    render(
      <ToastProvider>
        <ToastButton options={{ title: "Payment failed", tone: "danger" }} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Payment failed");
  });

  it("runs the action and closes", () => {
    const undo = vi.fn();
    render(
      <ToastProvider>
        <ToastButton options={{ title: "Plant removed", action: { label: "Undo", onPress: undo } }} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledOnce();
    expect(screen.queryByText("Plant removed")).not.toBeInTheDocument();
  });

  it("keeps an action toast up longer", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastButton options={{ title: "Plant removed", action: { label: "Undo", onPress: () => {} } }} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("Plant removed")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3200);
    });
    expect(screen.queryByText("Plant removed")).not.toBeInTheDocument();
  });

  it("keeps at most three on screen", () => {
    function Many() {
      const { toast } = useToast();
      return <Button onPress={() => ["a", "b", "c", "d"].forEach((t) => toast({ title: `Message ${t}` }))}>Show</Button>;
    }
    render(
      <ToastProvider>
        <Many />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(screen.getAllByRole("status")).toHaveLength(3);
    expect(screen.queryByText("Message a")).not.toBeInTheDocument();
  });

  it("is refused without a provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ToastButton options={{ title: "x" }} />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });
});

describe("Tabs", () => {
  it("marks the chosen tab and moves", () => {
    function T() {
      const [v, setV] = useState("open");
      return <Tabs label="Orders" value={v} onValueChange={setV} items={[{ value: "open", label: "Open", count: 3 }, { value: "past", label: "Past" }]} />;
    }
    render(<T />);
    expect(screen.getByRole("tablist", { name: "Orders" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Open 3" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "Past" }));
    expect(screen.getByRole("tab", { name: "Past" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Open 3" })).toHaveAttribute("aria-selected", "false");
  });
});

describe("Accordion", () => {
  const items = [
    { value: "a", title: "How do I pay?", content: <Text>Cash on delivery.</Text> },
    { value: "b", title: "Can I change the address?", content: <Text>Before packing, yes.</Text> },
  ];

  it("opens one at a time by default", () => {
    render(<Accordion items={items} />);
    expect(screen.queryByText("Cash on delivery.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "How do I pay?" }));
    expect(screen.getByText("Cash on delivery.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "How do I pay?" })).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Can I change the address?" }));
    expect(screen.queryByText("Cash on delivery.")).not.toBeInTheDocument();
    expect(screen.getByText("Before packing, yes.")).toBeInTheDocument();
  });

  it("can keep several open and starts with defaults", () => {
    render(<Accordion items={items} multiple defaultOpen={["a"]} />);
    expect(screen.getByText("Cash on delivery.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Can I change the address?" }));
    expect(screen.getByText("Cash on delivery.")).toBeInTheDocument();
    expect(screen.getByText("Before packing, yes.")).toBeInTheDocument();
  });

  it("titles are headings", () => {
    render(<Accordion items={items} />);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <>
        <Accordion items={items} defaultOpen={["a"]} />
        <Tabs label="Orders" value="open" onValueChange={() => {}} items={[{ value: "open", label: "Open" }, { value: "past", label: "Past" }]} />
      </>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});
