"""Generates the five Nursery Panda logo mark options as standalone SVG strings."""
FOREST="#0F3D2E"; SPROUT="#B8E04A"; TERRA="#E2683C"; CREAM="#FFF8EC"; INK="#10231B"
LEAFMID="#2F7A52"; POTDARK="#C4552B"; WHITE="#FFFFFF"

def face(head=WHITE, ink=INK, edge=None, ew=7, sprout=True, leafa=FOREST, leafb=LEAFMID, stem=FOREST, ears=True, eye=WHITE):
    st = f' stroke="{edge}" stroke-width="{ew}" paint-order="stroke" stroke-linejoin="round"' if edge else ""
    g = ""
    if ears:
        g += f'<circle cx="48" cy="62" r="24" fill="{ink}"{st}/><circle cx="152" cy="62" r="24" fill="{ink}"{st}/>'
    g += f'<ellipse cx="100" cy="112" rx="70" ry="62" fill="{head}"{st}/>'
    g += f'<ellipse cx="72" cy="106" rx="15.5" ry="21" transform="rotate(24 72 106)" fill="{ink}"/>'
    g += f'<ellipse cx="128" cy="106" rx="15.5" ry="21" transform="rotate(-24 128 106)" fill="{ink}"/>'
    g += f'<circle cx="74.5" cy="104" r="5.4" fill="{eye}"/><circle cx="125.5" cy="104" r="5.4" fill="{eye}"/>'
    g += f'<circle cx="75.8" cy="104.8" r="2.7" fill="{ink}"/><circle cx="124.2" cy="104.8" r="2.7" fill="{ink}"/>'
    g += f'<path d="M90 121 Q100 114 110 121 Q108.5 130 100 132 Q91.5 130 90 121Z" fill="{ink}"/>'
    g += f'<path d="M100 132 V138 M100 138 Q93.5 145.5 86.5 139.5 M100 138 Q106.5 145.5 113.5 139.5" fill="none" stroke="{ink}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
    if sprout:
        g += f'<path d="M100 52 V36" stroke="{stem}" stroke-width="4.5" stroke-linecap="round" fill="none"/>'
        g += f'<path d="M100 42 C84 44 71 35 69 20 C86 17 99 27 100 42Z" fill="{leafa}"/>'
        g += f'<path d="M100 38 C115 39 128 30 131 15 C114 13 101 23 100 38Z" fill="{leafb}"/>'
    return g

def svg(vb, inner, w=None):
    return (vb, inner)

def wrap(vb_inner, label="Nursery Panda mark"):
    vb, inner = vb_inner
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{label}" focusable="false">{inner}</svg>'

# A. Seal: sprout disc inside a forest ring
def mark_a(dark=False):
    inner = f'<circle cx="110" cy="110" r="106" fill="{FOREST}"/><circle cx="110" cy="110" r="93" fill="{SPROUT}"/>'
    inner += f'<g transform="translate(110 120) scale(0.78) translate(-100 -112)">{face(leafa=FOREST, leafb=LEAFMID, stem=FOREST)}</g>'
    return svg("0 0 220 220", inner)

# B. Pot panda: head rises out of a terracotta pot
def mark_b(dark=False):
    edge = CREAM if dark else None
    leafa, leafb, stem = (SPROUT, "#8FBF3A", SPROUT) if dark else (FOREST, LEAFMID, FOREST)
    inner = f'<g transform="translate(0 -22)">{face(edge=edge, ew=8, leafa=leafa, leafb=leafb, stem=stem)}</g>'
    pot = f'<path d="M52 154 H148 L138 198 Q137 202 132 202 H68 Q63 202 62 198Z" fill="{TERRA}"/>'
    pot += f'<rect x="42" y="140" width="116" height="20" rx="7" fill="{POTDARK}"/>'
    pot += f'<path d="M72 178 l9 -9 l9 9 l9 -9 l9 9 l9 -9 l9 9" fill="none" stroke="{CREAM}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'
    pst = f' stroke="{CREAM}" stroke-width="7" paint-order="stroke"' if dark else ""
    paws = f'<ellipse cx="64" cy="142" rx="15" ry="10" fill="{INK}"{pst}/><ellipse cx="136" cy="142" rx="15" ry="10" fill="{INK}"{pst}/>'
    return svg("0 -14 200 224", inner + pot + paws)

# C. Leaf: the panda sits inside a leaf
def mark_c(dark=False):
    leaf = f'<path d="M26 182 C12 88 72 28 186 20 C196 128 128 190 26 182Z" fill="{SPROUT}"' + ('' if dark else f' stroke="{FOREST}" stroke-width="7" stroke-linejoin="round"') + '/>'
    vein = f'<path d="M26 182 L8 202" stroke="{SPROUT if dark else FOREST}" stroke-width="8" stroke-linecap="round" fill="none"/>'
    f = f'<g transform="translate(107 112) scale(0.6) translate(-100 -112)">{face(sprout=False)}</g>'
    return svg("0 0 200 210", vein + leaf + f)

# D. Monoline: one colour, outline panda
def mark_d(dark=False):
    c = CREAM if dark else FOREST
    acc = SPROUT if dark else LEAFMID
    inner = f'<circle cx="52" cy="62" r="21" fill="{c}"/><circle cx="148" cy="62" r="21" fill="{c}"/>'
    inner += f'<ellipse cx="100" cy="112" rx="68" ry="60" fill="none" stroke="{c}" stroke-width="8"/>'
    inner += f'<ellipse cx="72" cy="106" rx="14" ry="19" transform="rotate(24 72 106)" fill="{c}"/><ellipse cx="128" cy="106" rx="14" ry="19" transform="rotate(-24 128 106)" fill="{c}"/>'
    bg = FOREST if dark else CREAM
    inner += f'<circle cx="74.5" cy="104" r="4.6" fill="{bg}"/><circle cx="125.5" cy="104" r="4.6" fill="{bg}"/>'
    inner += f'<path d="M90 121 Q100 114 110 121 Q108.5 130 100 132 Q91.5 130 90 121Z" fill="{c}"/>'
    inner += f'<path d="M100 132 V138 M100 138 Q93.5 145.5 86.5 139.5 M100 138 Q106.5 145.5 113.5 139.5" fill="none" stroke="{c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    inner += f'<path d="M100 52 V36" stroke="{acc}" stroke-width="5" stroke-linecap="round" fill="none"/>'
    inner += f'<path d="M100 42 C84 44 71 35 69 20 C86 17 99 27 100 42Z" fill="{acc}"/><path d="M100 38 C115 39 128 30 131 15 C114 13 101 23 100 38Z" fill="{acc}"/>'
    return svg("0 0 200 190", inner)

# E. Mask: face fills an app tile, no ears
def mark_e(dark=False):
    inner = f'<rect x="4" y="4" width="212" height="212" rx="52" fill="{FOREST}"/>'
    inner += f'<g transform="translate(110 132) scale(1.12) translate(-100 -112)">' + face(ears=False, leafa=SPROUT, leafb="#8FBF3A", stem=SPROUT) + '</g>'
    return svg("0 0 220 220", inner)

MARKS = {"a": ("Seal", mark_a), "b": ("Pot panda", mark_b), "c": ("Leaf", mark_c), "d": ("Monoline", mark_d), "e": ("Mask", mark_e)}

if __name__ == "__main__":
    import os
    os.makedirs("site/logos", exist_ok=True)
    for k,(name,fn) in MARKS.items():
        for mode in ("light","dark"):
            open(f"site/logos/{k}-{name.lower().replace(' ','-')}-mark-{mode}.svg","w").write(wrap(fn(mode=="dark")))
    print("ok")
