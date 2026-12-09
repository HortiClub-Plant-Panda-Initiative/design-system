"""Round 2 marks: a detailed panda emblem (A) and a pot mascot (B). Pure SVG strings.
Every call uses its own id prefix so several instances can sit on one page."""
import itertools, math

FOREST = "#0F3D2E"; FOREST2 = "#1B5C45"; SPROUT = "#B8E04A"; TERRA = "#E2683C"; CREAM = "#FFF8EC"; INK = "#10231B"
LEAF1 = "#2F7A52"; LEAF2 = "#4FA05E"; POT_D = "#B94A22"; POT_L = "#F08A62"

_n = itertools.count(1)
def uid(): return f"g{next(_n)}"

def lin(i, c0, c1, x1=0, y1=0, x2=0, y2=1, extra=""):
    return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{extra}<stop offset="0" stop-color="{c0}"/><stop offset="1" stop-color="{c1}"/></linearGradient>'

def rad(i, c0, c1, cx=.5, cy=.5, r=.5, fx=None, fy=None):
    f = f' fx="{fx}" fy="{fy}"' if fx is not None else ""
    return f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}"{f}><stop offset="0" stop-color="{c0}"/><stop offset="1" stop-color="{c1}"/></radialGradient>'

# ---------- sprout ----------
def sprout(a, b, vein, stem, x=100, y=50, s=1.0, edge=None):
    """Two-leaf sprout rooted at (x, y). a and b are (light, dark) gradient pairs. Returns (defs, body)."""
    ia, ib = uid(), uid()
    defs = lin(ia, a[0], a[1], 0, 0, 1, 1) + lin(ib, b[0], b[1], 1, 0, 0, 1)
    ed = f' stroke="{edge}" stroke-width="1.2" stroke-linejoin="round"' if edge else ""
    body = f'<g transform="translate({x} {y}) scale({s}) translate(-100 -50)">'
    body += f'<path d="M100 51 C99 44 100 38 100 33" stroke="{stem}" stroke-width="4.2" stroke-linecap="round" fill="none"/>'
    body += f'<path d="M100 40 C83 45 66 37 60 17 C83 11 99 22 100 40Z" fill="url(#{ia})"{ed}/>'
    body += f'<path d="M100 36 C117 40 132 31 137 13 C115 9 101 19 100 36Z" fill="url(#{ib})"{ed}/>'
    body += f'<path d="M98 38 C86 33 74 26 66 20" stroke="{vein}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/>'
    body += f'<path d="M102 34 C113 29 124 22 131 16" stroke="{vein}" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".75"/>'
    body += '</g>'
    return defs, body

