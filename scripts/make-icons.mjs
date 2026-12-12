// Web icons from the new seal: favicons, apple touch icon, PWA icons, favicon.ico. Needs playwright and python3 + PIL for the .ico.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
const svg = readFileSync("site/icons/favicon.svg", "utf8");
const jobs = [["favicon-16", 16, 0], ["favicon-32", 32, 0], ["favicon-48", 48, 0], ["apple-touch-icon-180", 180, 14], ["icon-192", 192, 10], ["icon-512", 512, 10], ["icon-512-maskable", 512, 22]];
const b = await chromium.launch(); const p = await b.newPage();
for (const [name, size, pad] of jobs) {
  const inner = size - 2 * (size * pad / 100);
  const bg = pad ? "#FFF8EC" : "transparent";
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<body style="margin:0;background:${bg};width:${size}px;height:${size}px;display:grid;place-items:center"><div style="width:${inner}px;height:${inner}px">${svg.replace("<svg ", '<svg width="100%" height="100%" ')}</div>`);
  await p.screenshot({ path: `site/icons/${name}.png`, omitBackground: !pad });
}
await b.close();
execSync(`python3 -c "from PIL import Image; im=Image.open('site/icons/favicon-48.png'); im.save('site/icons/favicon.ico', sizes=[(16,16),(32,32),(48,48)]); im.save('site/favicon.ico', sizes=[(16,16),(32,32),(48,48)])"`);
console.log("icons done");
