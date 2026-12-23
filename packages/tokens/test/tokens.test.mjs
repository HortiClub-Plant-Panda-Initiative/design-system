import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { tokens, color, roleNames, buildToTemp } from "./helpers.mjs";
import { aliasesIn, resolve } from "../scripts/lib/tokens.mjs";
import { cssName } from "../scripts/lib/names.mjs";
import { contrast } from "../scripts/lib/contrast.mjs";
import { buildNative } from "../scripts/lib/emit-native.mjs";

const { list, byPath } = tokens;

test("every alias points at a token that exists, and nothing is left unresolved", () => {
  for (const t of list) {
    for (const mode of ["light", "dark"]) {
      const v = JSON.stringify(resolve(t, mode, byPath));
      assert.ok(!/"\{[a-z0-9._-]+\.[a-z0-9._-]+\}"/i.test(v), `${t.path} (${mode}) still has an alias: ${v}`);
    }
    for (const a of aliasesIn(t.value).concat(aliasesIn(t.dark))) assert.ok(byPath.has(a), `${t.path} points at missing ${a}`);
  }
});

test("every token says which decision it came from, or says it is proposed", () => {
  for (const t of list) assert.ok(t.decision, `${t.path} has no decision`);
  const proposed = list.filter((t) => t.decision === "proposed").map((t) => t.path);
  // Informational: these are the values no one has signed off yet. Keep the list short.
  console.log(`  ${proposed.length} of ${list.length} tokens are proposed: ${proposed.join(", ")}`);
});

test("every colour role has a light and a dark value", () => {
  for (const name of roleNames) {
    const t = byPath.get("color.role." + name);
    assert.ok(t.dark !== undefined, `role ${name} has no dark value`);
  }
});

test("no dark-mode role uses terracotta (decision: terracotta is light mode only)", () => {
  for (const name of roleNames) {
    const t = byPath.get("color.role." + name);
    for (const a of aliasesIn(t.dark)) assert.ok(!a.includes("terracotta"), `dark ${name} uses ${a}`);
  }
});

test("menus, selects and popovers sit above dialogs and sheets, and toasts above everything", () => {
  const z = (name) => byPath.get("z." + name).value;
  assert.ok(z("sticky") < z("sheet") && z("sheet") < z("dialog"), "sticky < sheet < dialog");
  assert.ok(z("menu") > z("dialog"), "a Select inside a Dialog would be hidden under its scrim");
  assert.ok(z("toast") > z("menu"), "toasts stay on top");
});

test("css variable names are unique and well formed", () => {
  const seen = new Map();
  for (const t of list) {
    const n = cssName(t.path);
    if (!n) continue;
    assert.match(n, /^--np-[a-z0-9_-]+$/, `${t.path} -> ${n}`);
    assert.ok(!seen.has(n), `${t.path} and ${seen.get(n)} both become ${n}`);
    seen.set(n, t.path);
  }
});

// [foreground role, background role, minimum ratio, why]
const PAIRS = [
  ["fg", "bg", 4.5, "body text on the page"], ["fg", "surface", 4.5, "body text on a card"], ["fg", "surface-2", 4.5, "body text on an alternate band"],
  ["fg-muted", "bg", 4.5, "secondary text on the page"], ["fg-muted", "surface", 4.5, "secondary text on a card or in a field"], ["fg-muted", "surface-2", 4.5, "secondary text on a band"],
  ["fg-subtle", "surface", 3, "disabled text (exempt from AA, kept readable)"],
  ["on-action", "action", 4.5, "primary button label"], ["on-sweep", "sweep", 4.5, "primary button label while hovered"],
  ["on-accent", "accent", 4.5, "label on a sprout badge"], ["on-warm", "warm", 4.5, "ink label on a terracotta button"],
  ["on-warm-strong", "warm-strong", 4.5, "cream label on deep terracotta"], ["warm-strong", "bg", 4.5, "small warm text on the page"],
  ["warm-strong", "surface", 4.5, "small warm text on a card"],
  ["action", "bg", 4.5, "links and selected text on the page"], ["action", "surface", 4.5, "links and selected text on a card"],
  ["focus", "bg", 3, "focus ring against the page"], ["focus", "surface", 3, "focus ring against a card"], ["border", "bg", 3, "sticker border against the page"],
  ["shadow-ink", "bg", 3, "hard shadow against the page"],
  ["success", "success-tint", 4.5, "success message"], ["warning", "warning-tint", 4.5, "warning message"], ["danger", "danger-tint", 4.5, "danger message"], ["info", "info-tint", 4.5, "info message"],
  ["success", "bg", 4.5, "success text on the page"], ["warning", "bg", 4.5, "warning text on the page"], ["danger", "bg", 4.5, "error text on the page"], ["info", "bg", 4.5, "info text on the page"],
  ["danger", "surface", 4.5, "error text in a field"], ["on-danger", "danger", 4.5, "label on a solid danger button"],
];

