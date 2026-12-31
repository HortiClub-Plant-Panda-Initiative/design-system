import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Plus } from "lucide-react-native";
import { describe, expect, it, vi } from "vitest";
import { Avatar, Badge, Divider, Icon, Progress, Rating, RatingInput, Skeleton, SkeletonScreen, Spinner, StatusLabel, Tag, initialsOf } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Badge", () => {
  it("is hidden at zero and caps at 99+", () => {
    const { rerender } = render(<Badge count={0} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    rerender(<Badge count={120} label="items in cart" />);
    expect(screen.getByRole("status", { name: "99+ items in cart" })).toBeInTheDocument();
  });

  it("sits on its child", () => {
    render(
      <Badge count={3} label="items in cart">
        <Icon icon={Plus} label="Cart" />
      </Badge>,
    );
    expect(screen.getByRole("img", { name: "Cart" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "3 items in cart" })).toBeInTheDocument();
  });

  it("can show zero when asked", () => {
    render(<Badge count={0} showZero label="orders" />);
    expect(screen.getByRole("status", { name: "0 orders" })).toBeInTheDocument();
  });
});

describe("Tag", () => {
  it("shows a fact", () => {
    render(<Tag>Low light</Tag>);
    expect(screen.getByText("Low light")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("removes when it can", () => {
    const onRemove = vi.fn();
    render(
      <Tag onRemove={onRemove} removeLabel="Remove Low light filter">
        Low light
      </Tag>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Remove Low light filter" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });
});

describe("StatusLabel", () => {
  it("writes the state in words with an icon", () => {
    const { container } = render(<StatusLabel tone="success">Delivered</StatusLabel>);
    expect(screen.getByText("Delivered")).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("drops the icon when told", () => {
    const { container } = render(<StatusLabel icon={false}>Draft</StatusLabel>);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("Avatar", () => {
  it("makes initials from the name", () => {
    expect(initialsOf("Ayesha Khan")).toBe("AK");
    expect(initialsOf("  bilal  ")).toBe("B");
    expect(initialsOf("Dr Usaid Tauseef")).toBe("DT".slice(0, 1) + "T");
    expect(initialsOf("")).toBe("");
  });

  it("is a named picture", () => {
    render(<Avatar name="Ayesha Khan" />);
    expect(screen.getByRole("img", { name: "Ayesha Khan" })).toBeInTheDocument();
    expect(screen.getByText("AK")).toBeInTheDocument();
  });
});

describe("Rating", () => {
  it("says the whole sentence to screen readers", () => {
    render(<Rating value={4.6} count={120} />);
    expect(screen.getByRole("img", { name: "Rated 4.6 out of 5, 120 reviews" })).toBeInTheDocument();
  });

  it("uses the singular for one review and clamps the value", () => {
    render(<Rating value={9} count={1} />);
    expect(screen.getByRole("img", { name: "Rated 5.0 out of 5, 1 review" })).toBeInTheDocument();
  });

  it("works without a count", () => {
    render(<Rating value={3} />);
    expect(screen.getByRole("img", { name: "Rated 3.0 out of 5" })).toBeInTheDocument();
  });
});

describe("RatingInput", () => {
  it("chooses a number of leaves", () => {
    const onValueChange = vi.fn();
    render(<RatingInput label="Your rating" value={2} onValueChange={onValueChange} />);
    expect(screen.getByRole("radiogroup", { name: "Your rating" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "2 leaves" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "5 leaves" }));
    expect(onValueChange).toHaveBeenCalledWith(5);
    expect(screen.getByRole("radio", { name: "1 leaf" })).toBeInTheDocument();
  });
});

describe("Divider, Skeleton, Spinner, Progress", () => {
  it("Divider is a separator", () => {
    render(<Divider />);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("Skeleton is hidden from screen readers and draws the lines asked for", () => {
    const { container } = render(<Skeleton lines={4} />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstElementChild?.children).toHaveLength(4);
  });

  it("SkeletonScreen is one named status with the rows asked for", () => {
    render(<SkeletonScreen variant="list" count={4} label="Loading orders" />);
    const status = screen.getByRole("status", { name: "Loading orders" });
    expect(status.children).toHaveLength(4);
  });

  it("Spinner is a named progress indicator", () => {
    render(<Spinner label="Finding the address" />);
    expect(screen.getByRole("progressbar", { name: "Finding the address" })).toBeInTheDocument();
  });

  it("Progress reports its value, and nothing when the length is unknown", () => {
    const { rerender } = render(<Progress label="Upload photo" value={30} showValue />);
    const bar = screen.getByRole("progressbar", { name: "Upload photo" });
    expect(bar).toHaveAttribute("aria-valuenow", "30");
    expect(screen.getByText("30%")).toBeInTheDocument();
    rerender(<Progress label="Upload photo" />);
    expect(screen.getByRole("progressbar", { name: "Upload photo" })).not.toHaveAttribute("aria-valuenow");
    rerender(<Progress label="Upload photo" value={500} max={100} />);
    expect(screen.getByRole("progressbar", { name: "Upload photo" })).toHaveAttribute("aria-valuenow", "100");
  });

  it("has no accessibility problems", async () => {
    const { container } = render(
      <>
        <Badge count={3} label="items in cart">
          <Icon icon={Plus} label="Cart" />
        </Badge>
        <Tag>Low light</Tag>
        <StatusLabel tone="warning">Packing</StatusLabel>
        <Avatar name="Ayesha Khan" />
        <Rating value={4.5} count={10} />
        <RatingInput label="Your rating" value={3} onValueChange={() => {}} />
        <Progress label="Upload" value={20} />
        <Spinner />
      </>,
    );
    expect(await a11yProblems(container)).toEqual([]);
    void act;
    void within;
  });
});