# ---------- panda face ----------
def face(dark_bg=False, leaf=("#5FB04F", "#1F6B47"), leaf2=("#9ED34F", "#2F8A55"), vein="#0F3D2E", stem="#0F3D2E", with_sprout=True, eyes="open", mouth="smile", brows=None, blush=True):
    """Detailed panda head in a 0..200 box (head centre 100,112). Returns (defs, body)."""
    f_fur, f_ear, f_patch, f_iris = uid(), uid(), uid(), uid()
    defs = rad(f_fur, "#FFFFFF", "#E7EFE9", .5, .36, .75, .5, .3)
    defs += rad(f_ear, "#35574A", "#10231B", .35, .3, .8)
    defs += lin(f_patch, "#223B30", "#0B1A14", 0, 0, 0, 1)
    defs += rad(f_iris, "#4FA05E", "#0F3D2E", .5, .4, .6)
    rim = "#FFF8EC" if dark_bg else None
    g = ""
    # ears: dark disc, lit inner, soft rim
    for cx in (48, 152):
        sx = -1 if cx > 100 else 1
        g += f'<circle cx="{cx}" cy="60" r="25" fill="{INK}"/>'
        if rim:
            g += f'<circle cx="{cx}" cy="60" r="25" fill="none" stroke="{rim}" stroke-opacity=".5" stroke-width="2"/>'
        g += f'<circle cx="{cx}" cy="62" r="14.5" fill="url(#{f_ear})"/>'
        g += f'<path d="M{cx - 17 * sx} 52 A22 22 0 0 {1 if sx > 0 else 0} {cx - 3 * sx} 38" stroke="#4E7466" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/>'
    # head: one smooth outline, no cheek tufts
    head = ("M100 47 C136 47 166 62 176 92 C180 104 179 120 174 130 "
            "C169 151 148 167 122 171 C112 175 88 175 78 171 C52 167 31 151 26 130 "
            "C21 120 20 104 24 92 C34 62 64 47 100 47Z")
    g += f'<path d="{head}" fill="url(#{f_fur})"/>'
    # chin shadow
    g += f'<path d="M62 160 C80 172 120 172 138 160 C124 169 76 169 62 160Z" fill="#C7D4CB" opacity=".7"/>'
    # eye patches
    for cx, rot in ((70, 24), (130, -24)):
        g += (f'<g transform="rotate({rot} {cx} 108)"><path d="M{cx - 17} 100 C{cx - 15} 82 {cx + 15} 82 {cx + 17} 100 '
              f'C{cx + 19} 120 {cx + 10} 134 {cx} 134 C{cx - 10} 134 {cx - 19} 120 {cx - 17} 100Z" fill="url(#{f_patch})"/></g>')
    # eyes: white, green iris, pupil, two highlights (variants: joy, down, sleepy)
    for ex, hx in ((75, 1), (125, -1)):
        if eyes == "joy":
            g += f'<path d="M{ex - 9} 111 Q{ex} 98 {ex + 9} 111" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" fill="none"/>'
            continue
        dy = 3.4 if eyes == "down" else 0
        g += f'<circle cx="{ex}" cy="108" r="7.6" fill="#FFFFFF"/>'
        g += f'<circle cx="{ex + 0.6 * hx}" cy="{108.6 + dy}" r="5.2" fill="url(#{f_iris})"/>'
        g += f'<circle cx="{ex + 0.8 * hx}" cy="{108.8 + dy}" r="2.7" fill="{INK}"/>'
        g += f'<circle cx="{ex - 2.4}" cy="{105.4 + dy}" r="1.9" fill="#FFFFFF"/><circle cx="{ex + 2.4}" cy="{111.2 + dy}" r="0.9" fill="#FFFFFF" opacity=".9"/>'
        g += f'<path d="M{ex - 9} 101 Q{ex} 97 {ex + 9} 101" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="1.2" fill="none" stroke-linecap="round"/>'
        if eyes == "sleepy":
            g += f'<path d="M{ex - 9} 108 A9 9 0 0 1 {ex + 9} 108 Z" fill="#1A3128"/><path d="M{ex - 9} 108 H{ex + 9}" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>'
    if brows == "worry":
        g += f'<path d="M55 86 L84 76 M145 86 L116 76" stroke="{INK}" stroke-width="3.2" stroke-linecap="round" fill="none"/>'
    elif brows == "raise":
        g += f'<path d="M57 80 L85 80" stroke="{INK}" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M117 78 Q131 62 146 74" stroke="{INK}" stroke-width="3.2" stroke-linecap="round" fill="none"/>'
    elif brows == "up":
        g += f'<path d="M58 79 Q71 67 85 77 M115 77 Q129 67 142 79" stroke="{INK}" stroke-width="3.2" stroke-linecap="round" fill="none"/>'
    # muzzle shade, blush, nose, mouth, tongue (variants: grin, small, flat, o)
    g += '<ellipse cx="100" cy="132" rx="23" ry="17" fill="#C7D4CB" opacity=".35"/>'
    if blush:
        g += '<ellipse cx="53" cy="132" rx="10" ry="6.5" fill="#F29A78" opacity=".38"/><ellipse cx="147" cy="132" rx="10" ry="6.5" fill="#F29A78" opacity=".38"/>'
    g += f'<path d="M87 124 C87 117 113 117 113 124 C113 131 106 136 100 137 C94 136 87 131 87 124Z" fill="{INK}"/>'
    g += '<ellipse cx="95.5" cy="122" rx="4.6" ry="2.2" fill="#FFFFFF" opacity=".45" transform="rotate(-12 95.5 122)"/>'
    if mouth == "smile":
        g += f'<path d="M100 137 V142 M100 142 C96 148 87 149 83 143 M100 142 C104 148 113 149 117 143" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
        g += '<path d="M94 146 C95 154 105 154 106 146 C103 148 97 148 94 146Z" fill="#E9745A"/>'
    elif mouth == "grin":
        g += f'<path d="M100 137 V141" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
        g += f'<path d="M78 141 C84 168 116 168 122 141 C111 147 89 147 78 141Z" fill="{INK}" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"/>'
        g += '<path d="M89 157 C92 151 108 151 111 157 C107 164 93 164 89 157Z" fill="#E9745A"/>'
    elif mouth == "small":
        g += f'<path d="M100 137 V142 M100 142 C96 147 89 148 85 143 M100 142 C104 147 111 148 115 143" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
    elif mouth == "flat":
        g += f'<path d="M100 137 V141 M89 148 C94 144 98 150 103 146 C107 143 110 147 113 147" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
    elif mouth == "o":
        g += f'<path d="M100 137 V141" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>'
        g += f'<ellipse cx="100" cy="152" rx="6.5" ry="8" fill="{INK}"/><ellipse cx="100" cy="156" rx="3.6" ry="2.8" fill="#E9745A"/>'
    if with_sprout:
        d2, b2 = sprout(leaf, leaf2, vein, stem, 100, 49, 1.0)
        defs += d2; g += b2
    return defs, g

