// Bundles the demo page (demo/demo.tsx) and copies the component stylesheet into the design site,
// so https://design.nurserypanda.com/components.html shows the real components, not pictures of them.
import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(pkg, "..", "..", "site", "components");
mkdirSync(out, { recursive: true });

await build({
  entryPoints: [join(pkg, "demo", "demo.tsx")],
  outfile: join(out, "demo.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
});
copyFileSync(join(pkg, "dist", "styles.css"), join(out, "components.css"));
copyFileSync(join(pkg, "demo", "demo.css"), join(out, "demo.css"));
console.log("web: built site/components (demo.js, components.css, demo.css)");
