import { render, screen } from "@testing-library/react";
import { Truck } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Band, Fact, Feature } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("Band", () => {
  it("is a full-width section in the tone it is given", () => {
    render(
      <Band tone="sprout" aria-label="How it works">
        Steps
      </Band>,
    );
    const band = screen.getByRole("region", { name: "How it works" });
    expect(band.tagName).toBe("SECTION");
    expect(band).toHaveClass("np-band", "np-band--sprout");
  });

  it("keeps its text readable in both themes by choosing the colour roles of its own background", () => {
    const { container } = render(
      <>
        <Band tone="forest">Forest</Band>
        <Band tone="sprout">Sprout</Band>
        <Band tone="mist">Mist</Band>
        <Band tone="tint">Tint</Band>
        <Band tone="cream">Cream</Band>
      </>,
    );
    const [forest, sprout, mist, tint, cream] = Array.from(container.querySelectorAll(".np-band"));
    // A dark green band always uses the dark roles, a light lime band always the light roles.
    expect(forest).toHaveAttribute("data-theme", "dark");
    expect(sprout).toHaveAttribute("data-theme", "light");
    expect(mist).toHaveAttribute("data-theme", "light");
    // The washes sit on the page, so they follow the page's theme.
    expect(tint).not.toHaveAttribute("data-theme");
    expect(cream).not.toHaveAttribute("data-theme");
  });

  it("can be another element when that matches the meaning", () => {
    const { container } = render(<Band as="div">Plain</Band>);
    expect(container.firstElementChild?.tagName).toBe("DIV");
  });
});

describe("Feature", () => {
  it("pairs an icon with a heading and a sentence, and hides the icon from screen readers", () => {
    const { container } = render(
      <Feature icon={<Truck />} title="Pay cash on delivery">
        You pay the rider when the plants reach your door.
      </Feature>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Pay cash on delivery" })).toBeInTheDocument();
    expect(screen.getByText("You pay the rider when the plants reach your door.")).toBeInTheDocument();
    expect(container.querySelector(".np-feature__icon")).toHaveAttribute("aria-hidden", "true");
  });

  it("takes the heading level of the page it sits on", () => {
    render(
      <Feature icon={<Truck />} title="Track your rider" headingLevel={2}>
        Follow the order on a map.
      </Feature>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Track your rider" })).toBeInTheDocument();
  });
});

describe("Fact", () => {
  it("reads as the number followed by what it counts", () => {
    const { container } = render(<Fact value="460+" label="team members" />);
    expect(container.textContent).toBe("460+team members");
    expect(container.querySelector(".np-fact__value")).toHaveTextContent("460+");
  });
});

describe("sections a11y", () => {
  it("has no accessibility problems", async () => {
    const { container } = render(
      <main>
        <Band tone="forest" aria-label="Who is behind Nursery Panda">
          <Feature icon={<Truck />} title="From the nursery">
            Every plant is packed by the nursery you picked.
          </Feature>
          <Fact value="2001" label="year HortiClub started" />
        </Band>
      </main>,
    );
    expect(await a11yProblems(container)).toEqual([]);
  });
});
