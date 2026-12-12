// Draws the six mascot poses (light and dark) into site/mascot. The mascot is a terracotta pot with a face and the
// HortiClub two-leaf sprout (one dark oak leaf, one light oak leaf) growing out of it.
// Run: node scripts/make-mascot.mjs   then   node packages/native/scripts/gen-mascot.mjs
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "site", "mascot");

const THEMES = {
  light: { ink: "#10231B", prop: "#10231B", paper: "#FFF8EC", shadow: "#0F3D2E", shadowOpacity: ".18", leafDark: ["#2F8A55", "#0F5A36"], leafLight: ["#B8E04A", "#5FB04F"], vein: "#FFFFFF" },
  dark: { ink: "#10231B", prop: "#FFF8EC", paper: "#10231B", shadow: "#000000", shadowOpacity: ".35", leafDark: ["#3FA06A", "#1B7A47"], leafLight: ["#CBEA6A", "#78C257"], vein: "#FFFFFF" },
};

/** An oak leaf drawn from its base (0,0) up to its tip (0,-96), with three rounded lobes each side. */
const OAK = (() => {
  const inner = [[0, 0], [9, -26], [8, -50], [4, -74], [0, -96]];
  const bulge = [[34, -10], [38, -38], [30, -62], [16, -90]];
  let d = "M0 0";
  for (let i = 0; i < 4; i++) d += ` Q${bulge[i][0]} ${bulge[i][1]} ${inner[i + 1][0]} ${inner[i + 1][1]}`;
  for (let i = 3; i >= 0; i--) d += ` Q${-bulge[i][0]} ${bulge[i][1]} ${-inner[i][0]} ${inner[i][1]}`;
  return `${d}Z`;
})();
const VEINS = "M0 -4 V-86 M0 -26 L14 -38 M0 -26 L-14 -38 M0 -48 L16 -62 M0 -48 L-16 -62 M0 -68 L9 -78 M0 -68 L-9 -78";

const defs = (t, id) => `<defs>
<linearGradient id="pot${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#EE7B4E"/><stop offset="1" stop-color="#C4552B"/></linearGradient>
<linearGradient id="rim${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F08A62"/><stop offset="1" stop-color="#C94F25"/></linearGradient>
<linearGradient id="ld${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${t.leafDark[1]}"/><stop offset="1" stop-color="${t.leafDark[0]}"/></linearGradient>
<linearGradient id="ll${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${t.leafLight[1]}"/><stop offset="1" stop-color="${t.leafLight[0]}"/></linearGradient>
</defs>`;

