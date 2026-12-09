"""Mascot poses (step 2.3): the panda in the pot, six ways. Pure SVG strings, built from the same parts as gen_marks2.mascot().
Poses: happy, delivering, empty cart, error, loading, order done. Each is drawn for light and dark.
In dark mode the pose sits on the sprout disc, as the mascot does."""
import math
import gen_marks2 as m
from gen_marks2 import uid, lin, rad, face, sprout, svg, FOREST, FOREST2, SPROUT, CREAM, INK

PAW_W = 24  # arm thickness in mascot units


def core(dark, *, eyes="open", mouth="smile", brows=None, tilt=0, blush=True, with_sprout=True):
    """The mascot in its own 0..260 box (pot centre x=130, pot bottom y=262, head translate 30,27).
    Returns dict(defs, back, head, pot, rim_paws). Callers add props between the layers."""
    pot_g, rim_g, leafL, leafR = uid(), uid(), uid(), uid()
    defs = lin(pot_g, "#EE7B4E", "#C4552B", 0, 0, 1, 0, "")
    defs += lin(rim_g, "#F08A62", "#C94F25", 0, 0, 0, 1)
    defs += lin(leafL, "#7CC55A", "#1F6B47", 0, 0, 1, 1) + lin(leafR, "#9ED34F", "#2A7F52", 1, 0, 0, 1)
    fd, fb = face(dark_bg=dark, leaf=("#6DBE56", "#1F6B47"), leaf2=("#A8DA55", "#2F8A55"), vein=FOREST, stem="#14503B",
                  with_sprout=with_sprout, eyes=eyes, mouth=mouth, brows=brows, blush=blush)
    defs += fd
    back = ""
    back += f'<path d="M80 200 C46 204 20 184 14 150 C44 146 72 164 80 200Z" fill="url(#{leafL})"/>'
    back += '<path d="M76 196 C58 186 36 170 22 152" stroke="#0F3D2E" stroke-opacity=".35" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    back += f'<path d="M180 200 C214 204 240 184 246 150 C216 146 188 164 180 200Z" fill="url(#{leafR})"/>'
    back += '<path d="M184 196 C202 186 224 170 238 152" stroke="#0F3D2E" stroke-opacity=".35" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    rot = f' rotate({tilt} 130 160)' if tilt else ""
    head = f'<g transform="translate(30 27){rot}">{fb}</g>' if not rot else f'<g transform="rotate({tilt} 130 168) translate(30 27)">{fb}</g>'
    pot = f'<path d="M62 206 H198 L184 254 Q182 262 172 262 H88 Q78 262 76 254Z" fill="url(#{pot_g})"/>'
    pot += '<path d="M76 206 H98 L90 262 H88 Q78 262 76 254Z" fill="#FFB38C" opacity=".35"/>'
    pot += '<path d="M178 206 H198 L184 254 Q182 262 172 262 H168Z" fill="#8C3515" opacity=".35"/>'
    pot += f'<path d="M71 232 H189" stroke="{CREAM}" stroke-width="2.2" opacity=".9"/>'
    for x in range(84, 190, 18):
        pot += f'<path d="M{x} 247 C{x - 6} 241 {x - 5} 235 {x} 232 C{x + 5} 235 {x + 6} 241 {x} 247Z" fill="{CREAM}" opacity=".9"/>'
    pot += f'<rect x="52" y="190" width="156" height="24" rx="9" fill="url(#{rim_g})"/>'
    pot += '<rect x="56" y="192" width="148" height="5" rx="2.5" fill="#FFC4A3" opacity=".6"/>'
    pot += '<path d="M60 210 H200" stroke="#8C3515" stroke-opacity=".4" stroke-width="2"/>'
    return dict(defs=defs, back=back, head=head, pot=pot)


def paw_on_rim(px):
    s = f'<ellipse cx="{px}" cy="193" rx="21" ry="13" fill="{INK}"/>'
    s += f'<ellipse cx="{px - 4}" cy="189" rx="12" ry="5" fill="#35574A" opacity=".6"/>'
    s += f'<path d="M{px - 8} 196 V202 M{px} 198 V204 M{px + 8} 196 V202" stroke="{CREAM}" stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/>'
    return s


