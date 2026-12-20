"""Exports the three app icon sets (iOS 1024, Google Play 512, Android adaptive layers) into site/icons/, drawn from the current
two-leaf HortiClub seal in site/icons/favicon.svg (made by scripts/make-brand.mjs and scripts/make-icons.mjs, which also own the
favicons, web icons and one-colour logos).
Run: python3 export_icons.py   (needs node + playwright for the PNG step). The outputs are committed."""
import json, os, subprocess, sys
from PIL import Image
import gen_marks2 as m2
import decisions as dc

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "site", "icons")
SVG = os.path.join(OUT, "svg")
ONE = os.path.join(OUT, "onecolour")
for d in (OUT, SVG, ONE):
    os.makedirs(d, exist_ok=True)

CREAM, FOREST, INK, SPROUT = m2.CREAM, m2.FOREST, m2.INK, m2.SPROUT
APPS = {"customer": None, "vendor": "store", "rider": "truck"}

SEAL = open(os.path.join(OUT, "favicon.svg"), encoding="utf8").read()
OAK = "M0 0 C-10 -4 -26 -2 -34 -14 C-40 -24 -28 -30 -26 -32 C-40 -34 -46 -50 -36 -60 C-30 -66 -20 -62 -16 -60 C-22 -72 -14 -90 0 -96 C14 -90 20 -74 14 -62 C24 -64 38 -62 42 -50 C46 -38 34 -32 30 -30 C42 -26 44 -10 32 -4 C24 2 10 -2 0 0Z"
VEIN = "M0 -4 C8 -28 8 -58 0 -88"
LEAVES = ((108, 188, -24, 1.18), (134, 188, 20, 1.02))

def seal_mono(color):
    """The seal in one colour for the Android themed layer: ring, two leaves with the midribs cut out, and the stem."""
    cut = "".join(f'<g transform="translate({x} {y}) rotate({a}) scale({k})"><path d="{VEIN}" stroke="#000" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>' for x, y, a, k in LEAVES)
    leaves = "".join(f'<g transform="translate({x} {y}) rotate({a}) scale({k})"><path d="{OAK}" fill="{color}"/></g>' for x, y, a, k in LEAVES)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="Nursery Panda seal, one colour"><defs>'
            f'<mask id="vm" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240"><rect width="240" height="240" fill="#fff"/>{cut}</mask></defs>'
            f'<circle cx="120" cy="120" r="114" fill="none" stroke="{color}" stroke-width="7"/><circle cx="120" cy="120" r="102" fill="none" stroke="{color}" stroke-width="2.6"/>'
            f'<path d="M108 200 C112 192 118 186 122 182 M132 200 C128 192 122 186 118 182" stroke="{color}" stroke-width="5" stroke-linecap="round" fill="none"/>'
            f'<g mask="url(#vm)">{leaves}</g></svg>')

def w(path, text):
    open(path, "w").write(text)

def glyph(name, cx, cy, r, bg, stroke):
    parts = "".join(f"<{t} " + " ".join(f'{k}="{v}"' for k, v in a.items()) + "/>" for t, a in dc.ICONS[name])
    s = r / 17 * 0.96
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{bg}" stroke="{CREAM}" stroke-width="{r * 3 / 17:.2f}"/>'
            f'<g transform="translate({cx - 12 * s:.2f} {cy - 12 * s:.2f}) scale({s:.4f})" fill="none" stroke="{stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{parts}</g>')

