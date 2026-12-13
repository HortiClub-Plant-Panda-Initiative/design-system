// Redraws the brand seal as the HortiClub two-leaf mark and swaps it into every lockup, the emblems and favicon.svg.
// Run: node scripts/make-brand.mjs   (then python3 export_icons-like PNG step: node scripts/make-icons.mjs)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
// The HortiClub leaf: broad rounded lobes and one white midrib, as in the HortiClub logo.
const OAK = "M0 0 C-10 -4 -26 -2 -34 -14 C-40 -24 -28 -30 -26 -32 C-40 -34 -46 -50 -36 -60 C-30 -66 -20 -62 -16 -60 C-22 -72 -14 -90 0 -96 C14 -90 20 -74 14 -62 C24 -64 38 -62 42 -50 C46 -38 34 -32 30 -30 C42 -26 44 -10 32 -4 C24 2 10 -2 0 0Z";
const VEINS = "M0 -4 C8 -28 8 -58 0 -88";
export const seal = (dark, p = "s") => {
  const t = dark
    ? { ring: ["#1B5C45", "#0A2A20"], edge: "#B8E04A", disc: ["#17503B", "#0B2A20"], ld: ["#3FA866", "#5FD08A"], ll: ["#B8E04A", "#DDF47F"], vein: "#0B2A20", stem: "#8FD9A8", ov: .95 }
    : { ring: ["#1B5C45", "#0A2A20"], edge: "#B8E04A", disc: ["#FFFDF6", "#F1EBD8"], ld: ["#1F6B47", "#2F8A55"], ll: ["#7DBB3C", "#B8E04A"], vein: "#fff", stem: "#0F3D2E", ov: .95 };
  const leaf = (k, x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="${OAK}" fill="url(#${p}${k})" stroke="#0F3D2E" stroke-opacity=".35" stroke-width="2" stroke-linejoin="round"/><path d="${VEINS}" stroke="${t.vein}" stroke-opacity="${t.ov}" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="Nursery Panda seal" focusable="false"><defs>` +
    `<linearGradient id="${p}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.ring[0]}"/><stop offset="1" stop-color="${t.ring[1]}"/></linearGradient>` +
    `<radialGradient id="${p}d" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="${t.disc[0]}"/><stop offset="1" stop-color="${t.disc[1]}"/></radialGradient>` +
    `<linearGradient id="${p}a" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${t.ld[0]}"/><stop offset="1" stop-color="${t.ld[1]}"/></linearGradient>` +
    `<linearGradient id="${p}b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${t.ll[0]}"/><stop offset="1" stop-color="${t.ll[1]}"/></linearGradient></defs>` +
    `<circle cx="120" cy="120" r="117" fill="url(#${p}r)"/><circle cx="120" cy="120" r="104.5" fill="none" stroke="${t.edge}" stroke-width="3" opacity=".9"/><circle cx="120" cy="120" r="101" fill="url(#${p}d)"/>` +
    `<path d="M108 200 C112 192 118 186 122 182 M132 200 C128 192 122 186 118 182" stroke="${t.stem}" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    leaf("a", 108, 188, -24, 1.18) + leaf("b", 134, 188, 20, 1.02) + `</svg>`;
};
const R = "site/logos/round2/";
let n = 0;
for (const f of readdirSync(R)) {
  if (!f.endsWith(".svg") || f.startsWith("mascot")) continue;
  const dark = f.includes("-dark");
  let s = readFileSync(R + f, "utf8");
  if (f.startsWith("emblem")) { writeFileSync(R + f, seal(dark, "e")); n++; continue; }
  const i = s.indexOf("<svg ", 10);
  if (i < 0) continue;
  const j = s.indexOf("</svg>", i) + 6;
  const open = s.slice(i, s.indexOf(">", i) + 1).match(/<svg (x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*")/)[1];
  s = s.slice(0, i) + seal(dark, "l").replace("<svg ", `<svg ${open} `) + s.slice(j);
  writeFileSync(R + f, s); n++;
}
writeFileSync("site/icons/favicon.svg", seal(false, "f"));
console.log("rewrote", n, "logo files");