for (const mode of ["light", "dark"]) {
  test(`contrast, ${mode} mode: every listed pair meets its minimum`, () => {
    const fails = [];
    for (const [fg, bg, min, why] of PAIRS) {
      // Dark mode has no terracotta: its warm roles are sprout, so the warm pairs are checked as they resolve.
      const r = contrast(color(fg, mode), color(bg, mode));
      if (r < min) fails.push(`${fg} on ${bg} (${why}): ${r.toFixed(2)}:1, needs ${min}`);
    }
    assert.deepEqual(fails, []);
  });
}

test("brand terracotta on cream is only for large type (3:1), as documented", () => {
  const r = contrast(color("warm", "light"), color("bg", "light"));
  assert.ok(r >= 3 && r < 4.5, `ratio ${r.toFixed(2)}`);
});

test("the build is deterministic: two builds are byte-identical", () => {
  const a = buildToTemp().files;
  const b = buildToTemp().files;
  assert.deepEqual(a, b);
});

test("css, tailwind and native all carry exactly the same colour roles", () => {
  const { files } = buildToTemp();
  const css = files["tokens.css"];
  const block = (re) => [...css.match(re)[1].matchAll(/^\s+(--np-[a-z0-9-]+):/gm)].map((m) => m[1]);
  const light = block(/:root,\n\[data-theme="light"\] \{([\s\S]*?)\n\}/);
  const dark = block(/\[data-theme="dark"\] \{([\s\S]*?)\n\}/);
  assert.deepEqual(light, dark, "light and dark blocks declare different variables");
  const roleVars = roleNames.map((n) => "--np-" + n);
  for (const v of roleVars) assert.ok(light.includes(v), `${v} missing from CSS roles`);
  const tw = [...files["tailwind.css"].matchAll(/--color-([a-z0-9-]+): var\(--np-([a-z0-9-]+)\)/g)];
  assert.deepEqual(tw.map((m) => m[1]).sort(), [...roleNames].sort());
  assert.ok(tw.every((m) => m[1] === m[2]));
  const native = buildNative(tokens);
  const camel = (k) => k.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  assert.deepEqual(Object.keys(native.colors.light).sort(), roleNames.map(camel).sort());
  assert.deepEqual(Object.keys(native.colors.dark).sort(), roleNames.map(camel).sort());
});

test("native theme: sizes are numbers and every text style has a real font face", () => {
  const n = buildNative(tokens);
  for (const [k, s] of Object.entries(n.text)) {
    assert.equal(typeof s.fontSize, "number", k);
    assert.equal(typeof s.lineHeight, "number", k);
    assert.match(s.fontFamily, /^(BricolageGrotesque_\d{3}\w+|Inter_\d{3}\w+)$/, k);
  }
  assert.deepEqual(n.space["4"], 16);
  assert.deepEqual(n.space["2.5"], 10);
  assert.equal(n.shadow.light.sticker.shadowOffset.width, 4);
  assert.equal(n.shadow.dark.sticker.shadowColor, "#B8E04A");
  assert.equal(n.shadow.light.sticker.shadowColor, "#10231B");
  assert.deepEqual(n.motion.ease.spring, [0.34, 1.56, 0.64, 1]);
  assert.equal(n.theme.default, "light");
});

