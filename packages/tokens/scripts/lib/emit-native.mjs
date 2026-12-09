// native.js and native.d.ts: the typed theme object for React Native (and any JS that wants the values).
// Everything is resolved to literals: numbers in px for sizes, hex strings for colour. Colour roles come per mode.
import { resolve, ROLE_PREFIX, PRIMITIVE_PREFIX } from "./tokens.mjs";

const px = (s) => (typeof s === "string" && s.endsWith("px") ? Number(s.slice(0, -2)) : s);
const ms = (s) => (typeof s === "string" && s.endsWith("ms") ? Number(s.slice(0, -2)) : s);
const em = (s) => (typeof s === "string" && s.endsWith("em") ? Number(s.slice(0, -2)) : s);
export const camel = (k) => k.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const round = (n) => Math.round(n * 100) / 100;

function tree(list, prefix, fn) {
  const out = {};
  for (const t of list.filter((x) => x.path.startsWith(prefix))) {
    out[camel(t.segments.slice(prefix.split(".").filter(Boolean).length).join("."))] = fn(t);
  }
  return out;
}

export function buildNative({ list, byPath }) {
  const r = (t, mode = "light") => resolve(t, mode, byPath);
  const colorsFor = (mode) => tree(list, ROLE_PREFIX, (t) => r(t, mode));

  // primitives, grouped: forest: {50: ...}, ink: "#...", cream: {100, 200}
  const primitive = {};
  for (const t of list.filter((x) => x.path.startsWith(PRIMITIVE_PREFIX))) {
    const seg = t.segments.slice(2);
    if (seg.length === 1) primitive[camel(seg[0])] = r(t);
    else (primitive[camel(seg[0])] ??= {})[seg[1]] = r(t);
  }

  const nativeFace = (famPath, weight) => {
    const fam = byPath.get(famPath);
    const face = fam.ext.native?.[String(weight)];
    if (!face) throw new Error(`No native font face for ${famPath} at weight ${weight}`);
    return face;
  };
  const text = {};
  for (const t of list.filter((x) => x.type === "typography")) {
    const v = t.value;
    const famPath = v.fontFamily.slice(1, -1);
    const weight = r(byPath.get(v.fontWeight.slice(1, -1)));
    const size = px(v.fontSize);
    const style = {
      fontFamily: nativeFace(famPath, weight),
      fontSize: size,
      lineHeight: round(size * v.lineHeight),
      letterSpacing: round(size * em(v.letterSpacing)),
    };
    if (t.ext.desktopSize) style.fontSizeLarge = px(t.ext.desktopSize);
    text[camel(t.segments.at(-1))] = style;
  }

  const shadowFor = (mode) =>
    tree(list, "shadow.", (t) => {
      const v = r(t, mode);
      return { shadowColor: v.color, shadowOffset: { width: px(v.offsetX), height: px(v.offsetY) }, shadowOpacity: 1, shadowRadius: px(v.blur) };
    });

  const group = (prefix, fn = (t) => px(r(t))) => tree(list, prefix, fn);
  const space = {};
  for (const t of list.filter((x) => x.path.startsWith("space."))) space[t.segments.slice(1).join(".")] = px(t.value);

  const reduced = { distance: { rise: 0, lift: 0, nudge: 0 }, scale: { press: 1, pressSmall: 1 } };
  const lightColors = colorsFor("light");
  const darkColors = colorsFor("dark");
  const lightShadow = shadowFor("light");
  const darkShadow = shadowFor("dark");

  return {
    colors: { primitive, light: lightColors, dark: darkColors },
    text,
    space,
    size: group("size."),
    icon: group("icon."),
    radius: group("radius."),
    border: group("border."),
    breakpoint: group("breakpoint."),
    layout: group("layout."),
    z: group("z."),
    shadow: { light: lightShadow, dark: darkShadow },
    motion: {
      duration: group("motion.duration.", (t) => ms(r(t))),
      ease: group("motion.ease.", (t) => r(t)),
      distance: group("motion.distance."),
      scale: group("motion.scale.", (t) => r(t)),
      stagger: ms(r(byPath.get("motion.stagger"))),
      reduced,
    },
    format: {
      currency: { code: r(byPath.get("format.currency.code")), pattern: r(byPath.get("format.currency.pattern")), thousands: r(byPath.get("format.currency.thousands")), decimals: r(byPath.get("format.currency.decimals")) },
      language: { default: r(byPath.get("format.language.default")), rider: r(byPath.get("format.language.rider")) },
    },
    theme: { default: r(byPath.get("theme.default")), attribute: r(byPath.get("theme.attribute")), storageKey: r(byPath.get("theme.storage-key")) },
    themes: {
      light: { colors: lightColors, shadow: lightShadow },
      dark: { colors: darkColors, shadow: darkShadow },
    },
  };
}

const q = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));

function dtsType(v, ind) {
  if (Array.isArray(v)) {
    const t = [...new Set(v.map((x) => dtsType(x, ind)))];
    return v.length && v.every((x) => typeof x === "number") ? `readonly [${v.map(() => "number").join(", ")}]` : `readonly (${t.join(" | ")})[]`;
  }
  if (v && typeof v === "object") {
    const pad = "  ".repeat(ind + 1);
    const body = Object.entries(v).map(([k, x]) => `${pad}readonly ${q(k)}: ${dtsType(x, ind + 1)};`).join("\n");
    return `{\n${body}\n${"  ".repeat(ind)}}`;
  }
  return typeof v === "number" ? "number" : "string";
}

export function emitNative(tokens) {
  const native = buildNative(tokens);
  const header = `// GENERATED by packages/tokens/scripts/build.mjs from packages/tokens/src/*.json.\n// Do not edit by hand: change the JSON and run \`pnpm build\`.\n`;
  const js = header + `\nexport const tokens = ${JSON.stringify(native, null, 2)};\n\n` + Object.keys(native).map((k) => `export const ${k} = tokens.${k};`).join("\n") + "\n";
  const dts = header + `\nexport declare const tokens: ${dtsType(native, 0)};\n\n` + Object.keys(native).map((k) => `export declare const ${k}: typeof tokens.${k};`).join("\n") + `\n\nexport type ThemeName = "light" | "dark";\n`;
  return { js, dts, native };
}
