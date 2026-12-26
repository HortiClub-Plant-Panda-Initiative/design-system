import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GoogleMark } from "../src/index.js";

describe("Brand marks", () => {
  it("GoogleMark is decorative: the button beside it names it", () => {
    render(<GoogleMark />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
