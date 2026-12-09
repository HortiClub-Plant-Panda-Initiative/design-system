// One command regenerates every output: pnpm build
//   dist/tokens.css      CSS custom properties (web)
//   dist/tailwind.css    Tailwind v4 theme (web)
//   dist/native.js/.cjs/.d.ts typed theme object (React Native)
//   dist/format.js/.cjs/.d.ts formatPrice
//   dist/commerce.js/.cjs/.d.ts discount sum, order states and timeline steps (hand-written in src/commerce.js)
//   dist/tokens.json     every token with provenance
//   dist/allowed.json    the allowed vocabulary, read by the design-system check (2.15)
// A copy of the CSS and JSON also lands in the style-guide site (site/tokens/) so it is served and always current.
import { mkdirSync, writeFileSync, copyFileSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadTokens } from "./lib/tokens.mjs";
import { emitCss } from "./lib/emit-css.mjs";
import { emitTailwind } from "./lib/emit-tailwind.mjs";
import { emitNative } from "./lib/emit-native.mjs";
import { emitTokensJson, emitAllowed, emitFormat } from "./lib/emit-misc.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const PKG = join(here, "..");
export const SITE_TOKENS = join(PKG, "..", "..", "site", "tokens");

// CommonJS twins of the two JavaScript outputs, so Jest and any require() consumer work without extra config.
export function toCjs(esm) {
  const names = [...esm.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
  return `${esm.replace(/^export (const|function) /gm, "$1 ")}\nmodule.exports = { ${names.join(", ")} };\n`;
}

export function build({ outDir = join(PKG, "dist"), siteDir = SITE_TOKENS } = {}) {
  const tokens = loadTokens();
  const native = emitNative(tokens);
  const fmt = emitFormat(tokens);
  const commerceJs = readFileSync(join(PKG, "src", "commerce.js"), "utf8");
  const files = {
    "tokens.css": emitCss(tokens),
    "tailwind.css": emitTailwind(tokens),
    "native.js": native.js,
    "native.d.ts": native.dts,
    "native.cjs": toCjs(native.js),
    "format.js": fmt.js,
    "format.cjs": toCjs(fmt.js),
    "format.d.ts": fmt.dts,
    "commerce.js": commerceJs,
    "commerce.cjs": toCjs(commerceJs),
    "commerce.d.ts": readFileSync(join(PKG, "src", "commerce.d.ts"), "utf8"),
    "tokens.json": emitTokensJson(tokens),
    "allowed.json": emitAllowed(tokens),
  };
  mkdirSync(outDir, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(outDir, name), text);
  if (siteDir) {
    mkdirSync(siteDir, { recursive: true });
    for (const name of ["tokens.css", "tailwind.css", "tokens.json", "allowed.json"]) copyFileSync(join(outDir, name), join(siteDir, name));
  }
  return { files, tokens };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { files, tokens } = build();
  console.log(`built ${tokens.list.length} tokens into ${Object.keys(files).length} files`);
}
