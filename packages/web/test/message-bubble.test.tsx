import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MessageBubble } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("MessageBubble", () => {
  it("names who wrote it and keeps your own on the end side", () => {
    const { container } = render(
      <>
        <MessageBubble mine={false} sender="Green Corner" time="2:10 pm" text="Is the pot included?" />
        <MessageBubble mine time="2:12 pm" text="Yes, it is." />
      </>,
    );
    expect(screen.getByText("Green Corner")).toBeInTheDocument();
    expect(screen.getByText("You")).toBeInTheDocument();
    const rows = container.querySelectorAll(".np-bubble-row");
    expect(rows[0]).not.toHaveAttribute("data-mine");
    expect(rows[1]).toHaveAttribute("data-mine");
  });

  it("shows links under the words and passes accessibility checks", async () => {
    const { container } = render(
      <MessageBubble mine={false} sender="Support" time="2:10 pm" text="Please add a phone number.">
        <a href="/settings">Add phone number</a>
      </MessageBubble>,
    );
    expect(screen.getByRole("link", { name: "Add phone number" })).toBeInTheDocument();
    expect(await a11yProblems(container)).toEqual([]);
  });
});