const leaf = (id, kind, x, y, angle, scale = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path d="${OAK}" fill="url(#${kind}${id})" stroke="#0F3D2E" stroke-opacity=".5" stroke-width="2" stroke-linejoin="round"/><path d="${VEINS}" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round" fill="none"/></g>`;

/** The sprout: the dark leaf leans left, the light leaf leans right, as in the HortiClub mark. */
const sprout = (id, a = -30, b = 26, scaleA = 1.08, scaleB = 1) =>
  `<path d="M130 154 C126 146 122 140 118 134" stroke="#0F3D2E" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M130 154 C134 146 138 140 142 134" stroke="#0F3D2E" stroke-width="5" stroke-linecap="round" fill="none"/>` +
  leaf(id, "ld", 119, 138, a, scaleA) + leaf(id, "ll", 141, 138, b, scaleB);

const pot = (id) =>
  `<path d="M66 170 H194 L180 250 Q178 262 166 262 H94 Q82 262 80 250Z" fill="url(#pot${id})"/>` +
  `<path d="M80 170 H104 L96 262 H94 Q82 262 80 250Z" fill="#FFB38C" opacity=".3"/><path d="M182 170 H194 L180 250 Q178 262 166 262 H162Z" fill="#8C3515" opacity=".3"/>` +
  `<rect x="56" y="146" width="148" height="28" rx="10" fill="url(#rim${id})"/><rect x="61" y="149" width="138" height="5" rx="2.5" fill="#FFC4A3" opacity=".6"/><path d="M62 170 H198" stroke="#8C3515" stroke-opacity=".4" stroke-width="2"/>`;

const cheeks = `<ellipse cx="94" cy="226" rx="11" ry="7" fill="#FFB38C" opacity=".6"/><ellipse cx="166" cy="226" rx="11" ry="7" fill="#FFB38C" opacity=".6"/>`;
const openEyes = (t, dx = 0, dy = 0) =>
  [106, 154].map((x) => `<ellipse cx="${x}" cy="204" rx="9" ry="11" fill="${t.ink}"/><circle cx="${x + 3 + dx}" cy="${200 + dy}" r="3.4" fill="#fff"/><circle cx="${x - 2 + dx / 2}" cy="${208 + dy / 2}" r="1.6" fill="#fff" opacity=".8"/>`).join("");
const happyEyes = (t) => `<path d="M96 208 Q106 194 116 208 M144 208 Q154 194 164 208" stroke="${t.ink}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const smile = (t) => `<path d="M114 222 Q130 244 146 222Z" fill="${t.ink}" stroke="${t.ink}" stroke-width="3" stroke-linejoin="round"/><path d="M122 234 Q130 229 138 234 Q130 242 122 234Z" fill="#E9745A"/>`;
const smallSmile = (t) => `<path d="M118 226 Q130 236 142 226" stroke="${t.ink}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
const frown = (t) => `<path d="M118 232 Q130 222 142 232" stroke="${t.ink}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;

const sparkle = (x, y, s, o = 1) => `<path d="M${x} ${y - s} C${x + s * 0.2} ${y - s * 0.3} ${x + s * 0.3} ${y - s * 0.2} ${x + s} ${y} C${x + s * 0.3} ${y + s * 0.2} ${x + s * 0.2} ${y + s * 0.3} ${x} ${y + s} C${x - s * 0.2} ${y + s * 0.3} ${x - s * 0.3} ${y + s * 0.2} ${x - s} ${y} C${x - s * 0.3} ${y - s * 0.2} ${x - s * 0.2} ${y - s * 0.3} ${x} ${y - s}Z" fill="#B8E04A" opacity="${o}"/>`;
const shadow = (t, cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="9" fill="${t.shadow}" opacity="${t.shadowOpacity}"/>`;
const stroke = (t, w = 4) => `stroke="${t.prop}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

const svg = (box, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="${label}" focusable="false">${body}</svg>`;

const gift = (t, x, y) =>
  `<g transform="rotate(-8 ${x + 40} ${y + 30})"><rect x="${x}" y="${y}" width="80" height="60" rx="8" fill="#FFF8EC" stroke="#10231B" stroke-width="3.2"/><rect x="${x + 34}" y="${y}" width="12" height="60" fill="#B8E04A" stroke="#10231B" stroke-width="3.2"/><path d="M${x + 40} ${y} C${x + 24} ${y - 22} ${x + 10} ${y - 8} ${x + 36} ${y - 2} M${x + 40} ${y} C${x + 56} ${y - 22} ${x + 70} ${y - 8} ${x + 44} ${y - 2}" stroke="#10231B" stroke-width="3.2" fill="#B8E04A" stroke-linecap="round"/></g>`;

const POSES = {
  happy: (t, id) => svg("-4 8 270 270", "Nursery Panda mascot, a potted two-leaf sprout, happy and waving",
    defs(t, id) + shadow(t, 130, 264, 84) + sprout(id, -34, 40, 1.08, 1.14) + pot(id) + happyEyes(t) + cheeks + smile(t) +
    sparkle(232, 70, 11) + sparkle(30, 96, 9, 0.9) + sparkle(236, 28, 6, 0.8) + sparkle(12, 40, 6, 0.8)),
  "order-done": (t, id) => svg("-8 4 296 272", "Nursery Panda mascot, a potted two-leaf sprout, with a delivered parcel",
    defs(t, id) + shadow(t, 130, 264, 84) + sprout(id, -30, 30) + pot(id) + happyEyes(t) + cheeks + smile(t) +
    gift(t, 196, 150) + `<circle cx="30" cy="70" r="21" fill="#B8E04A" stroke="#10231B" stroke-width="3.2"/><path d="M20 71 L27 78 L41 62" stroke="#10231B" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
    sparkle(262, 40, 9) + sparkle(12, 130, 7, 0.9)),
  "empty-cart": (t, id) => svg("-6 20 446 250", "Nursery Panda mascot, a potted two-leaf sprout, beside an empty cart",
    `<g transform="translate(0 0)">` + defs(t, id) + shadow(t, 200, 264, 190) +
    `<g transform="translate(40 0)">${sprout(id, -62, 58, 1.0, 0.95)}${pot(id)}${openEyes(t, 0, 1)}<path d="M92 190 Q104 182 118 188 M142 188 Q156 182 168 190" stroke="${t.ink}" stroke-width="3.5" stroke-linecap="round" fill="none"/>${cheeks}${frown(t)}</g>` +
    `<g ${stroke(t, 5)} fill="none"><path d="M300 90 H318 L344 188 H414"/><path d="M322 108 H420 L406 176 H338Z" fill="${t.paper}" fill-opacity=".9"/><path d="M366 108 V176 M342 142 H414" stroke-width="2.4" opacity=".6"/></g><circle cx="350" cy="214" r="11" fill="${t.paper}" stroke="${t.prop}" stroke-width="5"/><circle cx="406" cy="214" r="11" fill="${t.paper}" stroke="${t.prop}" stroke-width="5"/><path d="M366 142 q6 -6 12 0 q-6 6 -12 0" stroke="${t.prop}" stroke-width="2.4" fill="none" opacity=".7"/></g>`),
  loading: (t, id) => svg("-4 -4 300 282", "Nursery Panda mascot, a potted two-leaf sprout, being watered",
    defs(t, id) + shadow(t, 130, 264, 84) + sprout(id, -26, 30, 1.0, 1.12) + pot(id) + openEyes(t, 3, -2) + cheeks + smallSmile(t) +
    `<g transform="rotate(-24 226 40)"><path d="M190 22 H240 Q252 22 252 34 V62 Q252 74 240 74 H200 Q188 74 188 62Z" fill="#B8E04A" stroke="#10231B" stroke-width="3.2"/><path d="M188 38 L158 24 L164 36 L188 48" fill="#B8E04A" stroke="#10231B" stroke-width="3.2" stroke-linejoin="round"/><path d="M252 34 Q276 30 276 54" stroke="#10231B" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>` +
    `<g fill="#7FC8E8" opacity=".9"><path d="M176 80 q-4 8 0 12 q4 -4 0 -12Z"/><path d="M190 98 q-4 8 0 12 q4 -4 0 -12Z"/><path d="M168 106 q-4 8 0 12 q4 -4 0 -12Z"/></g>` +
    sparkle(30, 70, 8, 0.9) + sparkle(270, 150, 7)),
  error: (t, id) => svg("-4 0 272 278", "Nursery Panda mascot, a potted two-leaf sprout, puzzled",
    defs(t, id) + shadow(t, 130, 264, 84) + `<g transform="rotate(-6 130 262)">${sprout(id, -44, 44, 0.98, 0.92)}${pot(id)}${openEyes(t, -2, 2)}<path d="M92 188 L116 192 M144 182 Q156 174 168 184" stroke="${t.ink}" stroke-width="3.5" stroke-linecap="round" fill="none"/>${cheeks}<path d="M116 230 Q123 224 130 230 Q137 236 144 230" stroke="${t.ink}" stroke-width="4.5" stroke-linecap="round" fill="none"/></g>` +
    `<path d="M214 70 C214 46 252 46 252 72 C252 90 232 90 232 110" stroke="${t.prop}" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="232" cy="132" r="6.5" fill="${t.prop}"/>`),
  delivering: (t, id) => svg("-4 14 336 304", "Nursery Panda mascot, a potted two-leaf sprout, riding a delivery scooter",
    defs(t, id) + shadow(t, 170, 306, 150) +
    `<path d="M0 188 h40" stroke="#A1AAA6" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M10 214 h32" stroke="#A1AAA6" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M0 240 h24" stroke="#A1AAA6" stroke-width="5" stroke-linecap="round" opacity=".55"/>` +
    `<g transform="translate(60 0) scale(0.92) translate(0 24)"><g transform="translate(0 0)">${sprout(id, -28, 30)}${pot(id)}${openEyes(t, 3, 0)}${cheeks}${smile(t)}</g></g>` +
    `<g ${stroke(t, 6)} fill="none"><path d="M70 266 H300"/><path d="M286 266 L278 190 H252"/></g><circle cx="108" cy="286" r="22" fill="${t.paper}" stroke="${t.prop}" stroke-width="6"/><circle cx="270" cy="286" r="22" fill="${t.paper}" stroke="${t.prop}" stroke-width="6"/><circle cx="108" cy="286" r="5" fill="${t.prop}"/><circle cx="270" cy="286" r="5" fill="${t.prop}"/>` +
    `<rect x="6" y="196" width="62" height="58" rx="9" fill="#FFF8EC" stroke="#10231B" stroke-width="3.2"/><rect x="30" y="196" width="12" height="58" fill="#B8E04A" stroke="#10231B" stroke-width="3.2"/>`),
};

let n = 0;
for (const [theme, t] of Object.entries(THEMES))
  for (const [name, draw] of Object.entries(POSES)) {
    writeFileSync(join(out, `${name}-${theme}.svg`), `${draw(t, `${name[0]}${theme[0]}`)}\n`);
    n += 1;
  }
console.log(`site/mascot: ${n} drawings`);
