"""Exports the icon and one-colour logo files (step 2.3) into site/icons/: SVG sources, PNGs at store sizes, favicon.ico.
Run: python3 export_icons.py   (needs node + playwright for the PNG step). The outputs are committed."""
import json, os, subprocess, sys
from PIL import Image
import gen_marks2 as m2
import lockups as lk
import decisions as dc
from mono import seal_mono

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "site", "icons")
SVG = os.path.join(OUT, "svg")
ONE = os.path.join(OUT, "onecolour")
for d in (OUT, SVG, ONE):
    os.makedirs(d, exist_ok=True)

CREAM, FOREST, INK, SPROUT = m2.CREAM, m2.FOREST, m2.INK, m2.SPROUT
APPS = {"customer": None, "vendor": "store", "rider": "truck"}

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
    seal = (seal_mono(FOREST) if mono else m2.seal(False, simple=True)).replace("<svg ", f'<svg x="{off}" y="{off}" width="{size}" height="{size}" ', 1)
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

# favicon: the seal alone on a transparent ground (the cream tile wastes tab pixels), as SVG and PNG
fav = m2.seal(False, simple=True)
w(os.path.join(SVG, "favicon.svg"), fav)
w(os.path.join(OUT, "favicon.svg"), fav)
for sz in (16, 32, 48):
    png("favicon.svg", f"favicon-{sz}.png", sz)

# website and PWA icons
w(os.path.join(SVG, "square-seal.svg"), square(82, None))
png("square-seal.svg", "apple-touch-icon-180.png", 180, opaque=True)
png("square-seal.svg", "icon-192.png", 192, opaque=True)
png("square-seal.svg", "icon-512.png", 512, opaque=True)
w(os.path.join(SVG, "square-seal-maskable.svg"), square(66, None))
png("square-seal-maskable.svg", "icon-512-maskable.png", 512, opaque=True)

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

# one-colour logos: forest, ink (black-ish for print) and reversed (cream, for dark or forest backgrounds)
cols = {"forest": FOREST, "ink": INK, "cream": CREAM}
for n, c in cols.items():
    w(os.path.join(ONE, f"seal-{n}.svg"), seal_mono(c))
    w(os.path.join(ONE, f"lockup-heritage-{n}.svg"), lk.lockup_h("heritage", False, mono=c))
    w(os.path.join(ONE, f"lockup-stacked-heritage-{n}.svg"), lk.lockup_v("heritage", False, mono=c))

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
ims = [Image.open(os.path.join(OUT, f"favicon-{s}.png")).convert("RGBA") for s in (16, 32, 48)]
ims[2].save(os.path.join(OUT, "favicon.ico"), format="ICO", sizes=[(16, 16), (32, 32), (48, 48)], append_images=ims[:2])
print("exported", len(jobs), "png files")
