"""One-colour versions of the seal. The same drawing as the full-colour emblem with every gradient removed:
ring and head outline in one colour, ears and eye patches filled, eyes cut out. Works on any plain background."""
import gen_marks2 as m

HEAD = ("M100 47 C136 47 166 62 176 92 C180 104 179 120 174 130 "
        "C169 151 148 167 122 171 C112 175 88 175 78 171 C52 167 31 151 26 130 "
        "C21 120 20 104 24 92 C34 62 64 47 100 47Z")

def face_mono(color, uid):
    """Panda head in one colour, in the 0..200 box used by gen_marks2.face(). Returns (defs, body)."""
    hm, pm = f"hm{uid}", f"pm{uid}"
    defs = (f'<mask id="{hm}" maskUnits="userSpaceOnUse" x="-20" y="0" width="240" height="220"><rect x="-20" y="0" width="240" height="220" fill="#fff"/><path d="{HEAD}" fill="#000"/></mask>'
            f'<mask id="{pm}" maskUnits="userSpaceOnUse" x="-20" y="0" width="240" height="220"><rect x="-20" y="0" width="240" height="220" fill="#fff"/>'
            f'<circle cx="75" cy="108" r="8.4" fill="#000"/><circle cx="125" cy="108" r="8.4" fill="#000"/></mask>')
    g = f'<g mask="url(#{hm})"><circle cx="48" cy="60" r="25" fill="{color}"/><circle cx="152" cy="60" r="25" fill="{color}"/></g>'
    g += f'<path d="{HEAD}" fill="none" stroke="{color}" stroke-width="5" stroke-linejoin="round"/>'
    g += f'<g mask="url(#{pm})">'
    for cx, rot in ((70, 24), (130, -24)):
        g += (f'<g transform="rotate({rot} {cx} 108)"><path d="M{cx - 17} 100 C{cx - 15} 82 {cx + 15} 82 {cx + 17} 100 '
              f'C{cx + 19} 120 {cx + 10} 134 {cx} 134 C{cx - 10} 134 {cx - 19} 120 {cx - 17} 100Z" fill="{color}"/></g>')
    g += '</g>'
    for ex in (75, 125):
        g += f'<circle cx="{ex}" cy="108.6" r="4" fill="{color}"/>'
    g += f'<path d="M87 124 C87 117 113 117 113 124 C113 131 106 136 100 137 C94 136 87 131 87 124Z" fill="{color}"/>'
    g += f'<path d="M100 137 V142 M100 142 C96 148 87 149 83 143 M100 142 C104 148 113 149 117 143" fill="none" stroke="{color}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'
    # sprout: two solid leaves and a stem
    g += (f'<path d="M100 51 C99 44 100 38 100 33" stroke="{color}" stroke-width="4.2" stroke-linecap="round" fill="none"/>'
          f'<path d="M100 40 C83 45 66 37 60 17 C83 11 99 22 100 40Z" fill="{color}"/><path d="M100 36 C117 40 132 31 137 13 C115 9 101 19 100 36Z" fill="{color}"/>')
    return defs, g

_n = [0]
def seal_mono(color, simple=True):
    """Round emblem in one colour, as a standalone svg string (viewBox 0 0 240 240)."""
    _n[0] += 1
    d, fb = face_mono(color, _n[0])
    b = f'<circle cx="120" cy="120" r="114" fill="none" stroke="{color}" stroke-width="7"/>'
    b += f'<circle cx="120" cy="120" r="102" fill="none" stroke="{color}" stroke-width="2.6"/>'
    b += f'<g transform="translate(120 130) scale(.86) translate(-100 -112)">{fb}</g>'
    return m.svg("0 0 240 240", d, b, "Nursery Panda seal, one colour")

if __name__ == "__main__":
    open("/tmp/mono.html", "w").write(
        '<body style="margin:0;display:flex;gap:20px;padding:20px;background:#ccc;flex-wrap:wrap">'
        f'<div style="width:300px;background:#FFF8EC;padding:20px">{seal_mono("#0F3D2E")}</div>'
        f'<div style="width:300px;background:#0F3D2E;padding:20px">{seal_mono("#FFF8EC")}</div>'
        f'<div style="width:300px;background:#fff;padding:20px">{seal_mono("#10231B")}</div>'
        f'<div style="width:60px;background:#FFF8EC;padding:4px">{seal_mono("#0F3D2E")}</div></body>')
    print("ok")
