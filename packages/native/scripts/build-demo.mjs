// Bundles the phone-component demo (demo/demo.tsx) for the design site, drawn by react-native-web, so
// https://design.nurserypanda.com/native.html shows the real native components in a browser.
import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkg = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(pkg, "..", "..", "site", "native");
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
  resolveExtensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".js", ".mjs", ".json"],
  mainFields: ["browser", "module", "main"],
  alias: {
    "react-native": "react-native-web",
    "react-native-safe-area-context": join(pkg, "demo", "safe-area-web.tsx"),
  },
  define: { "process.env.NODE_ENV": '"production"', __DEV__: "false", global: "globalThis" },
  logLevel: "warning",
});
copyFileSync(join(pkg, "demo", "demo.css"), join(out, "demo.css"));
console.log("native: built site/native (demo.js, demo.css)");
