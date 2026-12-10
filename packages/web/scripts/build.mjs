// Compiles src/*.tsx to dist/ (ESM plus .d.ts) and copies the stylesheet next to it.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
rmSync(join(pkg, "dist"), { recursive: true, force: true });
execFileSync("pnpm", ["exec", "tsc", "-p", "tsconfig.json"], { cwd: pkg, stdio: "inherit" });
mkdirSync(join(pkg, "dist"), { recursive: true });
// Next's App Router treats every module as a Server Component unless it says "use client". A module that calls a
// hook or wraps Radix must say so, or an app page that imports it fails to build.
const usesClientFeatures = /\buse[A-Z][A-Za-z]*\(|createContext|from "radix-ui"/;
for (const f of readdirSync(join(pkg, "dist")).filter((f) => f.endsWith(".js"))) {
  const file = join(pkg, "dist", f);
  const code = readFileSync(file, "utf8");
  if (usesClientFeatures.test(code) && !code.startsWith('"use client"')) writeFileSync(file, `"use client";\n${code}`);
}
// A value exported from a "use client" file reaches a Server Component as a reference, not as the value. That is fine
// for a component and wrong for a string or a plain object (the page can then fail to hydrate, found in step 3.4).
// So a client file may export components, hooks and functions only. Constants live in a file with no hooks.
const clientConstants = [];
for (const f of readdirSync(join(pkg, "dist")).filter((f) => f.endsWith(".js"))) {
  const file = join(pkg, "dist", f);
  if (!readFileSync(file, "utf8").startsWith('"use client"')) continue;
  const mod = await import(pathToFileURL(file).href);
  for (const [name, value] of Object.entries(mod)) {
    const isComponentOrFunction = typeof value === "function" || (typeof value === "object" && value !== null && "$$typeof" in value);
    if (!isComponentOrFunction) clientConstants.push(`${f}: ${name}`);
  }
}
if (clientConstants.length > 0) {
  throw new Error(`These values are exported from "use client" files, so a Server Component cannot read them. Move each into a file with no hooks:\n  ${clientConstants.join("\n  ")}`);
}
// One stylesheet from every file in src/styles, in name order (00-base first).
const styles = readdirSync(join(pkg, "src", "styles")).filter((f) => f.endsWith(".css")).sort();
const css = styles.map((f) => `/* ${f} */\n${readFileSync(join(pkg, "src", "styles", f), "utf8")}`).join("\n");
writeFileSync(join(pkg, "dist", "styles.css"), css);
// The six mascot poses, light and dark, travel with the package (dist/mascot). The one source is site/mascot.
const mascotSrc = join(pkg, "..", "..", "site", "mascot");
const mascotOut = join(pkg, "dist", "mascot");
mkdirSync(mascotOut, { recursive: true });
const mascot = readdirSync(mascotSrc).filter((f) => f.endsWith(".svg"));
for (const f of mascot) copyFileSync(join(mascotSrc, f), join(mascotOut, f));
// The locked logo (heritage swash lockup and the seal), light and dark, travels with the package too (dist/logo). Source: site/logos/round2.
const logoSrc = join(pkg, "..", "..", "site", "logos", "round2");
const logoOut = join(pkg, "dist", "logo");
mkdirSync(logoOut, { recursive: true });
const logoFiles = ["lockup-heritage-light.svg", "lockup-heritage-dark.svg", "emblem-small-light.svg", "emblem-small-dark.svg", "emblem-light.svg", "emblem-dark.svg", "lockup-stacked-heritage-light.svg", "lockup-stacked-heritage-dark.svg"];
for (const f of logoFiles) copyFileSync(join(logoSrc, f), join(logoOut, f));
console.log(`web: built dist/ (js, d.ts, styles.css from ${styles.length} files, ${mascot.length} mascot drawings, ${logoFiles.length} logo drawings)`);
