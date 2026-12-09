import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { build, PKG } from "../scripts/build.mjs";

test("the generated native.d.ts and format.d.ts type-check, and unknown roles, styles and spacing are type errors", () => {
  build({ siteDir: null });
  execFileSync(join(PKG, "node_modules", ".bin", "tsc"), ["-p", join(PKG, "test", "fixtures", "tsconfig.json")], { stdio: "pipe" });
  assert.ok(true);
});
