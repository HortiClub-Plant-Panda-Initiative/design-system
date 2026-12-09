// Compiles src/*.tsx to dist/ (ESM plus .d.ts) and copies the stylesheet next to it.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
console.log(`web: built dist/ (js, d.ts, styles.css from ${styles.length} files, ${mascot.length} mascot drawings)`);
