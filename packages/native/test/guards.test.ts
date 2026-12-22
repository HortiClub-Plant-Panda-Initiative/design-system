import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The rule (decision D14): nothing in the app UI may use a colour, size, spacing, radius or icon that is not in the design system.
// These tests read every source file of the native package and fail on a raw value.
const srcDir = join(dirname(fileURLToPath(import.meta.url)), "..", "src");
const files = readdirSync(srcDir)
  .filter((f) => /\.tsx?$/.test(f) && f !== "mascot-data.ts" && f !== "logo-data.ts" && f !== "brand-data.ts")
  .map((f) => ({ name: f, code: readFileSync(join(srcDir, f), "utf8") }));
const codeOnly = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/ .*$/gm, "");

describe("native source uses only design tokens", () => {
  it("has source files to check", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it("has no raw colours", () => {
    for (const { name, code } of files) {
      const c = codeOnly(code);
      expect(c.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [], `${name} has a hex colour`).toEqual([]);
      expect(c.match(/\brgba?\(/g) ?? [], `${name} has an rgb colour`).toEqual([]);
    }
  });

  it("has no raw pixel numbers for sizes, spacing, radius or borders", () => {
    const keys = "fontSize|lineHeight|letterSpacing|padding\\w*|margin\\w*|gap|rowGap|columnGap|width|height|minWidth|minHeight|maxWidth|maxHeight|borderWidth|border\\w*Width|borderRadius|border\\w*Radius|top|left|right|bottom";
    const raw = new RegExp(`\\b(${keys})\\s*:\\s*-?(?!0\\b)\\d`, "g");
    for (const { name, code } of files) {
      expect(codeOnly(code).match(raw) ?? [], `${name} has a raw number`).toEqual([]);
    }
  });

  it("has no font family written by hand", () => {
    for (const { name, code } of files) {
      expect(codeOnly(code).match(/fontFamily\s*:\s*["'`]/g) ?? [], `${name} writes a font family`).toEqual([]);
    }
  });

  it("only uses icons on the approved list", () => {
    const allowed = JSON.parse(readFileSync(join(srcDir, "..", "node_modules", "@nurserypanda", "tokens", "dist", "allowed.json"), "utf8")) as { lucideIcons: string[] };
    const approved = new Set(allowed.lucideIcons.map((n) => n.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase())));
    for (const { name, code } of files) {
      for (const m of code.matchAll(/import\s*\{([^}]+)\}\s*from\s*"lucide-react-native"/g)) {
        for (const raw of m[1]!.split(",")) {
          const icon = raw.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0]!.trim();
          if (!icon || icon === "LucideIcon") continue;
          expect(approved.has(icon), `${name} imports ${icon}, which is not on the approved icon list`).toBe(true);
        }
      }
    }
  });
});
