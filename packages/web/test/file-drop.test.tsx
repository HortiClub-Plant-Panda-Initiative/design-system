import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FileDrop } from "../src/index.js";

describe("FileDrop", () => {
  it("asks for a file, then shows the placed file", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<FileDrop label="CNIC front" help="Clear photo." onSelect={onSelect} />);
    expect(screen.getByText("Drop a file here or choose one")).toBeTruthy();
    const file = new File(["x"], "front.png", { type: "image/png" });
    fireEvent.drop(screen.getByText("Drop a file here or choose one").closest(".np-drop__area") as Element, { dataTransfer: { files: [file] } });
    expect(onSelect).toHaveBeenCalledWith(file);
    rerender(<FileDrop label="CNIC front" file={file} onSelect={onSelect} />);
    expect(screen.getByText("front.png")).toBeTruthy();
    expect(screen.getByText(/Added/)).toBeTruthy();
  });

  it("shows what is wrong", () => {
    const file = new File(["x"], "big.png", { type: "image/png" });
    render(<FileDrop label="CNIC back" file={file} error="Over 10 MB." onSelect={() => undefined} />);
    expect(screen.getByRole("alert").textContent).toBe("Over 10 MB.");
  });
});
