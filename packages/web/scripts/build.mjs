// Compiles src/*.tsx to dist/ (ESM plus .d.ts) and copies the stylesheet next to it.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
rmSync(join(pkg, "dist"), { recursive: true, force: true });
execFileSync("pnpm", ["exec", "tsc", "-p", "tsconfig.json"], { cwd: pkg, stdio: "inherit" });
mkdirSync(join(pkg, "dist"), { recursive: true });
// One stylesheet from every file in src/styles, in name order (00-base first).
const styles = readdirSync(join(pkg, "src", "styles")).filter((f) => f.endsWith(".css")).sort();
const css = styles.map((f) => `/* ${f} */\n${readFileSync(join(pkg, "src", "styles", f), "utf8")}`).join("\n");
writeFileSync(join(pkg, "dist", "styles.css"), css);
console.log(`web: built dist/ (js, d.ts, styles.css from ${styles.length} files)`);