def arm(x0, y0, cx, cy, x1, y1, w=PAW_W, rim=None):
    """An arm: a thick rounded stroke from the shoulder (on the rim) to a paw at (x1, y1), with toe lines on the paw."""
    d = f"M{x0} {y0} Q{cx} {cy} {x1} {y1}"
    s = f'<path d="{d}" stroke="{INK}" stroke-width="{w}" stroke-linecap="round" fill="none"/>'
    if rim:
        s += f'<path d="{d}" stroke="{rim}" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" fill="none" transform="translate(-{w / 2 - 1} 0)"/>'
    s += f'<ellipse cx="{x1 - w * .15}" cy="{y1 - w * .1}" rx="{w * .38}" ry="{w * .22}" fill="#35574A" opacity=".55"/>'
    return s


def toe_lines(x, y, w=PAW_W, dx=7, down=False):
    s = -1 if down else 1
    return f'<path d="M{x - dx} {y - s * w * .1} V{y - s * w * .45} M{x} {y - s * w * .18} V{y - s * w * .55} M{x + dx} {y - s * w * .1} V{y - s * w * .45}" stroke="{CREAM}" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round"/>'


def sparkle(x, y, r, fill, op=1.0):
    k = r * 0.28
    return (f'<path d="M{x} {y - r} C{x + k} {y - k} {x + k} {y - k} {x + r} {y} C{x + k} {y + k} {x + k} {y + k} {x} {y + r} '
            f'C{x - k} {y + k} {x - k} {y + k} {x - r} {y} C{x - k} {y - k} {x - k} {y - k} {x} {y - r}Z" fill="{fill}" opacity="{op}"/>')


def wrap(pose_fn, dark):
    """Return a complete svg. Light: transparent with a ground shadow. Dark: on the sprout disc, like the mascot."""
    defs, body, (x, y, w, h) = pose_fn(dark)
    if dark:
        disc = uid()
        defs += rad(disc, "#DDF47F", "#9CC82E", .5, .42, .62)
        size = max(w, h) * 1.12
        cx, cy = x + w / 2, y + h / 2
        body = f'<circle cx="{cx}" cy="{cy}" r="{size / 2}" fill="url(#{disc})"/>' + body
        x, y, w, h = cx - size / 2, cy - size / 2, size, size
    return defs, body, (x, y, w, h)


def render(name, dark, label):
    fn = POSES[name]
    defs, body, (x, y, w, h) = wrap(fn, dark)
    return svg(f"{x:.0f} {y:.0f} {w:.0f} {h:.0f}", defs, body, label)


# ------------------------------------------------------------------ poses
def happy(dark):
    c = core(dark, eyes="joy", mouth="grin")
    b = '<ellipse cx="130" cy="264" rx="84" ry="9" fill="#0F3D2E" opacity=".18"/>' if not dark else ""
    b += c["back"] + c["head"] + c["pot"] + paw_on_rim(82)
    # right arm waves
    b += arm(184, 200, 226, 196, 232, 128)
    b += toe_lines(232, 126, down=False)
    st = FOREST if dark else SPROUT
    b += sparkle(246, 78, 11, st) + sparkle(24, 96, 9, st, .9) + sparkle(250, 30, 6, st, .8) + sparkle(8, 40, 7, st, .8)
    return c["defs"], b, (-4, 8, 270, 270)


