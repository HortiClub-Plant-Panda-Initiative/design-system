// Compiles src/*.tsx to dist/ (ESM plus .d.ts) and copies the stylesheet next to it.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
rmSync(join(pkg, "dist"), { recursive: true, force: true });
execFileSync("pnpm", ["exec", "tsc", "-p", "tsconfig.json"], { cwd: pkg, stdio: "inherit" });
mkdirSync(join(pkg, "dist"), { recursive: true });
cpSync(join(pkg, "src", "styles.css"), join(pkg, "dist", "styles.css"));
console.log("web: built dist/ (js, d.ts, styles.css)");
