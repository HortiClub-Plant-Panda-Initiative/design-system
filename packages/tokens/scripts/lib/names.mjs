// One place that turns a token path into the names used in CSS, Tailwind and React Native.
const PREFIXES = [
  ["color.primitive.", ""],
  ["color.role.", ""],
  ["font.family.", "font-"],
  ["font.weight.", "weight-"],
  ["text.", "text-"],
  ["space.", "space-"],
  ["size.", "size-"],
  ["icon.", "icon-"],
  ["radius.", "radius-"],
  ["border.", "border-"],
  ["breakpoint.", "breakpoint-"],
  ["layout.", "layout-"],
  ["z.", "z-"],
  ["shadow.", "shadow-"],
  ["motion.duration.", "duration-"],
  ["motion.ease.", "ease-"],
  ["motion.distance.", "distance-"],
  ["motion.scale.", "scale-"],
];

/** CSS custom property name for a token, or null when the token has no CSS form (format, theme). */
export function cssName(path) {
  if (path === "motion.stagger") return "--np-stagger";
  for (const [prefix, out] of PREFIXES) {
    if (path.startsWith(prefix)) return "--np-" + out + path.slice(prefix.length).replaceAll(".", prefix === "color.primitive." ? "-" : "_");
  }
  return null;
}

/** Last segment of a path, used as the Tailwind key. A dot inside a key (2.5) stays a dot. */
export function leafKey(token, groupSegments) {
  return token.segments.slice(groupSegments).join(".");
}

export function escapeCssIdent(s) {
  return s.replaceAll(".", "\\.");
}

const GENERIC_FONTS = new Set(["ui-sans-serif", "system-ui", "sans-serif", "serif", "monospace"]);
export function quoteFont(name) {
  return GENERIC_FONTS.has(name) ? name : `"${name}"`;
}
