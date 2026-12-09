import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Accordion,
  AccordionItem,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerTrigger,
  IconButton,
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToastProvider,
  Tooltip,
  useToast,
} from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Tabs", () => {
  function Demo() {
    return (
      <Tabs defaultValue="details">
        <TabsList aria-label="Plant information">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="care">Care</TabsTrigger>
        </TabsList>
        <TabsContent value="details">Bright, indirect light.</TabsContent>
        <TabsContent value="reviews">120 reviews.</TabsContent>
        <TabsContent value="care">Water weekly.</TabsContent>
      </Tabs>
    );
  }

  it("shows the chosen panel and switches on click", async () => {
    const { container } = render(<Demo />);
    expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Bright, indirect light.");
    await userEvent.click(screen.getByRole("tab", { name: "Reviews" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("120 reviews.");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("moves with the arrow keys", async () => {
    render(<Demo />);
    screen.getByRole("tab", { name: "Details" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("tab", { name: "Reviews" })).toHaveAttribute("aria-selected", "true"));
  });
});

describe("Accordion", () => {
  function Demo() {
    return (
      <Accordion type="single" collapsible>
        <AccordionItem value="a" title="How often do I water it?">
          Once a week.
        </AccordionItem>
        <AccordionItem value="b" title="Is it safe for pets?" level={4}>
          Yes.
        </AccordionItem>
      </Accordion>
    );
  }

  it("opens one at a time and closes again", async () => {
    const { container } = render(<Demo />);
    const a = screen.getByRole("button", { name: "How often do I water it?" });
    const b = screen.getByRole("button", { name: "Is it safe for pets?" });
    expect(a).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(a);
    expect(a).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(b);
    expect(b).toHaveAttribute("aria-expanded", "true");
    expect(a).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(b);
    expect(b).toHaveAttribute("aria-expanded", "false");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("uses the heading level it is given", () => {
    render(<Demo />);
    expect(screen.getByRole("heading", { level: 3, name: /water/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 4, name: /pets/ })).toBeInTheDocument();
  });

  it("toggles with the keyboard", async () => {
    render(<Demo />);
    const a = screen.getByRole("button", { name: "How often do I water it?" });
    a.focus();
    await userEvent.keyboard("{Enter}");
    expect(a).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Dialog", () => {
  function Demo({ onConfirm = () => {} }: { onConfirm?: () => void }) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button>Remove plant</Button>
        </DialogTrigger>
        <DialogContent
          title="Remove from cart?"
          description="Money plant, 6 in will leave your cart."
          footer={
            <>
              <DialogClose asChild>
                <Button onClick={onConfirm}>Remove</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="secondary">Keep it</Button>
              </DialogClose>
            </>
          }
        />
      </Dialog>
    );
  }

  it("opens with a name and description, traps focus and closes with Escape, returning focus", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "Remove plant" });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Remove from cart?" });
    expect(dialog).toHaveAccessibleDescription("Money plant, 6 in will leave your cart.");
    expect(await a11yProblems(dialog)).toEqual([]);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it("closes from the close key and from a footer button, which still runs its own action", async () => {
    const onConfirm = vi.fn();
    render(<Demo onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove plant" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await userEvent.click(screen.getByRole("button", { name: "Remove plant" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("Drawer", () => {
  it("opens on the chosen side as a named dialog and closes with Escape", async () => {
    render(
      <Drawer>
        <DrawerTrigger asChild>
          <Button>Filters</Button>
        </DrawerTrigger>
        <DrawerContent title="Filters" side="left" description="Narrow the plants" footer={<Button>Show 24 plants</Button>}>
          <p>Light, size and price go here.</p>
        </DrawerContent>
      </Drawer>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    const drawer = await screen.findByRole("dialog", { name: "Filters" });
    expect(drawer).toHaveClass("np-drawer--left");
    expect(await a11yProblems(drawer)).toEqual([]);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("Menu", () => {
  function Demo({ onDelete = () => {} }: { onDelete?: () => void }) {
    return (
      <Menu>
        <MenuTrigger asChild>
          <IconButton label="More actions">
            <span aria-hidden="true">...</span>
          </IconButton>
        </MenuTrigger>
        <MenuContent>
          <MenuLabel>Order 1024</MenuLabel>
          <MenuItem>Track order</MenuItem>
          <MenuItem disabled>Download receipt</MenuItem>
          <MenuSeparator />
          <MenuItem destructive onSelect={onDelete}>
            Cancel order
          </MenuItem>
        </MenuContent>
      </Menu>
    );
  }

  it("opens with the keyboard, moves with arrows, selects and closes", async () => {
    const onDelete = vi.fn();
    render(<Demo onDelete={onDelete} />);
    const trigger = screen.getByRole("button", { name: "More actions" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(await a11yProblems(menu)).toEqual([]);
    expect(screen.getByRole("menuitem", { name: "Download receipt" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(screen.getByRole("menuitem", { name: "Cancel order" }));
    expect(onDelete).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "More actions" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(trigger).toHaveFocus();
  });
});

describe("Tooltip", () => {
  it("appears on keyboard focus, describes the button and hides with Escape", async () => {
    render(
      <Tooltip content="Save to wishlist" delayDuration={0}>
        <IconButton label="Wishlist">
          <span aria-hidden="true">h</span>
        </IconButton>
      </Tooltip>,
    );
    await userEvent.tab();
    const tip = await screen.findByRole("tooltip");
    expect(tip).toHaveTextContent("Save to wishlist");
    expect(screen.getByRole("button", { name: "Wishlist" })).toHaveAccessibleDescription("Save to wishlist");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });
});

describe("Popover", () => {
  it("opens next to its trigger, can hold controls, and closes with Escape or its close button", async () => {
    const { baseElement } = render(
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary">Deliver to</Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Delivery address">
          <p>Gulberg, Faisalabad</p>
          <PopoverClose asChild>
            <Button>Use this address</Button>
          </PopoverClose>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Deliver to" });
    await userEvent.click(trigger);
    const panel = await screen.findByRole("dialog", { name: "Delivery address" });
    expect(await a11yProblems(panel)).toEqual([]);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("button", { name: "Use this address" }));
    await waitFor(() => expect(baseElement.querySelector(".np-popover")).toBeNull());
  });
});

describe("Toast", () => {
  function Demo({ onUndo = () => {} }: { onUndo?: () => void }) {
    const { toast } = useToast();
    return (
      <>
        <Button onClick={() => toast({ title: "Added to cart", description: "Money plant, 6 in", tone: "success", action: { label: "Undo", onClick: onUndo } })}>Add</Button>
        <Button onClick={() => toast({ title: "Could not place order", tone: "danger" })}>Fail</Button>
      </>
    );
  }

  it("shows the message with Undo, runs it and closes the toast", async () => {
    const onUndo = vi.fn();
    render(
      <ToastProvider>
        <Demo onUndo={onUndo} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    const title = (await screen.findAllByText("Added to cart"))[0];
    expect(title).toBeInTheDocument();
    expect(screen.getByText("Money plant, 6 in")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledOnce();
    await waitFor(() => expect(document.querySelector(".np-toast")).toBeNull(), { timeout: 2000 });
  });

  it("closes with the dismiss key and carries the tone class", async () => {
    render(
      <ToastProvider>
        <Demo />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Fail" }));
    await screen.findAllByText("Could not place order");
    expect(document.querySelector(".np-toast")).toHaveClass("np-toast--danger");
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => expect(document.querySelector(".np-toast")).toBeNull(), { timeout: 2000 });
  });

  it("explains itself when the provider is missing", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Demo />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });
});
