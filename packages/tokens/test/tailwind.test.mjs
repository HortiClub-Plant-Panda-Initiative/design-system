import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build, PKG } from "../scripts/build.mjs";

// Compile real Tailwind v4 against the generated theme and check what exists and what does not.
const work = join(PKG, "test", ".tmp");
const ALLOWED = [
  "bg-bg", "bg-surface", "bg-surface-2", "text-fg", "text-fg-muted", "bg-action", "text-on-action", "bg-accent", "bg-warm-strong", "text-warm-strong",
  "bg-success-tint", "text-success", "text-danger", "border-border", "bg-tint",
  "p-4", "p-2.5", "gap-3", "mt-8", "size-icon", "h-control", "min-h-control-large", "h-row",
  "rounded-chip", "rounded-control", "rounded-card", "rounded-sheet", "rounded-round",
  "shadow-sticker", "shadow-sticker-lg", "shadow-focus-button",
  "text-display", "text-h1", "text-body", "text-label", "text-rider-label", "font-head", "font-body", "font-medium", "font-bold", "font-extrabold",
  "ease-spring", "duration-lively", "duration-press", "lg:text-display", "md:p-6", "max-w-page", "border-sticker", "border-divider",
];
const FORBIDDEN = [
  "bg-red-500", "text-white", "bg-white", "bg-black", "text-black", "bg-forest-800", "text-forest-800", "border-gray-200",
  "p-7", "p-9", "w-7", "h-11", "m-14", "gap-13",
  "rounded-lg", "rounded-md", "shadow-md", "shadow-lg", "shadow-xl",
  "text-lg", "text-sm", "text-xs", "text-2xl", "font-light", "font-sans", "leading-7", "ease-in-out", "max-w-xl",
];
// Tailwind writes a dot or colon in a class name as backslash + character, so the regex needs a literal backslash first.
// Tailwind has a few built-in utilities that no theme setting can remove (rounded-full, rounded-none, container, shadow-none).
// They are not in this list. The automatic check in step 2.15 reads allowed.json and rejects rounded-full in favour of rounded-round.
const esc = (c) => c.replace(/[:.]/g, (m) => "\\\\" + "\\" + m);

test("Tailwind builds the allowed classes and refuses everything outside the design system", () => {
  build({ siteDir: null });
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  writeFileSync(join(work, "page.html"), `<div class="${[...ALLOWED, ...FORBIDDEN].join(" ")}"></div>`);
  writeFileSync(join(work, "in.css"),
    `@import "tailwindcss/theme" layer(theme);\n@import "tailwindcss/utilities" layer(utilities);\n@import "../../dist/tokens.css";\n@import "../../dist/tailwind.css";\n@source "./page.html";\n`);
  execFileSync(join(PKG, "node_modules", ".bin", "tailwindcss"), ["-i", join(work, "in.css"), "-o", join(work, "out.css")], { stdio: "pipe" });
  const css = readFileSync(join(work, "out.css"), "utf8");
  const has = (c) => new RegExp("\\." + esc(c) + "\\s*[{,]").test(css);
  assert.deepEqual(ALLOWED.filter((c) => !has(c)), [], "classes that should exist but do not");
  assert.deepEqual(FORBIDDEN.filter(has), [], "classes outside the design system that still compile");
  // Values come out as the token values, not Tailwind's own.
  assert.match(css, /\.p-4\s*\{\s*padding:\s*16px/);
  assert.match(css, /\.p-2\\\.5\s*\{\s*padding:\s*10px/);
  assert.match(css, /\.h-control\s*\{\s*height:\s*44px/);
  assert.match(css, /\.bg-surface\s*\{\s*background-color:\s*var\(--np-surface\)/);
  assert.match(css, /\.text-h1\s*\{[^}]*font-size:\s*var\(--np-text-h1-size\)/);
  assert.match(css, /\.shadow-sticker\s*\{[^}]*var\(--np-shadow-sticker\)/);
  rmSync(work, { recursive: true, force: true });
});
