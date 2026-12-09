// A first guard for decision D14: the component stylesheet may only use design tokens.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const stylesDir = join(here, "..", "src", "styles");
const css = readdirSync(stylesDir)
  .filter((f) => f.endsWith(".css"))
  .sort()
  .map((f) => readFileSync(join(stylesDir, f), "utf8"))
  .join("\n")
  .replace(/\/\*[\s\S]*?\*\//g, "");
// Variables that components set inline from their props (Stack gap, Grid columns): inputs to the stylesheet, not tokens.
const srcDir = join(here, "..", "src");
const inlineInputs = new Set(
  readdirSync(srcDir)
    .filter((f) => f.endsWith(".tsx"))
    .flatMap((f) => [...readFileSync(join(srcDir, f), "utf8").matchAll(/"(--np-[a-z-]+)"\s*:/g)].map((m) => m[1])),
);
const tokensCss = readFileSync(join(here, "..", "..", "tokens", "dist", "tokens.css"), "utf8");

// CSS cannot read a variable inside @media, so a breakpoint is written as its number. It must equal a
// breakpoint token (min-width), or a token minus 0.02 px (max-width, the usual way to say "below the token").
const breakpoints = [...tokensCss.matchAll(/--np-breakpoint-[a-z]+:\s*(\d+)px/g)].map((m) => Number(m[1]));
const mediaWidths = [...css.matchAll(/@media[^{]*?\((min|max)-width:\s*([\d.]+)px\)/g)].map((m) => ({ kind: m[1], px: Number(m[2]) }));
// Everything else in the file is checked after the allowed media widths are taken out.
// The visually-hidden helper needs a literal 1px by specification (a 0px box is skipped by some screen readers),
// so that one rule is the single exception.
const cssWithoutMediaWidths = css
  .replace(/\((min|max)-width:\s*[\d.]+px\)/g, "($1-width: BREAKPOINT)")
  .replace(/\.np-sr-only\s*\{[^}]*\}/, "");

describe("styles.css uses only design tokens", () => {
  it("has no raw colours", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla|oklch)\(/);
  });

  it("has no raw pixel or rem sizes", () => {
    expect(cssWithoutMediaWidths.match(/(?<![\w-])-?\d*\.?\d+(px|rem|em)\b/g) ?? []).toEqual([]);
  });

  it("writes media query widths only as breakpoint token values", () => {
    expect(breakpoints.length).toBeGreaterThan(0);
    for (const { kind, px } of mediaWidths) {
      const target = kind === "min" ? px : Math.round((px + 0.02) * 100) / 100;
      expect(breakpoints, `@media ${kind}-width: ${px}px is not a breakpoint token`).toContain(target);
    }
  });

  it("only reads tokens that exist", () => {
    const used = new Set([...css.matchAll(/var\((--np-[a-z0-9-]+)/g)].map((m) => m[1]));
    const own = new Set([...css.matchAll(/(--np-[a-z0-9-]+)\s*:/g)].map((m) => m[1])); // the component's own variables
    const missing = [...used].filter((name) => !own.has(name) && !inlineInputs.has(name) && !new RegExp(`${name}\\s*:`).test(tokensCss));
    expect(missing).toEqual([]);
    expect(used.size).toBeGreaterThan(20);
  });

  it("sets no font family outside the tokens", () => {
    for (const m of css.matchAll(/font-family:\s*([^;]+);/g)) expect(m[1]).toMatch(/^var\(--np-/);
  });
});

describe("reduced motion", () => {
  it("takes the spring out of the button's press and focus movement", () => {
    // Found in step 3.4: with reduced motion on, buttons still moved on a 300 ms spring (only the fill sweep was handled).
    const reduce = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce) {", css.indexOf(".np-button::before")));
    const block = reduce.slice(0, reduce.indexOf(".np-button::before"));
    expect(block).toMatch(/\.np-button\s*\{\s*transition:\s*color/);
    expect(block).toMatch(/\.np-button:active:not\(:disabled\)\s*\{\s*transform:\s*none/);
  });
});