def delivering(dark):
    c = core(dark, eyes="open", mouth="grin")
    S = 0.86
    deck = FOREST2 if dark else FOREST
    tyre = FOREST if dark else INK
    out = CREAM if dark else None
    rim = f' stroke="{out}" stroke-opacity=".55" stroke-width="2"' if out else ""
    b = ""
    if not dark:
        b += '<ellipse cx="200" cy="306" rx="170" ry="8" fill="#0F3D2E" opacity=".18"/>'
    ln = FOREST if dark else "#A1AAA6"
    for i, (xx, yy, ww) in enumerate(((0, 188, 54), (10, 214, 42), (0, 240, 34))):
        b += f'<path d="M{xx} {yy} h{ww}" stroke="{ln}" stroke-width="5" stroke-linecap="round" opacity="{.85 - i * .15}"/>'
    g = '<g transform="translate(34 0)">'
    # delivery box on the back rack
    bx, by = 6, 186
    g += f'<rect x="{bx}" y="{by}" width="70" height="66" rx="9" fill="{CREAM}" stroke="{INK}" stroke-width="3"/>'
    g += f'<path d="M{bx} {by + 18} H{bx + 70}" stroke="{INK}" stroke-width="3"/>'
    g += f'<circle cx="{bx + 35}" cy="{by + 42}" r="15" fill="{SPROUT}" stroke="{INK}" stroke-width="3"/>'
    g += (f'<path d="M{bx + 35} {by + 50} V{by + 38} M{bx + 35} {by + 40} C{bx + 27} {by + 40} {bx + 25} {by + 35} {bx + 24} {by + 32} C{bx + 31} {by + 31} {bx + 35} {by + 35} {bx + 35} {by + 40} '
          f'M{bx + 35} {by + 38} C{bx + 41} {by + 38} {bx + 44} {by + 33} {bx + 45} {by + 30} C{bx + 39} {by + 29} {bx + 35} {by + 33} {bx + 35} {by + 38}" stroke="{INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
    # scooter: wheels, deck, fork, handlebar
    for wx in (58, 252):
        g += f'<circle cx="{wx}" cy="278" r="27" fill="{tyre}"{rim}/><circle cx="{wx}" cy="278" r="12.5" fill="{CREAM}"/><circle cx="{wx}" cy="278" r="4" fill="{tyre}"/>'
    g += f'<path d="M252 278 L236 148" stroke="{deck}" stroke-width="9" stroke-linecap="round"/>'
    g += f'<rect x="40" y="248" width="236" height="14" rx="7" fill="{deck}"' + (f' stroke="{out}" stroke-opacity=".5" stroke-width="1.5"' if out else "") + "/>"
    g += f'<path d="M212 146 H252" stroke="{tyre}" stroke-width="9" stroke-linecap="round"/><path d="M246 146 H258" stroke="{SPROUT}" stroke-width="9" stroke-linecap="round"/>'
    # mascot on the deck
    tx, ty = 62, 248 - 262 * S
    g += f'<g transform="translate({tx} {ty}) scale({S})">' + c["back"] + c["head"] + c["pot"] + paw_on_rim(82) + "</g>"
    ax0, ay0 = tx + 184 * S, ty + 200 * S
    g += arm(ax0, ay0, 228, ay0 - 10, 238, 150, w=19)
    g += f'<ellipse cx="238" cy="148" rx="11" ry="9" fill="{INK}"/>'
    g += "</g>"
    return c["defs"], b + g, (-4, 14, 336, 304)


def empty_cart(dark):
    c = core(dark, eyes="open", mouth="small", brows="up")
    S = 0.95
    ty = 6
    b = ""
    if not dark:
        b += '<ellipse cx="206" cy="262" rx="196" ry="8" fill="#0F3D2E" opacity=".18"/>'
    # panda, shrugging with both arms out
    b += f'<g transform="translate(0 {ty}) scale({S})">' + c["back"] + c["head"] + c["pot"]
    b += arm(80, 202, 24, 204, 8, 136) + toe_lines(8, 134)
    b += arm(180, 202, 236, 204, 252, 136) + toe_lines(252, 134)
    b += "</g>"
    # empty cart, drawn at 1.25x
    wire = FOREST if dark else INK
    surf = CREAM if dark else "#FFFFFF"
    cart = f'<g transform="translate(236 70) scale(1.22)">'
    cart += f'<path d="M0 0 H22 L42 54" stroke="{wire}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
    cart += f'<path d="M32 44 H152 L136 112 H52 Z" fill="{surf}" stroke="{wire}" stroke-width="4.4" stroke-linejoin="round"/>'
    for i in range(1, 4):
        yy = 44 + i * 17
        cart += f'<path d="M{32 + i * 4} {yy} H{152 - i * 4}" stroke="{wire}" stroke-width="2.4" opacity=".5"/>'
    for i in range(1, 5):
        xx = 32 + i * 24
        cart += f'<path d="M{xx + 2} 46 L{xx - 2 + (i - 2) * 1.5:.0f} 110" stroke="{wire}" stroke-width="2.4" opacity=".5"/>'
    cart += f'<path d="M52 112 L58 130 H130 L136 112" stroke="{wire}" stroke-width="4.4" stroke-linejoin="round" fill="none"/>'
    for wx in (70, 118):
        cart += f'<circle cx="{wx}" cy="142" r="9" fill="{wire}"/><circle cx="{wx}" cy="142" r="3.4" fill="{CREAM}"/>'
    dc = FOREST if dark else "#68756F"
    cart += f'<path d="M80 86 c9 -9 20 -3 16 6 c-4 7 -13 2 -9 -4" stroke="{dc}" stroke-width="2.8" stroke-linecap="round" fill="none" opacity=".75"/>'
    cart += "</g>"
    b += cart
    return c["defs"], b, (-6, 20, 446, 250)


def error(dark):
    c = core(dark, eyes="open", mouth="flat", brows="raise", tilt=-7, with_sprout=False)
    b = '<ellipse cx="130" cy="264" rx="84" ry="9" fill="#0F3D2E" opacity=".18"/>' if not dark else ""
    b += c["back"] + c["head"] + c["pot"] + paw_on_rim(82)
    # a wilted sprout, bent over to one side
    d2, b2 = sprout(("#6DBE56", "#1F6B47"), ("#A8DA55", "#2F8A55"), FOREST, "#14503B", 100, 49, 1.0)
    c["defs"] += d2
    b += f'<g transform="translate({30 + 8} {27 - 2}) rotate(-34 100 49)">{b2}</g>'
    # right paw scratches the head
    b += arm(186, 200, 232, 188, 220, 112)
    b += toe_lines(220, 110)
    # question mark
    q = FOREST
    b += f'<path d="M206 42 C206 18 246 18 246 42 C246 58 226 60 226 76" stroke="{q}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
    b += f'<circle cx="226" cy="92" r="5.5" fill="{q}"/>'
    return c["defs"], b, (-4, 0, 272, 278)


def loading(dark):
    c = core(dark, eyes="down", mouth="small", with_sprout=False)
    b = '<ellipse cx="130" cy="264" rx="84" ry="9" fill="#0F3D2E" opacity=".18"/>' if not dark else ""
    css = ('<style>@keyframes np-grow{0%{transform:scale(.45)}55%{transform:scale(1.06)}75%{transform:scale(.98)}100%{transform:scale(1)}}'
           '@keyframes np-drop{0%{transform:translateY(-6px);opacity:0}25%{opacity:1}100%{transform:translateY(26px);opacity:0}}'
           '.np-sprout{transform-box:fill-box;transform-origin:50% 100%;animation:np-grow 2.4s cubic-bezier(.34,1.56,.64,1) infinite}'
           '.np-drop{animation:np-drop 1.2s linear infinite}.np-drop:nth-of-type(2){animation-delay:.4s}.np-drop:nth-of-type(3){animation-delay:.8s}'
           '@media (prefers-reduced-motion:reduce){.np-sprout,.np-drop{animation:none}.np-drop{opacity:.9}}</style>')
    b += css + c["back"] + c["head"] + c["pot"] + paw_on_rim(82)
    # a bigger two-leaf sprout growing from the head (animated)
    d2, b2 = sprout(("#6DBE56", "#1F6B47"), ("#A8DA55", "#2F8A55"), FOREST, "#14503B", 100, 49, 1.55)
    c["defs"] += d2
    b += f'<g transform="translate(30 20)"><g class="np-sprout">{b2}</g></g>'
    # right arm lifts a watering can that tips over the sprout
    b += arm(186, 202, 262, 196, 268, 100)
    can = (f'<g transform="rotate(-16 236 80)"><rect x="210" y="58" width="56" height="44" rx="8" fill="{CREAM}" stroke="{INK}" stroke-width="3"/>'
           f'<path d="M210 70 L176 48 L174 60 L210 88" fill="{CREAM}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
           f'<path d="M266 66 C288 66 288 98 264 96" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>'
           f'<rect x="218" y="66" width="40" height="8" rx="4" fill="{SPROUT}"/></g>')
    b += can
    for dx, dy in ((146, 74), (158, 70), (138, 86)):
        b += f'<g class="np-drop"><path d="M{dx} {dy} c-3 5 -3 9 0 11 c3 -2 3 -6 0 -11Z" fill="#7CC4E8" stroke="{INK}" stroke-width="1.2"/></g>'
    b += f'<ellipse cx="268" cy="98" rx="12" ry="10" fill="{INK}"/>'
    return c["defs"], b, (-4, -4, 300, 282)


def order_done(dark):
    c = core(dark, eyes="joy", mouth="grin")
    b = '<ellipse cx="130" cy="264" rx="84" ry="9" fill="#0F3D2E" opacity=".18"/>' if not dark else ""
    b += c["back"] + c["head"] + c["pot"] + paw_on_rim(82)
    # right arm holds a parcel up at the side, clear of the face
    b += arm(184, 200, 232, 194, 226, 150, w=22)
    bx, by = 178, 84
    pk = f'<g transform="rotate(-8 {bx + 40} {by + 32})">'
    pk += f'<rect x="{bx}" y="{by}" width="84" height="62" rx="8" fill="{CREAM}" stroke="{INK}" stroke-width="3.2"/>'
    pk += f'<path d="M{bx} {by + 16} H{bx + 84}" stroke="{INK}" stroke-width="3.2"/>'
    pk += f'<rect x="{bx + 34}" y="{by}" width="16" height="62" fill="{SPROUT}" stroke="{INK}" stroke-width="2.8"/>'
    pk += (f'<path d="M{bx + 42} {by - 1} C{bx + 26} {by - 22} {bx + 12} {by - 10} {bx + 20} {by - 1} C{bx + 27} {by + 4} {bx + 39} {by + 2} {bx + 42} {by - 1} '
           f'M{bx + 42} {by - 1} C{bx + 58} {by - 22} {bx + 72} {by - 10} {bx + 64} {by - 1} C{bx + 57} {by + 4} {bx + 45} {by + 2} {bx + 42} {by - 1}" fill="{SPROUT}" stroke="{INK}" stroke-width="2.8" stroke-linejoin="round"/>')
    pk += "</g>"
    b += pk
    b += f'<ellipse cx="226" cy="150" rx="15" ry="12" fill="{INK}"/>'
    # delivered badge, top left
    b += f'<circle cx="26" cy="66" r="21" fill="{SPROUT}" stroke="{INK}" stroke-width="3.2"/><path d="M16 67 L23 74 L37 58" stroke="{INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
    st = FOREST if dark else SPROUT
    b += sparkle(262, 44, 9, st) + sparkle(10, 130, 7, st, .9) + sparkle(246, 20, 5, st, .8)
    return c["defs"], b, (-8, 4, 296, 272)


POSES = dict(happy=happy, delivering=delivering, empty_cart=empty_cart, error=error, loading=loading, order_done=order_done)

LABELS = dict(
    happy=("Happy", "Nursery Panda mascot, happy, waving"),
    delivering=("Delivering", "Nursery Panda mascot riding a delivery scooter"),
    empty_cart=("Empty cart", "Nursery Panda mascot shrugging beside an empty cart"),
    error=("Error", "Nursery Panda mascot, puzzled, scratching its head"),
    loading=("Loading", "Nursery Panda mascot watering a growing sprout"),
    order_done=("Order done", "Nursery Panda mascot holding a delivered parcel"),
)

if __name__ == "__main__":
    cells = ""
    for dk, bg in ((False, "#FFF8EC"), (True, "#0A1812")):
        for k in POSES:
            cells += f'<div style="width:330px;background:{bg};padding:12px;border:1px solid #888">{render(k, dk, LABELS[k][1])}<div style="font:14px sans-serif;color:{"#fff" if dk else "#000"}">{k}</div></div>'
    open("/tmp/poses.html", "w").write(f'<body style="margin:0;display:flex;flex-wrap:wrap;gap:10px;padding:10px;background:#ccc">{cells}</body>')
    print("ok")
