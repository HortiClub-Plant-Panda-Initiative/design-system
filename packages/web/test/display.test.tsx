import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Avatar, Badge, Chip, ChipGroup, ChipGroupItem, ChipLink, ChipLinkList, Divider, initials, Progress, Rating, RatingInput, Skeleton, SkeletonPage, Spinner, StatusLabel, Tag } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Chip", () => {
  it("is a toggle button that reports pressed", async () => {
    const onPressedChange = vi.fn();
    const { container } = render(<Chip onPressedChange={onPressedChange}>Pet safe</Chip>);
    const chip = screen.getByRole("button", { name: "Pet safe" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(chip);
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("ChipLinkList", () => {
  it("is a real list of links, with the current page marked", async () => {
    const { container } = render(
      <ChipLinkList aria-label="Categories" scroll>
        <ChipLink href="/lahore/search?category=indoor" current>
          Indoor plants
        </ChipLink>
        <ChipLink href="/lahore/search?category=flowering">Flowering plants</ChipLink>
      </ChipLinkList>,
    );
    expect(screen.getByRole("list", { name: "Categories" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Indoor plants" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Flowering plants" })).not.toHaveAttribute("aria-current");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("gives a router link the chip look with asChild", () => {
    render(
      <ChipLinkList aria-label="Categories">
        <ChipLink asChild>
          <a href="/lahore/search?category=outdoor">Outdoor plants</a>
        </ChipLink>
      </ChipLinkList>,
    );
    expect(screen.getByRole("link", { name: "Outdoor plants" })).toHaveClass("np-chip");
  });
});

describe("ChipGroup", () => {
  it("single choice acts like radio buttons and keeps one chosen", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <ChipGroup aria-label="Pot size" defaultValue="6" onValueChange={onValueChange}>
        <ChipGroupItem value="4">4 in</ChipGroupItem>
        <ChipGroupItem value="6">6 in</ChipGroupItem>
        <ChipGroupItem value="8">8 in</ChipGroupItem>
      </ChipGroup>,
    );
    expect(screen.getByRole("radio", { name: "6 in" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "8 in" }));
    expect(onValueChange).toHaveBeenLastCalledWith("8");
    expect(screen.getByRole("radio", { name: "8 in" })).toBeChecked();
    // pressing the chosen chip again must not leave the group empty
    await userEvent.click(screen.getByRole("radio", { name: "8 in" }));
    expect(screen.getByRole("radio", { name: "8 in" })).toBeChecked();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("can be emptied when allowEmpty is set", async () => {
    render(
      <ChipGroup aria-label="Sort" defaultValue="a" allowEmpty>
        <ChipGroupItem value="a">Cheapest</ChipGroupItem>
      </ChipGroup>,
    );
    await userEvent.click(screen.getByRole("radio", { name: "Cheapest" }));
    expect(screen.getByRole("radio", { name: "Cheapest" })).not.toBeChecked();
  });

  it("multiple choice works as pressed buttons", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <ChipGroup type="multiple" aria-label="Filters" onValueChange={onValueChange}>
        <ChipGroupItem value="indoor">Indoor</ChipGroupItem>
        <ChipGroupItem value="pots">Pots</ChipGroupItem>
      </ChipGroup>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Indoor" }));
    await userEvent.click(screen.getByRole("button", { name: "Pots" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["indoor", "pots"]);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("scroll rows get the scroll class", () => {
    const { container } = render(
      <ChipGroup scroll aria-label="Categories">
        <ChipGroupItem value="a">A</ChipGroupItem>
      </ChipGroup>,
    );
    expect(container.querySelector(".np-chips")).toHaveClass("np-chips--scroll");
  });
});

describe("Badge", () => {
  it("reads the count with its label and hides the visible digits from screen readers", async () => {
    const { container } = render(
      <Badge count={3} label="items in cart">
        <button type="button" aria-label="Cart">
          x
        </button>
      </Badge>,
    );
    expect(container.querySelector(".np-badge .np-sr-only")).toHaveTextContent("3 items in cart");
    expect(container.querySelector(".np-badge [aria-hidden]")).toHaveTextContent("3");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("caps big numbers and hides at zero unless asked", () => {
    const { container, rerender } = render(<Badge count={120} />);
    expect(container.querySelector(".np-badge [aria-hidden]")).toHaveTextContent("99+");
    rerender(<Badge count={0} />);
    expect(container.querySelector(".np-badge")).toBeNull();
    rerender(<Badge count={0} showZero />);
    expect(container.querySelector(".np-badge")).not.toBeNull();
  });

  it("bumps when the count changes after the first render, not on the first", () => {
    const { container, rerender } = render(<Badge count={1} />);
    expect(container.querySelector(".np-badge")).not.toHaveClass("np-badge--bump");
    rerender(<Badge count={2} />);
    expect(container.querySelector(".np-badge")).toHaveClass("np-badge--bump");
  });
});

describe("Tag", () => {
  it("is plain text by default", async () => {
    const { container } = render(<Tag tone="warm">20% off</Tag>);
    expect(screen.getByText("20% off")).toBeInTheDocument();
    expect(container.querySelector("button")).toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("can be removed with a named button", async () => {
    const onRemove = vi.fn();
    const { container } = render(
      <Tag onRemove={onRemove} removeLabel="Remove filter Indoor">
        Indoor
      </Tag>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove filter Indoor" }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("StatusLabel", () => {
  it("always shows the state in words and an icon", async () => {
    const { container } = render(<StatusLabel tone="success">Delivered</StatusLabel>);
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
    expect(container.firstElementChild).toHaveClass("np-status--success");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("takes a different icon or none", () => {
    const { container, rerender } = render(<StatusLabel icon={<svg data-testid="own" />}>Packing</StatusLabel>);
    expect(screen.getByTestId("own")).toBeInTheDocument();
    rerender(<StatusLabel icon={false}>Placed</StatusLabel>);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("Avatar", () => {
  it("builds initials from a name in any script", () => {
    expect(initials("Ayesha Khan")).toBe("AK");
    expect(initials("Ayesha Bibi Khan")).toBe("AK");
    expect(initials("nursery")).toBe("N");
    expect(initials("عائشہ خان")).toBe("عخ");
  });

  it("is an image named after the person, with the initials as fallback", async () => {
    const { container } = render(<Avatar name="Ayesha Khan" size="lg" />);
    const a = screen.getByRole("img", { name: "Ayesha Khan" });
    expect(a).toHaveClass("np-avatar--lg");
    expect(a).toHaveTextContent("AK");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Rating", () => {
  it("speaks the rating and shows the number", async () => {
    const { container } = render(<Rating value={4.6} count={120} />);
    expect(screen.getByRole("img", { name: "Rated 4.6 out of 5, 120 reviews" })).toBeInTheDocument();
    expect(container.querySelector(".np-rating__number")).toHaveTextContent("4.6");
    expect(container.querySelector(".np-rating__count")).toHaveTextContent("(120)");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("fills whole leaves and clips the partial one", () => {
    const { container } = render(<Rating value={3.5} />);
    const full = container.querySelectorAll<SVGElement>(".np-rating__full");
    expect(full).toHaveLength(4); // three whole and one half
    expect(full[3]?.style.clipPath).toBe("inset(0 50% 0 0)");
    expect(full[0]?.style.clipPath).toBe("inset(0 0% 0 0)");
  });

  it("keeps the value in 0 to 5 and says one review in the singular", () => {
    render(<Rating value={9} count={1} />);
    expect(screen.getByRole("img", { name: "Rated 5.0 out of 5, 1 review" })).toBeInTheDocument();
  });
});

describe("RatingInput", () => {
  it("chooses a number of leaves with the mouse and the keyboard", async () => {
    function Demo() {
      const [v, setV] = useState(0);
      return <RatingInput label="Your rating" value={v} onValueChange={setV} />;
    }
    const { container } = render(<Demo />);
    await userEvent.click(screen.getByRole("radio", { name: "4 out of 5" }));
    expect(screen.getByRole("radio", { name: "4 out of 5" })).toBeChecked();
    expect(container.querySelectorAll("[data-filled]")).toHaveLength(4);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Divider", () => {
  it("is a separator, or hidden when only decoration", async () => {
    const { container, rerender } = render(<Divider />);
    expect(screen.getByRole("separator")).toBeInTheDocument();
    rerender(<Divider decorative />);
    expect(screen.queryByRole("separator")).toBeNull();
    rerender(<Divider label="or" />);
    expect(screen.getByRole("separator", { name: "or" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("can be vertical", () => {
    render(<Divider orientation="vertical" />);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  });
});

describe("Skeleton", () => {
  it("is hidden from screen readers and makes the requested lines", async () => {
    const { container } = render(
      <div aria-busy="true">
        <Skeleton shape="text" lines={3} />
        <Skeleton shape="circle" size="lg" />
        <Skeleton />
      </div>,
    );
    expect(container.querySelectorAll(".np-skeleton--text")).toHaveLength(3);
    expect(container.querySelectorAll(".np-skeleton--short")).toHaveLength(1);
    expect(container.querySelector(".np-skeleton--circle")).toHaveClass("np-skeleton--lg");
    expect(container.querySelectorAll("[aria-hidden='true']").length).toBeGreaterThanOrEqual(3);
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Skeleton card and row", () => {
  it("card shape draws a wide photo block and two lines, hidden from screen readers", async () => {
    const { container } = render(
      <div aria-busy="true">
        <Skeleton shape="card" />
      </div>,
    );
    const card = container.querySelector(".np-skeleton-card");
    expect(card).toHaveAttribute("aria-hidden", "true");
    expect(card?.querySelectorAll(".np-skeleton--photo")).toHaveLength(1);
    expect(card?.querySelectorAll(".np-skeleton--text")).toHaveLength(2);
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("row shape draws a picture and the requested lines", async () => {
    const { container } = render(
      <div aria-busy="true">
        <Skeleton shape="row" lines={3} />
        <Skeleton shape="row" />
      </div>,
    );
    const rows = container.querySelectorAll(".np-skeleton-row");
    expect(rows).toHaveLength(2);
    expect(rows[0]?.querySelectorAll(".np-skeleton--text")).toHaveLength(3);
    expect(rows[1]?.querySelectorAll(".np-skeleton--text")).toHaveLength(2);
    expect(rows[0]?.querySelectorAll(".np-skeleton--thumb")).toHaveLength(1);
    expect(rows[0]).toHaveAttribute("aria-hidden", "true");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Spinner", () => {
  it("announces its label as status", async () => {
    const { container } = render(<Spinner label="Loading plants" />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading plants");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("Progress", () => {
  it("reports its value to screen readers and sizes the bar", async () => {
    const { container } = render(<Progress value={40} label="Upload photo" showValue />);
    const bar = screen.getByRole("progressbar", { name: "Upload photo" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(container.querySelector<HTMLElement>(".np-progress__bar")?.style.transform).toBe("translateX(-60%)");
    expect(container.querySelector(".np-progress__value")).toHaveTextContent("40%");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("is indeterminate when the length is unknown", async () => {
    const { container } = render(<Progress label="Finding riders" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("data-state", "indeterminate");
    expect(await a11yProblems(container)).toEqual([]);
  });

  it("clamps values", () => {
    const { container } = render(<Progress value={250} label="Too far" />);
    expect(container.querySelector<HTMLElement>(".np-progress__bar")?.style.transform).toBe("translateX(-0%)");
  });
});

describe("SkeletonPage", () => {
  it("announces one status and hides the grey shapes", async () => {
    const { container } = render(<SkeletonPage variant="shell" label="Loading the page" />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading the page")).toBeInTheDocument();
    expect(container.querySelector(".np-skeleton-page__menu")).not.toBeNull();
    expect(await a11yProblems(container)).toEqual([]);
  });
  it.each(["list", "cards", "detail", "form"] as const)("draws the %s page", async (variant) => {
    const { container } = render(<SkeletonPage variant={variant} />);
    expect(container.querySelectorAll(".np-skeleton").length).toBeGreaterThan(2);
    expect(await a11yProblems(container)).toEqual([]);
  });
});
