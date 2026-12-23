import { describe, expect, it } from "vitest";
import { LOGO_DRAWINGS } from "../src/logo-data.js";

// react-native-svg draws a nested <svg> as its own native view and ignores x, y and the outer viewBox,
// which left the lockup blank on a phone (23 Dec 2026). Every drawing must be one flat <svg>.
describe("logo drawings", () => {
  it("each has exactly one svg element", () => {
    for (const [name, drawing] of Object.entries(LOGO_DRAWINGS)) {
      expect(drawing.xml.match(/<svg\b/g)?.length, `${name} has a nested svg`).toBe(1);
    }
  });
});
