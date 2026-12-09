import { loadTokens, resolve, roles } from "../scripts/lib/tokens.mjs";
import { build } from "../scripts/build.mjs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const tokens = loadTokens();
export const color = (name, mode) => resolve(tokens.byPath.get("color.role." + name), mode, tokens.byPath);
export const roleNames = roles(tokens).map((t) => t.path.slice("color.role.".length));
export function buildToTemp() {
  const dir = mkdtempSync(join(tmpdir(), "np-tokens-"));
  return { dir, ...build({ outDir: dir, siteDir: null }) };
}
