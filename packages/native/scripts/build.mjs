// Builds dist/esm (ES modules plus .d.ts, from tsc) and dist/cjs (CommonJS, from esbuild) so Metro, Jest and
// plain require() all work without any per-app config.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const run = (cmd, args) => execFileSync("pnpm", ["exec", cmd, ...args], { cwd: pkg, stdio: "inherit" });

rmSync(join(pkg, "dist"), { recursive: true, force: true });
run("tsc", ["-p", "tsconfig.json", "--outDir", "dist/esm"]);
const entries = readdirSync(join(pkg, "src")).filter((f) => /\.tsx?$/.test(f)).map((f) => join("src", f));
run("esbuild", [...entries, "--format=cjs", "--jsx=automatic", "--target=es2022", "--outdir=dist/cjs", "--log-level=warning"]);
mkdirSync(join(pkg, "dist", "cjs"), { recursive: true });
writeFileSync(join(pkg, "dist", "cjs", "package.json"), '{"type":"commonjs"}\n');
writeFileSync(join(pkg, "dist", "esm", "package.json"), '{"type":"module"}\n');
console.log("native: built dist/esm and dist/cjs");
