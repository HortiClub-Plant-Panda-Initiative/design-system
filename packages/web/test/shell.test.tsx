import { act, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Home, Package, ShoppingCart, Users } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  Banner,
  Breadcrumb,
  EmptyState,
  ErrorState,
  Footer,
  Header,
  Mascot,
  revealHeader,
  PageHeader,
  Pagination,
  pageSlots,
  PortalLayout,
  SearchBar,
  Sidebar,
  TopStrip,
} from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Mascot", () => {
  it("has a light and a dark drawing for the pose and is decorative by default", () => {
    const { container } = render(<Mascot pose="empty-cart" />);
    const imgs = container.querySelectorAll("img");
    expect(imgs).toHaveLength(2);
    expect(imgs[0]).toHaveAttribute("src", "/mascot/empty-cart-light.svg");
    expect(imgs[1]).toHaveAttribute("src", "/mascot/empty-cart-dark.svg");
    expect(imgs[0]).toHaveAttribute("alt", "");
  });

  it("serves from another folder when the app puts the files elsewhere", () => {
    const { container } = render(<Mascot pose="happy" base="/assets/panda/" />);
    expect(container.querySelector("img")).toHaveAttribute("src", "/assets/panda/happy-light.svg");
  });
});

describe("EmptyState and ErrorState", () => {
  it("shows the mascot, a real heading, the words and the next step for an empty screen", async () => {
    const { container } = render(<EmptyState title="Your cart is empty" description="Plants you add show up here." action={<a href="/plants">Browse plants</a>} />);
    expect(screen.getByRole("heading", { level: 2, name: "Your cart is empty" })).toBeInTheDocument();
    expect(screen.getByText("Plants you add show up here.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse plants" })).toBeInTheDocument();
    expect(container.querySelector("img")).toHaveAttribute("src", "/mascot/empty-cart-light.svg");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("lets the page set the heading level", () => {
    render(<EmptyState title="No orders yet" headingLevel={1} pose="happy" />);
    expect(screen.getByRole("heading", { level: 1, name: "No orders yet" })).toBeInTheDocument();
  });

  it("never shows the mascot on an error and gives each kind its own words", async () => {
    const { container, rerender } = render(<ErrorState kind="offline" action={<button type="button">Try again</button>} />);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("heading", { name: "You are offline" })).toBeInTheDocument();
    expect(screen.getByText("Check your connection and try again.")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
    rerender(<ErrorState kind="not-found" />);
    expect(screen.getByRole("heading", { name: "We could not find that page" })).toBeInTheDocument();
    rerender(<ErrorState />);
    expect(screen.getByRole("heading", { name: "This did not load" })).toBeInTheDocument();
  });

  it("uses your own title and description over the preset", () => {
    render(<ErrorState kind="failed" title="Payment did not go through" description="Your card was not charged. Check the number and try again." />);
    expect(screen.getByRole("heading", { name: "Payment did not go through" })).toBeInTheDocument();
    expect(screen.queryByText("This did not load")).toBeNull();
  });

  it("keeps the voice calm: no preset says sorry, oops or uses an exclamation mark", () => {
    for (const kind of ["offline", "failed", "not-found"] as const) {
      const { container, unmount } = render(<ErrorState kind={kind} />);
      expect(container.textContent).not.toMatch(/sorry|oops|!/i);
      unmount();
    }
  });
});

describe("Banner", () => {
  it("interrupts only for danger", () => {
    const { rerender } = render(<Banner tone="danger" title="Address not saved">Add a house number and try again.</Banner>);
    expect(screen.getByRole("alert")).toHaveTextContent("Address not saved");
    for (const tone of ["info", "success", "warning"] as const) {
      rerender(<Banner tone={tone} title="Delivery is slower today" />);
      expect(screen.queryByRole("alert")).toBeNull();
      expect(screen.getByRole("status")).toHaveTextContent("Delivery is slower today");
    }
  });

  it("carries an icon for every tone and has no accessibility problems", async () => {
    for (const tone of ["info", "success", "warning", "danger"] as const) {
      const { container, unmount } = render(<Banner tone={tone} title="Title">Text</Banner>);
      expect(container.querySelector(".np-banner__icon svg")).not.toBeNull();
      expect(await a11yProblems(container)).toEqual([]);
      unmount();
    }
  });

  it("closes through a named key and shows an action", async () => {
    const onDismiss = vi.fn();
    render(
      <Banner title="Delivery is slower today" onDismiss={onDismiss} action={<button type="button">See details</button>}>
        Expect about 60 minutes.
      </Banner>,
    );
    expect(screen.getByRole("button", { name: "See details" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("has no close key unless asked", () => {
    render(<Banner title="Delivers to Madina Town" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("Breadcrumb", () => {
  const items = [{ label: "Home", href: "/" }, { label: "Plants", href: "/plants" }, { label: "Money plant" }];

  it("links the steps, marks the last as the current page and hides the arrows from screen readers", async () => {
    const { container } = render(<Breadcrumb items={items} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/", "/plants"]);
    expect(screen.getByText("Money plant")).toHaveAttribute("aria-current", "page");
    expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("pageSlots", () => {
  it("shows every page when there are few", () => {
    expect(pageSlots(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageSlots(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("keeps seven slots with gaps when there are many", () => {
    expect(pageSlots(1, 20)).toEqual([1, 2, 3, 4, 5, "gap-end", 20]);
    expect(pageSlots(3, 20)).toEqual([1, 2, 3, 4, 5, "gap-end", 20]);
    expect(pageSlots(10, 20)).toEqual([1, "gap-start", 9, 10, 11, "gap-end", 20]);
    expect(pageSlots(18, 20)).toEqual([1, "gap-start", 16, 17, 18, 19, 20]);
    expect(pageSlots(20, 20)).toEqual([1, "gap-start", 16, 17, 18, 19, 20]);
    for (let p = 1; p <= 20; p++) expect(pageSlots(p, 20)).toHaveLength(7);
  });
});

describe("Pagination", () => {
  it("marks the current page, moves on click and disables Previous on page 1", async () => {
    const onPageChange = vi.fn();
    const { container } = render(<Pagination page={1} pageCount={9} onPageChange={onPageChange} />);
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(within(nav).getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("button", { name: "Previous page" })).toBeDisabled();
    await userEvent.click(within(nav).getByRole("button", { name: "Page 4" }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);
    await userEvent.click(within(nav).getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("disables Next on the last page and writes the status for phones", () => {
    render(<Pagination page={9} pageCount={9} onPageChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(screen.getByText("Page 9 of 9")).toBeInTheDocument();
  });

  it("renders real links when given hrefFor", async () => {
    const { container } = render(<Pagination page={2} pageCount={5} hrefFor={(p) => `/plants?page=${p}`} />);
    expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "/plants?page=3");
    expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("renders nothing for a single page", () => {
    const { container } = render(<Pagination page={1} pageCount={1} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("TopStrip", () => {
  const links = [
    { label: "Nursery Panda", href: "/", current: true },
    { label: "Sell with us", href: "https://vendor.example.com" },
    { label: "Become a rider", href: "https://rider.example.com" },
  ];

  it("shows each partner link as a real anchor inside a named navigation", async () => {
    const { container } = render(<TopStrip links={links} label="Our sites" />);
    const nav = screen.getByRole("navigation", { name: "Our sites" });
    const anchors = within(nav).getAllByRole("link");
    expect(anchors).toHaveLength(3);
    expect(anchors[1]).toHaveAttribute("href", "https://vendor.example.com");
    expect(anchors[1]).toHaveTextContent("Sell with us");
    expect(anchors[0]).toHaveAttribute("aria-current", "page");
    expect(anchors[1]).not.toHaveAttribute("aria-current");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("renders nothing when there are no links", () => {
    const { container } = render(<TopStrip links={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("Header", () => {
  const header = (props: Partial<React.ComponentProps<typeof Header>> = {}) => (
    <Header
      logo={<a href="/">Nursery Panda</a>}
      city={<button type="button">Faisalabad</button>}
      search={<SearchBar label="Search plants" />}
      actions={<button type="button">Cart</button>}
      categories={
        <ul>
          <li>
            <a href="/indoor">Indoor</a>
          </li>
        </ul>
      }
      {...props}
    />
  );

  it("puts the logo, city, search, cart and a named category row in a banner landmark", async () => {
    const { container } = render(header());
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nursery Panda" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Faisalabad" })).toBeInTheDocument();
    expect(screen.getByRole("search", { name: "Search plants" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cart" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Categories" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("leaves out what it is not given", () => {
    render(<Header logo={<span>Nursery Panda</span>} />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  describe("hide on scroll", () => {
    let frames: FrameRequestCallback[] = [];
    const scrollTo = (y: number) => {
      act(() => {
        Object.defineProperty(window, "scrollY", { value: y, configurable: true });
        window.dispatchEvent(new Event("scroll"));
        const run = frames;
        frames = [];
        run.forEach((cb) => cb(0));
      });
    };
    beforeEach(() => {
      frames = [];
      vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => frames.push(cb));
      Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    });
    afterEach(() => vi.restoreAllMocks());

    it("hides going down and comes back going up or near the top (27B)", () => {
      render(header());
      const el = screen.getByRole("banner");
      scrollTo(300);
      expect(el).toHaveAttribute("data-hidden");
      scrollTo(250);
      expect(el).not.toHaveAttribute("data-hidden");
      scrollTo(400);
      expect(el).toHaveAttribute("data-hidden");
      scrollTo(20);
      expect(el).not.toHaveAttribute("data-hidden");
    });

    it("comes back when the page asks for it, for example after a plant goes in the cart", () => {
      render(header());
      const el = screen.getByRole("banner");
      scrollTo(300);
      expect(el).toHaveAttribute("data-hidden");
      act(() => revealHeader());
      expect(el).not.toHaveAttribute("data-hidden");
      // Scrolling on hides it again as before.
      scrollTo(500);
      expect(el).toHaveAttribute("data-hidden");
    });

    it("stays put when hideOnScroll is off", () => {
      render(header({ hideOnScroll: false }));
      scrollTo(500);
      expect(screen.getByRole("banner")).not.toHaveAttribute("data-hidden");
    });
  });
});

describe("Footer", () => {
  it("gives each link column a heading and a named navigation", async () => {
    const { container } = render(
      <Footer
        logo={<span>Nursery Panda</span>}
        tagline="Plants from nurseries near you."
        columns={[
          { title: "Shop", links: [{ label: "Indoor plants", href: "/indoor" }, { label: "Pots", href: "/pots" }] },
          { title: "Help", links: [{ label: "Delivery", href: "/delivery" }] },
        ]}
        legal="2026 Nursery Panda"
      />,
    );
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(within(screen.getByRole("navigation", { name: "Shop" })).getAllByRole("link")).toHaveLength(2);
    expect(screen.getByRole("heading", { level: 2, name: "Help" })).toBeInTheDocument();
    expect(screen.getByText("Plants from nurseries near you.")).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Sidebar", () => {
  const items = [
    { id: "home", label: "Home", href: "/", icon: <Home aria-hidden="true" /> },
    { id: "orders", label: "Orders", href: "/orders", icon: <ShoppingCart aria-hidden="true" />, count: 3, countLabel: "new orders" },
    { id: "plants", label: "Plants", href: "/plants", icon: <Package aria-hidden="true" /> },
    { id: "team", label: "Team", href: "/team", icon: <Users aria-hidden="true" /> },
  ];

  it("marks the current page and counts new orders in words", async () => {
    const { container } = render(<Sidebar items={items} current="orders" label="Vendor" />);
    const nav = screen.getByRole("navigation", { name: "Vendor" });
    expect(within(nav).getByRole("link", { name: /Orders/ })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getAllByRole("link").filter((a) => a.hasAttribute("aria-current"))).toHaveLength(1);
    expect(within(nav).getByRole("link", { name: /^Orders\s?3 new orders$/ })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("hides a count of zero", () => {
    render(<Sidebar items={[{ ...items[1]!, count: 0 }]} current="orders" />);
    expect(screen.getByRole("link", { name: "Orders" })).toBeInTheDocument();
  });

  it("keeps every label for screen readers when collapsed", () => {
    render(<Sidebar items={items} current="home" collapsed />);
    expect(screen.getByRole("link", { name: "Plants" })).toBeInTheDocument();
  });

  it("tells the page which item was chosen", async () => {
    const onSelect = vi.fn((_id: string, e: { preventDefault: () => void }) => e.preventDefault());
    render(<Sidebar items={items} current="home" onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("link", { name: "Plants" }));
    expect(onSelect).toHaveBeenCalledWith("plants", expect.anything());
  });

  it("shows the brand and footer for computers", () => {
    render(<Sidebar items={items} current="home" brand={<b>Vendor portal</b>} footer={<button type="button">Sign out</button>} />);
    expect(screen.getByText("Vendor portal")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });
});

describe("PortalLayout and PageHeader", () => {
  it("holds the side menu, the top bar and the page together", async () => {
    const { container } = render(
      <PortalLayout sidebar={<Sidebar items={[{ id: "home", label: "Home", href: "/", icon: <Home aria-hidden="true" /> }]} current="home" />} topbar={<span>Green Corner Nursery</span>}>
        <PageHeader title="Orders" description="New and past orders." actions={<button type="button">Export</button>} />
      </PortalLayout>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Orders" })).toBeInTheDocument();
    expect(screen.getByText("Green Corner Nursery")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });
});
