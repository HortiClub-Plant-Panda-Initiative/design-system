import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const here = import.meta.dirname;
const approved = new Set<string>((JSON.parse(readFileSync(join(here, "../../tokens/dist/allowed.json"), "utf8")) as { lucideIcons: string[] }).lucideIcons);

/** Pascal case to the kebab-case Lucide name: ShoppingCart -> shopping-cart, Share2 -> share-2. */
const kebab = (name: string) => name.replace(/(?<!^)(?=[A-Z0-9])/g, "-").toLowerCase();

function lucideImports(dir: string): { file: string; icon: string }[] {
  const found: { file: string; icon: string }[] = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
    const text = readFileSync(join(dir, file), "utf8");
    for (const m of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*"lucide-react"/g)) {
      for (const raw of (m[1] ?? "").split(",")) {
        const name = raw.trim().split(/\s+as\s+/)[0] ?? "";
        if (!name || name.startsWith("type ")) continue;
        found.push({ file, icon: kebab(name) });
      }
    }
  }
  return found;
}

describe("approved icons (decision A1, strict rule D14)", () => {
  it("every Lucide icon used by a component is on the approved list", () => {
    const off = lucideImports(join(here, "../src")).filter((i) => !approved.has(i.icon));
    expect(off.map((i) => `${i.file}: ${i.icon}`)).toEqual([]);
  });

  it("every Lucide icon used by the demo page is on the approved list", () => {
    const off = lucideImports(join(here, "../demo")).filter((i) => !approved.has(i.icon));
    expect(off.map((i) => `${i.file}: ${i.icon}`)).toEqual([]);
  });
});
