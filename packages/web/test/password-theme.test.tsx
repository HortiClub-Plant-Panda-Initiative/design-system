import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Field, PasswordInput, THEME_STORAGE_KEY, ThemeToggle, themeInitScript } from "../src/index.js";
import { a11yProblems } from "./a11y.js";

describe("PasswordInput", () => {
  it("hides the password, and the key shows and hides it", async () => {
    render(
      <Field label="Password">
        <PasswordInput defaultValue="secret-123" />
      </Field>,
    );
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    await userEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("shows the field's error and has no accessibility problems", async () => {
    const { container } = render(
      <Field label="Password" error="Use at least 8 characters.">
        <PasswordInput />
      </Field>,
    );
    expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
    expect(await a11yProblems(container)).toEqual([]);
  });
});

describe("ThemeToggle", () => {
  beforeEach(() => {
    document.documentElement.setAttribute("data-theme", "light");
    localStorage.clear();
  });
  afterEach(() => document.documentElement.removeAttribute("data-theme"));

  it("switches the page theme, names the next state and remembers the choice", async () => {
    render(<ThemeToggle />);
    await userEvent.click(await screen.findByRole("button", { name: "Switch to dark mode" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    await userEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("starts from the theme the head script set", async () => {
    document.documentElement.setAttribute("data-theme", "dark");
    render(<ThemeToggle />);
    expect(await screen.findByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
  });

  it("the head script applies the saved choice", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    document.documentElement.removeAttribute("data-theme");
    new Function(themeInitScript)();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("the head script opens in light when nothing is saved, even on a device set to dark (44B)", () => {
    localStorage.removeItem(THEME_STORAGE_KEY);
    document.documentElement.removeAttribute("data-theme");
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({ matches: query.includes("dark"), media: query })) as typeof window.matchMedia;
    try {
      new Function(themeInitScript)();
    } finally {
      window.matchMedia = original;
    }
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });
});