def square(seal_pct, badge, bg=CREAM, badge_at=(72, 72), badge_r=16, mono=False, transparent=False, fit=None):
    """100x100 icon: seal centred at seal_pct of the canvas, optional corner badge.
    fit=R re-centres the seal+badge pair so both touch the same radius, then scales it to radius R (Android safe zone)."""
    size = seal_pct
    off = (100 - size) / 2
    seal = (seal_mono(FOREST) if mono else SEAL).replace("<svg ", f'<svg x="{off}" y="{off}" width="{size}" height="{size}" ', 1)
    body = "" if transparent else f'<rect width="100" height="100" fill="{bg}"/>'
    defs = ""
    if badge and mono:
        bx, by = badge_at
        gap = badge_r * 3 / 17
        parts = "".join(f"<{t} " + " ".join(f'{k}="{v}"' for k, v in a.items()) + "/>" for t, a in dc.ICONS[badge])
        gs = badge_r / 17 * 0.96
        defs = (f'<defs><mask id="kb" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/>'
                f'<circle cx="{bx}" cy="{by}" r="{badge_r + gap}" fill="#000"/></mask>'
                f'<mask id="kg" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/>'
                f'<g transform="translate({bx - 12 * gs:.2f} {by - 12 * gs:.2f}) scale({gs:.4f})" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{parts}</g></mask></defs>')
        body += f'<g mask="url(#kb)">{seal}</g><circle cx="{bx}" cy="{by}" r="{badge_r}" fill="{FOREST}" mask="url(#kg)"/>'
    else:
        body += seal
    if badge and not mono:
        body += glyph(badge, badge_at[0], badge_at[1], badge_r, FOREST, SPROUT)
    if fit and badge:
        import math
        bx, by = badge_at
        ro = badge_r + (badge_r * 3 / 17) / 2
        d = (math.hypot(bx - 50, by - 50) + ro - size / 2) / 2
        t = d / math.sqrt(2)
        k = fit / (size / 2 + d)
        body = f'<g transform="translate(50 50) scale({k:.4f}) translate({-50 - t:.3f} {-50 - t:.3f})">{body}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Nursery Panda app icon">{defs}{body}</svg>'

jobs = []  # (svg path, png path, size, opaque)
def png(svg_name, png_name, size, opaque=False, folder=OUT):
    jobs.append(dict(svg=os.path.join(SVG, svg_name), png=os.path.join(folder, png_name), size=size, opaque=opaque))

# the three apps: iOS 1024, Google Play 512, Android adaptive layers
w(os.path.join(SVG, "adaptive-background.svg"), f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="{CREAM}"/></svg>')
png("adaptive-background.svg", "android-adaptive-background-432.png", 432, opaque=True)
for app, badge in APPS.items():
    w(os.path.join(SVG, f"app-{app}.svg"), square(82, badge))
    png(f"app-{app}.svg", f"ios-{app}-1024.png", 1024, opaque=True)
    png(f"app-{app}.svg", f"play-{app}-512.png", 512, opaque=True)
    # adaptive foreground: seal inside the 66 dp safe zone (61% of 108 dp)
    w(os.path.join(SVG, f"adaptive-fg-{app}.svg"), square(58, badge, badge_at=(66.5, 66.5), badge_r=12.5, transparent=True, fit=30.5 if badge else None))
    png(f"adaptive-fg-{app}.svg", f"android-{app}-foreground-432.png", 432)
    w(os.path.join(SVG, f"adaptive-mono-{app}.svg"), square(58, badge, badge_at=(66.5, 66.5), badge_r=12.5, mono=True, transparent=True, fit=30.5 if badge else None))
    png(f"adaptive-mono-{app}.svg", f"android-{app}-monochrome-432.png", 432)

# rasterise
spec = os.path.join("/tmp", "icon_jobs.json")
json.dump(jobs, open(spec, "w"))
js = '''const { chromium } = require('playwright');
const fs = require('fs');
(async()=>{
  const jobs = JSON.parse(fs.readFileSync(process.argv[2]));
  const b = await chromium.launch();
  for (const j of jobs) {
    const p = await b.newPage({viewport:{width:j.size,height:j.size}, deviceScaleFactor:1});
    const svg = fs.readFileSync(j.svg,'utf8');
    await p.setContent('<body style="margin:0;background:transparent"><div style="width:'+j.size+'px;height:'+j.size+'px">'+svg.replace('<svg ','<svg width="'+j.size+'" height="'+j.size+'" ')+'</div></body>');
    await p.screenshot({path:j.png, omitBackground:true});
    await p.close();
  }
  await b.close();
})();'''
open("/tmp/icon_export.js", "w").write(js)
subprocess.run(["node", "/tmp/icon_export.js", spec], check=True)

# strip the alpha channel where stores want none, and build favicon.ico
for j in jobs:
    if j["opaque"]:
        im = Image.open(j["png"]).convert("RGBA")
        bg = Image.new("RGB", im.size, (255, 248, 236))
        bg.paste(im, mask=im.split()[3])
        bg.save(j["png"], optimize=True)
print("exported", len(jobs), "png files")
