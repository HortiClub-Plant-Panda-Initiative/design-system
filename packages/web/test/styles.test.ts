// A first guard for decision D14: the component stylesheet may only use design tokens.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "..", "src", "styles.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const tokensCss = readFileSync(join(here, "..", "..", "tokens", "dist", "tokens.css"), "utf8");

describe("styles.css uses only design tokens", () => {
  it("has no raw colours", () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla|oklch)\(/);
  });

  it("has no raw pixel or rem sizes", () => {
    expect(css.match(/(?<![\w-])-?\d*\.?\d+(px|rem|em)\b/g) ?? []).toEqual([]);
  });

  it("only reads tokens that exist", () => {
    const used = new Set([...css.matchAll(/var\((--np-[a-z0-9-]+)/g)].map((m) => m[1]));
    const own = new Set([...css.matchAll(/(--np-[a-z0-9-]+)\s*:/g)].map((m) => m[1])); // the component's own variables
    const missing = [...used].filter((name) => !own.has(name) && !new RegExp(`${name}\\s*:`).test(tokensCss));
    expect(missing).toEqual([]);
    expect(used.size).toBeGreaterThan(20);
  });

  it("sets no font family outside the tokens", () => {
    for (const m of css.matchAll(/font-family:\s*([^;]+);/g)) expect(m[1]).toMatch(/^var\(--np-/);
  });
});