def svg(vb, defs, body, label="Nursery Panda mark"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{label}" focusable="false"><defs>{defs}</defs>{body}</svg>'

def laurel(cx, cy, R):
    """Two laurel branches hugging the lower half of the disc. Returns svg."""
    out = ""
    for side in (1, -1):
        pts = []
        for k in range(8):
            a = 98 + k * 11.5
            pts.append(a)
        # stem arc
        def pt(a, r=R):
            ang = math.radians(a if side == 1 else 180 - a)
            return cx + r * math.cos(ang), cy + r * math.sin(ang)
        x0, y0 = pt(pts[0]); x1, y1 = pt(pts[-1])
        out += f'<path d="M{x0:.1f} {y0:.1f} A{R} {R} 0 0 {1 if side == 1 else 0} {x1:.1f} {y1:.1f}" stroke="#1B5C45" stroke-width="2" fill="none" stroke-linecap="round"/>'
        for i, a in enumerate(pts[1:], 1):
            x, y = pt(a)
            tang = (a + 90) if side == 1 else (180 - a - 90)
            ln = 19 - i * 0.5
            for sgn in (-1, 1):
                rot = tang + sgn * 33 + (0 if side == 1 else 180)
                out += (f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f})"><path d="M0 0 C{ln * .3:.1f} {-7:.1f} {ln * .75:.1f} {-5.5:.1f} {ln:.1f} 0 C{ln * .75:.1f} {5.5:.1f} {ln * .3:.1f} {7:.1f} 0 0Z" fill="#1F6B47" opacity="{.92 - sgn * .0}"/>'
                        f'<path d="M1 0 H{ln * .8:.1f}" stroke="#7FD06A" stroke-width="1" opacity=".55"/></g>')
    return out

# ---------- A: seal ----------
def seal(dark=False, simple=False):
    di, ring, bg = uid(), uid(), uid()
    defs = rad(di, "#DDF47F", "#9CC82E", .5, .42, .62)
    defs += lin(ring, "#1B5C45", "#0A2A20", 0, 0, 0, 1)
    fd, fb = face(dark_bg=False)
    defs += fd
    b = f'<circle cx="120" cy="120" r="117" fill="url(#{ring})"/>'
    # engraved dots on the ring
    dots = "" if simple else "".join(f'<circle cx="{120 + 111.5 * math.cos(math.radians(a)):.2f}" cy="{120 + 111.5 * math.sin(math.radians(a)):.2f}" r="1.5" fill="{SPROUT}" opacity=".85"/>' for a in range(0, 360, 10))
    b += dots
    b += f'<circle cx="120" cy="120" r="104.5" fill="none" stroke="{SPROUT}" stroke-width="{3 if simple else 1.6}" opacity=".9"/>'
    b += f'<circle cx="120" cy="120" r="101" fill="url(#{di})"/>'
    if not simple:
        b += laurel(120, 126, 79)
    b += f'<g transform="translate(120 130) scale(.86) translate(-100 -112)">{fb}</g>'
    return svg("0 0 240 240", defs, b, "Nursery Panda seal")