test("shadows carry the mode colour in both CSS blocks, so a dark panel inside a light page is correct", () => {
  const { files } = buildToTemp();
  const css = files["tokens.css"];
  const dark = css.match(/\[data-theme="dark"\] \{([\s\S]*?)\n\}/)[1];
  assert.match(dark, /--np-shadow-sticker: 4px 4px 0px 0px var\(--np-shadow-ink\)/);
  const root = css.match(/^:root \{([\s\S]*?)\n\}/m)[1];
  assert.ok(!root.includes("--np-shadow-sticker"), "shadows must not live in the :root block");
});

test("reduced motion removes travel and overshoot", () => {
  const css = buildToTemp().files["tokens.css"];
  const rm = css.match(/prefers-reduced-motion: reduce\) \{([\s\S]*?)\n\}/)[1];
  for (const v of ["--np-distance-rise: 0px", "--np-distance-lift: 0px", "--np-distance-nudge: 0px", "--np-scale-press: 1", "--np-ease-spring: var(--np-ease-standard)"]) assert.ok(rm.includes(v), v);
});

test("allowed.json lists the vocabulary the design-system check needs", () => {
  const a = JSON.parse(buildToTemp().files["allowed.json"]);
  assert.ok(a.colors.includes("#0F3D2E") && a.colors.includes("#B8E04A") && a.colors.includes("#BA4C22"));
  assert.ok(!a.colors.includes("#DC2626"), "old danger red must not be allowed");
  assert.deepEqual(a.fontSizesPx, [12, 14, 16, 18, 20, 24, 28, 30, 36, 40, 52]);
  assert.ok(a.spacingPx.includes(10) && !a.spacingPx.includes(28));
  assert.deepEqual(a.radiiPx, [6, 8, 12, 20, 9999]);
});

test("allowed.json carries the approved icon set: 79 Lucide icons and 4 drawn ones (decision A1)", () => {
  const a = JSON.parse(buildToTemp().files["allowed.json"]);
  assert.equal(a.lucideIcons.length, 79);
  assert.deepEqual(a.drawnIcons, ["pot", "watering-can", "soil-bag", "greenhouse"]);
  assert.equal(new Set(a.lucideIcons).size, a.lucideIcons.length, "an icon is listed twice");
  for (const name of [...a.lucideIcons, ...a.drawnIcons]) assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/, name);
});

test("chart colours are the set that passed the colour-blind validator (decision 39B), in this fixed order", () => {
  const light = ["#1F7A4D", "#77B38F", "#257DE0", "#F47230", "#00B894", "#F2A600", "#EE7FAC", "#6A4CE2"];
  const dark = ["#59C28A", "#3E8C6A", "#338CED", "#E76624", "#00A888", "#D28E05", "#E24D8B", "#9887EF"];
  light.forEach((hex, i) => {
    const t = byPath.get(`color.role.chart-${i + 1}`);
    assert.equal(resolve(t, "light", byPath).toUpperCase(), hex);
    assert.equal(resolve(t, "dark", byPath).toUpperCase(), dark[i]);
  });
  assert.equal(resolve(byPath.get("border.hairline"), "light", byPath), "1px");
});

test("formatPrice follows decision 13C: PKR, a space, commas, no decimals", async () => {
  const { dir } = buildToTemp();
  const { formatPrice } = await import(join(dir, "format.js"));
  assert.equal(formatPrice(1200), "PKR 1,200");
  assert.equal(formatPrice(0), "PKR 0");
  assert.equal(formatPrice(999), "PKR 999");
  assert.equal(formatPrice(1234567), "PKR 1,234,567");
  assert.equal(formatPrice(999.6), "PKR 1,000");
  assert.equal(formatPrice(-450), "-PKR 450");
  assert.throws(() => formatPrice(NaN), TypeError);
});

test("the CommonJS twins carry the same values as the ES modules", async () => {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const esmNative = await import("../dist/native.js");
  const cjsNative = require("../dist/native.cjs");
  assert.deepStrictEqual(cjsNative.tokens, esmNative.tokens);
  assert.deepStrictEqual(Object.keys(cjsNative).sort(), Object.keys(esmNative).sort());
  const esmFormat = await import("../dist/format.js");
  const cjsFormat = require("../dist/format.cjs");
  assert.equal(cjsFormat.formatPrice(1200), esmFormat.formatPrice(1200));
  assert.equal(cjsFormat.formatPrice(1200), "PKR 1,200");
});
