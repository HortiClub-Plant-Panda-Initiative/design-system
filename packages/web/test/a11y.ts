import axe from "axe-core";

/** Runs axe-core on a rendered element and returns a readable list of problems (empty when clean). */
export async function a11yProblems(root: Element): Promise<string[]> {
  const results = await axe.run(root, {
    // jsdom has no layout or paint, so colour contrast is checked in the browser demo instead.
    rules: { "color-contrast": { enabled: false } },
  });
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`);
}
