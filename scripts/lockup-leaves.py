"""Puts the HortiClub two-leaf mark between "Nursery" and "Panda" in the heritage lockups.
Splits the merged name path at the gap, moves "Panda" right, adds the leaves, widens the drawing.
Run once per lockup file (it skips files that already have the leaves): python3 scripts/lockup-leaves.py"""
import re, sys

W = 84.0  # how much wider the name gets
SPLIT_X = 360.0  # in the name's own coordinates, inside the gap between the two words
GAP_MID = 358.35
OAK = None
VEINS = "M0 -4 C8 -28 8 -58 0 -88"

def oak():
    return "M0 0 C-10 -4 -26 -2 -34 -14 C-40 -24 -28 -30 -26 -32 C-40 -34 -46 -50 -36 -60 C-30 -66 -20 -62 -16 -60 C-22 -72 -14 -90 0 -96 C14 -90 20 -74 14 -62 C24 -64 38 -62 42 -50 C46 -38 34 -32 30 -30 C42 -26 44 -10 32 -4 C24 2 10 -2 0 0Z"

def split_path(d):
    subs = re.findall(r"M[^M]*", d)
    left, right = [], []
    for sp in subs:
        xs = []
        for c, args in re.findall(r"([MLQCHVZ])([^MLQCHVZ]*)", sp):
            n = [float(v) for v in re.findall(r"-?\d+\.?\d*", args)]
            if c in "MLQC": xs += n[0::2]
            elif c == "H": xs += n
        (right if min(xs) > SPLIT_X else left).append(sp)
    return "".join(left), "".join(right)

def pair(g1, g2, stem):
    leaf = lambda grad, x, a, s: (f'<g transform="translate({x} 0) rotate({a}) scale({s})"><path d="{oak()}" fill="url(#{grad})" stroke="#0F3D2E" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>'
                                  f'<path d="{VEINS}" stroke="#fff" stroke-opacity=".95" stroke-width="3.4" stroke-linecap="round" fill="none"/></g>')
    cx = 3.0 + (345.61 + 371.09 + W) / 2 + 2  # centre of the widened gap, in the name group's coordinates
    return (f'<g data-leaves="1" transform="translate({cx:.2f} -4)"><path d="M-6 8 C-3 0 3 -6 8 -10 M6 8 C3 0 -3 -6 -8 -10" stroke="{stem}" stroke-width="2.6" stroke-linecap="round" fill="none"/>'
            + leaf(g1, -19, -16, 0.64) + leaf(g2, 21, 14, 0.54) + "</g>")

def run(path):
    s = open(path).read()
    if 'data-leaves' in s:
        # redo the mark in place: it sits between the two name paths
        i = s.index('<g data-leaves'); j = s.index(f'<path transform="translate({3.0 + W} 0)"')
        mark = pair(*re.findall(r'fill="url\(#(g\d+)\)"', s[s.index("rotate(-22)"):])[:2], "#8FD9A8" if "-dark" in path else "#0F3D2E")
        open(path, "w").write(s[:i] + mark + s[j:])
        return
    stacked = "stacked" in path
    dark = "-dark" in path
    # the grads the sprout tip already uses
    g1, g2 = re.findall(r'fill="url\(#(g\d+)\)"', s[s.index("rotate(-22)"):])[:2]
    m = re.search(r'<path transform="translate\(3\.0 0\)" d="([^"]*)" fill="([^"]*)"/>', s)
    left, right = split_path(m.group(1))
    fill = m.group(2)
    stem = "#8FD9A8" if dark else "#0F3D2E"
    new = (f'<path transform="translate(3.0 0)" d="{left}" fill="{fill}"/>' + pair(g1, g2, stem)
           + f'<path transform="translate({3.0 + W} 0)" d="{right}" fill="{fill}"/>')
    s = s.replace(m.group(0), new, 1)
    # the sprout tip follows "Panda"
    s = s.replace('translate(642.8 -50.3) rotate(-22)', f'translate({642.8 + W:.1f} -50.3) rotate(-22)', 1)
    # the tagline and its two lines stay centred under the longer name
    tm = re.search(r'(<path transform="translate\(219\.5 46\.6\)".*?/>)(<path d="M38\.8[^"]*"[^>]*/>)', s)
    s = s.replace(tm.group(0), f'<g transform="translate({W / 2} 0)">' + tm.group(1) + tm.group(2) + "</g>", 1)
    vb = re.search(r'viewBox="([-\d. ]+)"', s)
    a = vb.group(1).split()
    a[2] = f"{float(a[2]) + W:.1f}"
    s = s.replace(vb.group(0), 'viewBox="' + " ".join(a) + '"', 1)
    if stacked:
        sm = re.search(r'<svg x="([\d.]+)" y="([\d.]+)"', s)
        s = s.replace(sm.group(0), f'<svg x="{float(sm.group(1)) + W / 2:.1f}" y="{sm.group(2)}"', 1)
    open(path, "w").write(s)

for f in sys.argv[1:] or [f"site/logos/round2/lockup-{k}heritage-{t}.svg" for k in ("", "stacked-") for t in ("light", "dark")]:
    run(f)
print("lockups done")
