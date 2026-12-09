"""Logo lockups: emblem + calligraphy wordmark + 'by HortiClub'. All outlines, no live fonts."""
import gen_wordmark as w
import gen_marks2 as m
from mono import seal_mono

FOREST, CREAM, SPROUT, LEAF = m.FOREST, m.CREAM, m.SPROUT, m.LEAF1

WORDMARKS = {
    "brush":    dict(file="mr-dafoe-latin-400-normal.woff2",      name="Brush script",    by=36, tip=True,  tipdx=2,  tipdy=-4, rot=-38),
    "formal":   dict(file="great-vibes-latin-400-normal.woff2",   name="Formal script",   by=42, tip=True,  tipdx=16, tipdy=-10, rot=-42),
    "heritage": dict(file="berkshire-swash-latin-400-normal.woff2", name="Heritage swash", by=38, tip=True,  tipdx=-4, tipdy=-44, rot=-22),
}

def wordmark_block(key, dark, mono=None):
    """Returns (defs, body, width, top, bottom): coordinates with x from 0, text baseline at y=0, by-line below."""
    cfg = WORDMARKS[key]
    S = 100
    d, wd, top, bot, x0 = w.outline(cfg["file"], "Nursery Panda", S)
    tip = w.LAST_TIP
    d2, wd2, t2, b2, x2 = w.outline(cfg["file"], "by HortiClub", cfg["by"])
    ink = CREAM if dark else FOREST
    acc = SPROUT if dark else LEAF
    if mono:
        ink = acc = mono
    body = f'<path transform="translate({-x0:.1f} 0)" d="{d}" fill="{ink}"/>'
    defs = ""
    width = wd
    if cfg["tip"]:
        tx, ty = tip[0] - x0 + cfg["tipdx"], tip[1] + cfg["tipdy"]
        leaf = ("#B8E04A", "#7FBF3A") if dark else ("#5FB04F", "#1F6B47")
        leaf2 = ("#D6F27F", "#9ED34F") if dark else ("#9ED34F", "#2F8A55")
        if mono:
            leaf = leaf2 = (mono, mono)
        dd, sb = m.sprout(leaf, leaf2, "none" if mono else ("#0F3D2E" if not dark else "#0A1812"), acc, 0, 0, 0.62)
        defs += dd
        body += f'<g transform="translate({tx:.1f} {ty:.1f}) rotate({cfg["rot"]})">{sb}</g>'
        width = max(width, tx + 40)
    # by line, centred under the script with fine rules either side
    by_y = bot + 24
    bx = (wd - wd2) / 2 - x2
    body += f'<path transform="translate({bx:.1f} {by_y:.1f})" d="{d2}" fill="{ink}" opacity=".92"/>'
    gap = 16
    ry = by_y - cfg["by"] * 0.28
    left_end = (wd - wd2) / 2 - gap
    right_start = (wd + wd2) / 2 + gap
    body += f'<path d="M{wd * 0.06:.1f} {ry:.1f} H{left_end:.1f} M{right_start:.1f} {ry:.1f} H{wd * 0.94:.1f}" stroke="{acc}" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>'
    return defs, body, width, top, by_y + b2

def lockup_h(key, dark, mark="seal", mono=None):
    """Horizontal: emblem left, wordmark right. Returns standalone svg string."""
    wd_defs, wb, ww, wtop, wbot = wordmark_block(key, dark, mono)
    mk = seal_mono(mono) if mono else m.seal(dark)
    # embed the seal as a nested svg
    H = 150
    mid = (wtop + wbot) / 2
    ox = H + 26
    vbw = ox + ww + 6
    vbh = max(H, wbot - wtop) + 8
    y0 = mid - vbh / 2
    inner = mk.replace('<svg ', f'<svg x="0" y="{mid - H / 2:.1f}" width="{H}" height="{H}" ', 1)
    body = inner + f'<g transform="translate({ox} 0)">{wb}</g>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {y0:.1f} {vbw:.1f} {vbh:.1f}" role="img" aria-label="Nursery Panda by HortiClub" focusable="false">'
            f'<defs>{wd_defs}</defs>{body}</svg>')

def lockup_v(key, dark, mono=None):
    """Stacked: emblem above, wordmark below."""
    wd_defs, wb, ww, wtop, wbot = wordmark_block(key, dark, mono)
    mk = seal_mono(mono) if mono else m.seal(dark)
    H = 190
    vbw = max(ww, H) + 20
    inner = mk.replace('<svg ', f'<svg x="{(vbw - H) / 2:.1f}" y="0" width="{H}" height="{H}" ', 1)
    wy = H + 18 - wtop
    body = inner + f'<g transform="translate({(vbw - ww) / 2:.1f} {wy:.1f})">{wb}</g>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vbw:.1f} {wy + wbot + 6:.1f}" role="img" aria-label="Nursery Panda by HortiClub" focusable="false">'
            f'<defs>{wd_defs}</defs>{body}</svg>')

if __name__ == "__main__":
    cells = ""
    for k in WORDMARKS:
        for dark in (False, True):
            cells += f'<div style="background:{"#0A1812" if dark else "#FFF8EC"};padding:28px;width:760px">{lockup_h(k, dark)}</div>'
    cells += f'<div style="background:#FFF8EC;padding:28px;width:420px">{lockup_v("brush", False)}</div>'
    open("/tmp/lk.html", "w").write(f'<body style="margin:12px;background:#ccc;display:flex;flex-wrap:wrap;gap:12px">{cells}</body>')
    print("ok")
