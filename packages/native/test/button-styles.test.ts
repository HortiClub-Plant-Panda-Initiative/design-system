import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buttonStyles, pressMotion } from "../src/button-styles.js";

const base = { variant: "primary", size: "default", block: false, theme: "light", disabled: false, focused: false } as const;

describe("native Button styles come from the tokens", () => {
  it("primary light is forest fill, cream text, 44 pt, 2 pt ink border, 8 pt radius, 3 pt hard shadow", () => {
    const { container, label } = buttonStyles(base);
    expect(container).toMatchObject({
      backgroundColor: "#0F3D2E",
      borderColor: "#10231B",
      borderWidth: 2,
      borderRadius: 8,
      minHeight: 44,
      paddingHorizontal: 20,
    });
    expect(container.boxShadow).toEqual([{ offsetX: 3, offsetY: 3, blurRadius: 0, color: "#10231B" }]);
    expect(label).toMatchObject({ color: "#FFF8EC", fontFamily: "Inter_600SemiBold", fontSize: 16 });
  });

  it("primary dark is sprout fill with a sprout shadow and a cream border", () => {
    const { container, label } = buttonStyles({ ...base, theme: "dark" });
    expect(container).toMatchObject({ backgroundColor: "#B8E04A", borderColor: "#FFF8EC" });
    expect(container.boxShadow).toEqual([{ offsetX: 3, offsetY: 3, blurRadius: 0, color: "#B8E04A" }]);
    expect(label.color).toBe("#10231B");
  });

  it("secondary and warm use their own roles", () => {
    expect(buttonStyles({ ...base, variant: "secondary" }).container.backgroundColor).toBe("#FFFFFF");
    expect(buttonStyles({ ...base, variant: "warm" }).container.backgroundColor).toBe("#E2683C");
  });

  it("large is 56 pt with 18 pt text (43C)", () => {
    const { container, label } = buttonStyles({ ...base, size: "large" });
    expect(container.minHeight).toBe(56);
    expect(label.fontSize).toBe(18);
  });

  it("focus moves it up and left by the nudge and swaps to the focus shadow (17B)", () => {
    const { container } = buttonStyles({ ...base, focused: true });
    expect(container.transform).toEqual([{ translateX: -1 }, { translateY: -1 }]);
    expect(container.boxShadow).toEqual([{ offsetX: 5, offsetY: 5, blurRadius: 0, color: "#0F3D2E" }]);
  });

  it("disabled is half opacity with no shadow", () => {
    const { container } = buttonStyles({ ...base, disabled: true });
    expect(container.opacity).toBe(0.5);
    expect(container.boxShadow).toEqual([]);
  });

  it("press shrinks to 0.96, and not at all under reduced motion", () => {
    expect(pressMotion(false)).toMatchObject({ scale: 0.96, pressMs: 90, releaseMs: 300 });
    expect(pressMotion(true).scale).toBe(1);
  });
});

describe("native and web agree", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const tokensCss = readFileSync(join(here, "..", "..", "tokens", "dist", "tokens.css"), "utf8");
  const px = (name: string) => Number(new RegExp(`${name}:\\s*(\\d+)px`).exec(tokensCss)?.[1]);

  it("size, radius and border match the CSS variables the web Button reads", () => {
    const { container } = buttonStyles(base);
    expect(container.minHeight).toBe(px("--np-size-control"));
    expect(buttonStyles({ ...base, size: "large" }).container.minHeight).toBe(px("--np-size-control-large"));
    expect(container.borderRadius).toBe(px("--np-radius-control"));
    expect(container.borderWidth).toBe(px("--np-border-sticker"));
    expect(container.paddingHorizontal).toBe(px("--np-space-5"));
  });
});
