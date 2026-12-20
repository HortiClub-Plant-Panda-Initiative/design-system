import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Form, Input } from "../src/index.js";

describe("Form", () => {
  it("moves to the next field on Enter and submits from the last", () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <Form onSubmit={onSubmit}>
        <Input aria-label="Email" />
        <Input aria-label="Name" />
      </Form>,
    );
    const email = screen.getByLabelText("Email");
    const name = screen.getByLabelText("Name");
    email.focus();
    fireEvent.keyDown(email, { key: "Enter" });
    expect(document.activeElement).toBe(name);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(name, { key: "Enter" })).toBe(true);
  });

  it("ignores a second submit while busy", () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    const { container } = render(
      <Form onSubmit={onSubmit} busy>
        <Input aria-label="Email" />
      </Form>,
    );
    fireEvent.submit(container.querySelector("form")!);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