# ---------- B: mascot in a pot ----------
def mascot(dark=False):
    pot_g, pot_s, rim_g, soil, leafL, leafR = uid(), uid(), uid(), uid(), uid(), uid()
    defs = lin(pot_g, "#EE7B4E", "#C4552B", 0, 0, 1, 0, '')
    defs += lin(rim_g, "#F08A62", "#C94F25", 0, 0, 0, 1)
    defs += lin(leafL, "#7CC55A", "#1F6B47", 0, 0, 1, 1) + lin(leafR, "#9ED34F", "#2A7F52", 1, 0, 0, 1)
    fd, fb = face(dark_bg=dark, leaf=("#6DBE56", "#1F6B47"), leaf2=("#A8DA55", "#2F8A55"), vein="#0F3D2E", stem="#14503B")
    defs += fd
    b = ""
    if dark:
        disc = uid(); defs += rad(disc, "#DDF47F", "#9CC82E", .5, .42, .62)
        b += f'<circle cx="130" cy="148" r="128" fill="url(#{disc})"/>'
    if dark:
        b += '<g transform="translate(130 148) scale(.84) translate(-130 -148)">'
    b += '<ellipse cx="130" cy="262" rx="82" ry="9" fill="#0F3D2E" opacity=".18"/>'
    # back leaves flaring out from behind the rim
    b += f'<path d="M80 200 C46 204 20 184 14 150 C44 146 72 164 80 200Z" fill="url(#{leafL})"/>'
    b += '<path d="M76 196 C58 186 36 170 22 152" stroke="#0F3D2E" stroke-opacity=".35" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    b += f'<path d="M180 200 C214 204 240 184 246 150 C216 146 188 164 180 200Z" fill="url(#{leafR})"/>'
    b += '<path d="M184 196 C202 186 224 170 238 152" stroke="#0F3D2E" stroke-opacity=".35" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    # head (chin hidden behind the pot)
    b += f'<g transform="translate(30 27)">{fb}</g>'
    # pot body
    b += f'<path d="M62 206 H198 L184 254 Q182 262 172 262 H88 Q78 262 76 254Z" fill="url(#{pot_g})"/>'
    b += '<path d="M76 206 H98 L90 262 H88 Q78 262 76 254Z" fill="#FFB38C" opacity=".35"/>'
    b += '<path d="M178 206 H198 L184 254 Q182 262 172 262 H168Z" fill="#8C3515" opacity=".35"/>'
    # leaf-pattern band
    b += f'<path d="M71 232 H189" stroke="{CREAM}" stroke-width="2.2" opacity=".9"/>'
    for i, x in enumerate(range(84, 190, 18)):
        b += f'<path d="M{x} 247 C{x - 6} 241 {x - 5} 235 {x} 232 C{x + 5} 235 {x + 6} 241 {x} 247Z" fill="{CREAM}" opacity=".9"/>'
    # rim
    b += f'<rect x="52" y="190" width="156" height="24" rx="9" fill="url(#{rim_g})"/>'
    b += '<rect x="56" y="192" width="148" height="5" rx="2.5" fill="#FFC4A3" opacity=".6"/>'
    b += '<path d="M60 210 H200" stroke="#8C3515" stroke-opacity=".4" stroke-width="2"/>'
    # paws on the rim, with toe lines
    for px in (82, 178):
        b += f'<ellipse cx="{px}" cy="193" rx="21" ry="13" fill="{INK}"/>'
        if dark:
            pass
        b += f'<ellipse cx="{px - 4}" cy="189" rx="12" ry="5" fill="#35574A" opacity=".6"/>'
        b += f'<path d="M{px - 8} 196 V202 M{px} 198 V204 M{px + 8} 196 V202" stroke="{CREAM}" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/>'
    if dark:
        b += '</g>'
    return svg("-8 10 276 276" if dark else "4 28 252 253", defs, b, "Nursery Panda mascot")

if __name__ == "__main__":
    import sys
    open("/tmp/m2.html", "w").write(
        '<body style="margin:0;display:flex;gap:20px;padding:20px;background:#ddd;flex-wrap:wrap">'
        f'<div style="width:380px;background:#FFF8EC;padding:20px">{seal(False)}</div>'
        f'<div style="width:380px;background:#0A1812;padding:20px">{seal(True)}</div>'
        f'<div style="width:380px;background:#FFF8EC;padding:20px">{mascot(False)}</div>'
        f'<div style="width:380px;background:#0A1812;padding:20px">{mascot(True)}</div></body>')
    print("ok")
