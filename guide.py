"""The living style guide page (step 2.13): site/guide.html.

Everything on it is read from the same files the apps use, so it cannot drift:
colours, type, spacing, radius, shadow, motion and sizes from site/tokens/tokens.json; the approved icon list
from packages/tokens/src/icons.json; component names, descriptions, props, variants and code examples from the
component source and the two demo pages. Run through build.py.
"""
import html
import json
import os
import re

import d2
import gen_marks2 as m2

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, "site")
WEB_SRC = os.path.join(HERE, "packages", "web", "src")
NATIVE_SRC = os.path.join(HERE, "packages", "native", "src")
PKG = "@horticlub-plant-panda-initiative"


def esc(s):
    return html.escape(str(s), quote=True)


# ---------------------------------------------------------------- tokens
def load_tokens():
    path = os.path.join(SITE, "tokens", "tokens.json")
    if not os.path.exists(path):
        raise SystemExit("site/tokens/tokens.json is missing. Run `pnpm build` first.")
    return {t["path"]: t for t in json.load(open(path))["tokens"]}


TK = load_tokens()


def role(name, mode):
    t = TK["color.role." + name]
    return t["dark"] if mode == "dark" and "dark" in t else t["light"]


# ---------------------------------------------------------------- contrast
def lum(h):
    h = h.lstrip("#")
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def cr(a, b):
    la, lb = lum(a), lum(b)
    if la < lb:
        la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)


def is_hex(v):
    return isinstance(v, str) and re.fullmatch(r"#[0-9A-Fa-f]{6}", v) is not None


# (text role, background role, what it is, minimum ratio). 4.5 for text, 3 for borders, rings and large type.
PAIRS = [
    ("fg", "bg", "Body text on the page", 4.5),
    ("fg", "surface", "Body text on a card", 4.5),
    ("fg-muted", "bg", "Secondary text on the page", 4.5),
    ("fg-muted", "surface", "Secondary text on a card", 4.5),
    ("action", "bg", "Links and selected text on the page", 4.5),
    ("on-action", "action", "Label on a primary button", 4.5),
    ("on-accent", "accent", "Label on the lime accent", 4.5),
    ("on-warm", "warm", "Label on the warm colour (large type and ink-label buttons)", 4.5),
    ("warm-strong", "bg", "Small warm text on the page", 4.5),
    ("on-warm-strong", "warm-strong", "Label on a warm-strong button", 4.5),
    ("success", "success-tint", "Success text on its tint", 4.5),
    ("warning", "warning-tint", "Warning text on its tint", 4.5),
    ("danger", "danger-tint", "Danger text on its tint", 4.5),
    ("info", "info-tint", "Info text on its tint", 4.5),
    ("on-danger", "danger", "Label on a solid danger button", 4.5),
    ("border", "bg", "Sticker border on the page", 3.0),
    ("focus", "bg", "Focus ring on the page", 3.0),
]


def contrast_rows():
    out = []
    for fg, bg, what, need in PAIRS:
        cells = []
        for mode in ("light", "dark"):
            a, b = role(fg, mode), role(bg, mode)
            if not (is_hex(a) and is_hex(b)):
                cells.append(("n/a", None, a, b))
                continue
            r = cr(a, b)
            cells.append((f"{r:.2f}", r >= need, a, b))
        out.append((what, fg, bg, need, cells))
    return out


# ---------------------------------------------------------------- small pieces
def copy_button(value, label):
    return f'<button type="button" class="g-copy" data-copy="{esc(value)}" aria-label="Copy {esc(label)}">Copy</button>'


def section(id_, title, lede, body):
    return (f'<section class="g-sec" id="{id_}"><div class="wrap"><h2>{esc(title)}</h2>'
            f'<p class="g-lede">{lede}</p>{body}</div></section>')


def pill(ok):
    if ok is None:
        return '<span class="g-pill g-pill--na">n/a</span>'
    return f'<span class="g-pill {"g-pill--ok" if ok else "g-pill--no"}">{"Pass" if ok else "Fail"}</span>'


# ---------------------------------------------------------------- 1 brand
def brand_section():
    words_use = ["cart", "nursery", "vendor", "rider", "Place order", "Sign in", "PKR 1,200", "2:10 pm"]
    words_not = ["seamless", "effortless", "curated", "journey", "unlock", "elevate", "discover", "oops", "sorry"]
    poses = ["happy", "empty-cart", "error", "loading", "order-done", "delivering"]
    seal = m2.seal(False, simple=True)
    marks = (f'<div class="g-brand"><div class="g-brand__seal" aria-hidden="true">{seal}</div>'
             f'<div><h3>Seal, wordmark and mascot</h3><p>The seal is a panda in a sprouting pot. It always sits on cream in the full-colour icons. '
             f'Logo files, app icons and one-colour versions are on the <a href="files.html">Files</a> page, the lockups on the <a href="logos.html">Logo</a> page, '
             f'and all six mascot poses on the <a href="mascot.html">Mascot</a> page.</p></div></div>')
    voice = (f'<div class="g-two"><div class="g-card"><h3>Voice: calm expert</h3>'
             f'<p>Short, plain sentences. Say what happened and what to do next. No exclamation marks.</p>'
             f'<h4>Words we use</h4><p class="g-chips">{"".join(f"<span>{esc(w)}</span>" for w in words_use)}</p></div>'
             f'<div class="g-card"><h3>Words we never use</h3><p class="g-chips g-chips--no">{"".join(f"<span>{esc(w)}</span>" for w in words_not)}</p>'
             f'<p class="g-small">Prices read “PKR 1,200”. Times use the 12-hour clock.</p></div></div>')
    tiles = []
    for p in poses:
        tiles.append(f'<figure class="g-pose"><div class="g-pose__pair">'
                     f'<img src="mascot/{p}-light.svg" alt="" loading="lazy" class="g-pose__img g-pose__img--light">'
                     f'<img src="mascot/{p}-dark.svg" alt="" loading="lazy" class="g-pose__img g-pose__img--dark"></div>'
                     f'<figcaption>{esc(p.replace("-", " "))}</figcaption></figure>')
    illus = (f'<h3 class="g-h3">Illustration: six mascot poses</h3>'
             f'<p class="g-small">Empty screens use the mascot. Errors use a plain icon, never the mascot, so the panda never looks like it caused the problem. '
             f'Plant photos are 1:1 and nursery covers 16:9.</p><div class="g-poses">{"".join(tiles)}</div>')
    return section("brand", "Brand", "Who we are on the screen: the mark, the words and the panda.", marks + voice + illus)


# ---------------------------------------------------------------- 2 colour
def colour_section():
    prims = {}
    for path, t in TK.items():
        if path.startswith("color.primitive."):
            name = path[len("color.primitive."):]
            fam = name.split(".")[0] if "." in name else name
            prims.setdefault(fam, []).append((name, t["light"], t.get("description", "")))
    order = ["forest", "sprout", "terracotta", "neutral", "cream", "night", "ink", "white", "terracotta-deep"]
    scale_html = []
    for fam in order:
        items = prims.get(fam)
        if not items:
            continue
        chips = []
        for name, hexv, desc in items:
            ink = "#10231B" if cr(hexv, "#10231B") >= cr(hexv, "#FFFFFF") else "#FFFFFF"
            css = TK["color.primitive." + name]["css"]
            chips.append(f'<div class="g-step" style="background:{hexv};color:{ink}"><b>{esc(name.split(".")[-1] if "." in name else name)}</b>'
                         f'<span>{hexv}</span>{copy_button(hexv, name + " " + hexv)}</div>')
        title = fam.replace("-", " ")
        note = ""
        if fam == "terracotta":
            note = " Terracotta is never used in dark mode."
        if fam == "terracotta-deep":
            note = " " + prims[fam][0][2]
        scale_html.append(f'<div class="g-scale"><h4>{esc(title)}</h4>{f"<p class=\"g-small\">{esc(note.strip())}</p>" if note else ""}<div class="g-steps">{"".join(chips)}</div></div>')
    prim = ('<h3 class="g-h3">Palette</h3><p class="g-small">Raw colours. Apps never use these directly: they use the roles below, which swap between light and dark.</p>'
            + "".join(scale_html))

    cards = []
    for path, t in TK.items():
        if not path.startswith("color.role."):
            continue
        name = path[len("color.role."):]
        lt, dk = t["light"], t.get("dark", t["light"])
        css = t["css"]
        def sw(v, mode):
            ink = "#10231B"
            if is_hex(v):
                ink = "#10231B" if cr(v, "#10231B") >= cr(v, "#FFFFFF") else "#FFFFFF"
            else:
                ink = "#10231B" if mode == "light" else "#FFF8EC"
            base = "#FFF8EC" if mode == "light" else "#0A1812"
            return (f'<div class="g-rsw" style="background:linear-gradient({esc(v)},{esc(v)}),{base};background-color:{base};color:{ink}">'
                    f'<span>{mode}</span><b>{esc(v)}</b>{copy_button(v, name + " " + mode)}</div>')
        cards.append(f'<div class="g-role"><div class="g-role__sw">{sw(lt, "light")}{sw(dk, "dark")}</div>'
                     f'<div class="g-role__meta"><b>{esc(name)}</b> {copy_button("var(" + css + ")", css)}<code>{esc(css)}</code>'
                     f'<p>{esc(t.get("description", ""))}</p></div></div>')
    roles = ('<h3 class="g-h3" id="colour-roles">Roles</h3><p class="g-small">What apps use. The same role name gives the light value in light mode and the dark value in dark mode. '
             'Native apps read them from the theme object.</p><div class="g-roles">' + "".join(cards) + '</div>')

    rows = []
    for what, fg, bg, need, cells in contrast_rows():
        tds = []
        for ratio, ok, a, b in cells:
            sample = (f'<span class="g-aa" style="color:{a};background:{b}">Aa</span>' if ok is not None else "")
            tds.append(f'<td>{sample}</td><td class="g-num">{ratio}</td><td>{pill(ok)}</td>')
        rows.append(f'<tr><th scope="row">{esc(what)}<small>{esc(fg)} on {esc(bg)}, needs {need:g}:1</small></th>{"".join(tds)}</tr>')
    table = ('<h3 class="g-h3" id="contrast">Contrast</h3><p class="g-small">Calculated from the real role values, not from a screenshot. Text needs 4.5:1. Borders and focus rings need 3:1. '
             'The subtle text role (fg-subtle) is only for disabled text and decoration, so it is left out.</p>'
             '<div class="g-scroll"><table class="g-table g-table--contrast"><thead><tr><th scope="col">Pair</th><th scope="col" colspan="3">Light</th><th scope="col" colspan="3">Dark</th></tr></thead>'
             f'<tbody>{"".join(rows)}</tbody></table></div>')
    rule = ('<div class="g-card g-card--rule"><h4>One trap to know</h4><p>The accent-on-dark figure of 8.35:1 holds on the near-black page only. '
            'Terracotta is dropped in dark mode, where the warm roles become sprout. Small warm text on cream uses warm-strong (4.80:1), never the brand terracotta.</p></div>')
    return section("colour", "Colour", "Fresh Grove: forest green, sprout lime, terracotta, on warm cream, with a night-green dark mode. Copy any value with one tap.", prim + roles + table + rule)


# ---------------------------------------------------------------- 3 type
def type_section():
    rows = []
    for key in ("display", "h1", "h2", "h3", "body", "small", "caption", "label", "label-sm", "rider-body", "rider-label"):
        t = TK["text." + key]
        v = t["light"]
        css = f"--np-text-{key}"
        style = (f"font-family:var({css}-family);font-size:var({css}-size);font-weight:var({css}-weight);"
                 f"line-height:var({css}-lh);letter-spacing:var({css}-tracking)")
        sample = "Money plant, 6 in" if key not in ("caption", "label-sm") else "Delivered 2:10 pm"
        fam = "Bricolage Grotesque" if v["fontFamily"][0].startswith("Bricolage") else "Inter"
        native = {"display": "display", "h1": "h1", "h2": "h2", "h3": "h3", "body": "body", "small": "small", "caption": "caption",
                  "label": "label", "label-sm": "labelSm", "rider-body": "riderBody", "rider-label": "riderLabel"}[key]
        rows.append(f'<div class="g-type"><div class="g-type__sample" style="{style}">{esc(sample)}</div>'
                    f'<div class="g-type__meta"><b>{esc(key)}</b><span>{fam} {v["fontWeight"]}, {v["fontSize"]} / {v["lineHeight"]}</span>'
                    f'<span>{esc(t.get("description", ""))}</span>'
                    f'<span class="g-small">Web <code>{css}-*</code>, phone <code>variant="{native}"</code> {copy_button(css, css)}</span></div></div>')
    fonts = ('<div class="g-two"><div class="g-card"><h3>Bricolage Grotesque</h3><p>Headings, prices and display type. Weights 700 and 800.</p></div>'
             '<div class="g-card"><h3>Inter</h3><p>Body, labels and table numbers. Weights 400 and 600. Body text is never smaller than 16 px.</p></div></div>')
    return section("type", "Type", "Eleven steps, two families. Pick a step by its job, never by its size.", fonts + '<div class="g-types">' + "".join(rows) + "</div>")


# ---------------------------------------------------------------- 4 spacing, radius, shadow, size
def px(v):
    return float(str(v).replace("px", ""))


def shape_section():
    sp = []
    for path, t in sorted(((p, t) for p, t in TK.items() if p.startswith("space.")), key=lambda kv: px(kv[1]["light"])):
        n = path.split(".", 1)[1]
        sp.append(f'<div class="g-sp"><code>{esc(t["css"])}</code><span class="g-sp__bar" style="width:{px(t["light"])}px"></span><b>{esc(t["light"])}</b></div>')
    spacing = '<h3 class="g-h3">Spacing</h3><p class="g-small">A scale of fixed steps. Gaps, padding and margins use these and nothing else.</p><div class="g-spaces">' + "".join(sp) + "</div>"

    rd = []
    for k in ("chip", "control", "card", "sheet", "round"):
        t = TK["radius." + k]
        rd.append(f'<div class="g-rd"><div class="g-rd__box" style="border-radius:var({t["css"]})"></div><b>{k}</b><span>{esc(t["light"])}</span><code>{esc(t["css"])}</code></div>')
    radius = '<h3 class="g-h3">Radius</h3><div class="g-rds">' + "".join(rd) + "</div>"

    sh = []
    for k in ("sticker-sm", "sticker", "sticker-lg"):
        t = TK["shadow." + k]
        sh.append(f'<div class="g-sh"><div class="g-sh__box" style="box-shadow:var({t["css"]})"></div><b>{k}</b><span>{esc(t.get("description", ""))}</span><code>{esc(t["css"])}</code></div>')
    border = []
    for k in ("sticker", "divider", "ring", "hairline"):
        t = TK["border." + k]
        border.append(f'<tr><th scope="row"><code>{esc(t["css"])}</code></th><td>{esc(t["light"])}</td><td>{esc(t.get("description", ""))}</td></tr>')
    shadow = ('<h3 class="g-h3">Shadow and border</h3><p class="g-small">The sticker look: a 2 px ink border and a hard offset shadow with no blur. Never a soft blurred shadow.</p>'
              '<div class="g-shs">' + "".join(sh) + '</div>'
              '<div class="g-scroll"><table class="g-table"><thead><tr><th scope="col">Border</th><th scope="col">Width</th><th scope="col">Use</th></tr></thead><tbody>' + "".join(border) + "</tbody></table></div>")

    sz = []
    for path, t in TK.items():
        if path.startswith("size."):
            sz.append(f'<tr><th scope="row"><code>{esc(t["css"])}</code></th><td>{esc(t["light"])}</td><td>{esc(t.get("description", ""))}</td></tr>')
    sizes = ('<h3 class="g-h3">Sizes</h3><p class="g-small">Every touch target is at least 44 px tall (56 px in the rider app).</p>'
             '<div class="g-scroll"><table class="g-table"><thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Use</th></tr></thead><tbody>' + "".join(sz) + "</tbody></table></div>")

    bp = []
    for path in ("breakpoint.sm", "breakpoint.md", "breakpoint.lg", "breakpoint.xl", "layout.page-max", "layout.dialog-max", "layout.drawer", "layout.menu-min", "layout.toast-max"):
        t = TK[path]
        bp.append(f'<tr><th scope="row"><code>{esc(t["css"])}</code></th><td>{esc(t["light"])}</td><td>{esc(t.get("description", ""))}</td></tr>')
    layout = ('<h3 class="g-h3" id="breakpoints">Breakpoints and layout</h3><div class="g-scroll"><table class="g-table"><thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Use</th></tr></thead><tbody>'
              + "".join(bp) + "</tbody></table></div>")
    return section("shape", "Spacing, shape and size", "The numbers behind every gap, corner, shadow and tap target.", spacing + radius + shadow + sizes + layout)


# ---------------------------------------------------------------- 5 icons
def icon_svg(parts):
    inner = "".join(f"<{t} " + " ".join(f'{k}="{esc(v)}"' for k, v in a.items()) + "/>" for t, a in parts)
    return f'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{inner}</svg>'


def icons_section():
    allowed = json.load(open(os.path.join(HERE, "packages", "tokens", "src", "icons.json")))
    cells = []
    for name in allowed["lucide"]:
        parts = d2.ICONS.get(name)
        if not parts:
            continue
        cells.append(f'<button type="button" class="g-icon" data-copy="{esc(name)}" aria-label="Copy icon name {esc(name)}">{icon_svg(parts)}<span>{esc(name)}</span></button>')
    drawn = []
    for name in allowed["drawn"]:
        drawn.append(f'<button type="button" class="g-icon g-icon--drawn" data-copy="{esc(name)}" aria-label="Copy icon name {esc(name)}">{icon_svg(d2.CUSTOM[name])}<span>{esc(name)}</span></button>')
    body = (f'<p class="g-small">{len(allowed["lucide"])} Lucide icons plus {len(allowed["drawn"])} drawn for Nursery Panda. 2 px round line, three sizes (16, 20 and 24 px). '
            f'An app may not use an icon that is not on this list. To add one, add it to the list first. Tap an icon to copy its name.</p>'
            f'<div class="g-icons" role="list">{"".join(cells)}</div><h3 class="g-h3">Drawn for Nursery Panda</h3><div class="g-icons g-icons--drawn" role="list">{"".join(drawn)}</div>'
            f'<pre class="g-code"><code>import {{ ShoppingCart }} from "lucide-react";           // web\nimport {{ ShoppingCart }} from "lucide-react-native";    // phone\n&lt;Icon icon={{ShoppingCart}} label="Cart" /&gt;                 // phone component</code></pre>')
    return section("icons", "Icons", "One icon set, drawn the same way, with the same stroke everywhere.", body)


# ---------------------------------------------------------------- 6 motion
def motion_section():
    durs = []
    for path, t in TK.items():
        if path.startswith("motion.duration."):
            n = path.rsplit(".", 1)[1]
            ms = int(re.sub(r"\D", "", t["light"]))
            ease = "spring" if n == "lively" else "standard"
            durs.append(f'<div class="g-mo"><div class="g-mo__head"><b>{esc(n)}</b><span>{ms} ms</span><span>{esc(t.get("description", ""))}</span></div>'
                        f'<div class="g-mo__track"><span class="g-mo__dot" data-ms="{ms}" data-ease="{ease}"></span></div></div>')
    eases = []
    for path, t in TK.items():
        if path.startswith("motion.ease."):
            n = path.rsplit(".", 1)[1]
            eases.append(f'<tr><th scope="row"><code>{esc(t["css"])}</code></th><td>cubic-bezier({", ".join(str(x) for x in t["light"])})</td><td>{esc(t.get("description", ""))}</td></tr>')
    others = []
    for path, t in TK.items():
        if path.startswith(("motion.distance.", "motion.scale.", "motion.stagger")):
            others.append(f'<tr><th scope="row"><code>{esc(t["css"])}</code></th><td>{esc(t["light"])}</td><td>{esc(t.get("description", ""))}</td></tr>')
    body = ('<p class="g-small">Lively but quick: things spring, then settle. Press <b>Play</b> to see each duration. When a person has reduced motion switched on, '
            'every move becomes an instant change or a short fade, and the screen still looks finished.</p>'
            '<p><button type="button" class="g-btn" id="play-motion">Play</button> <span id="motion-note" class="g-small" aria-live="polite"></span></p>'
            f'<div class="g-mos">{"".join(durs)}</div>'
            '<div class="g-scroll"><table class="g-table"><thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">Use</th></tr></thead><tbody>'
            + "".join(eases) + "".join(others) + "</tbody></table></div>"
            '<h3 class="g-h3">Haptics on phones</h3><p class="g-small">Key moments only: a tap when a choice is made, a success pattern when an order is placed, a warning pattern when something fails. '
            'Nothing vibrates unless the app turns haptics on.</p>')
    return section("motion", "Motion and haptics", "Short, springy, and always optional.", body)


# ---------------------------------------------------------------- 7 components
def brace_block(src, start):
    """Text between the brace that opens at or after `start` and its match."""
    i = src.index("{", start)
    depth = 0
    for j in range(i, len(src)):
        c = src[j]
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return src[i + 1:j]
    return ""


def exports_of(path, kinds=("function", "const")):
    src = open(path).read()
    out = []
    for m in re.finditer(r"(/\*\*(?:(?!\*/)[\s\S])*\*/\s*)?export (?:declare )?(?:function|const) ([A-Z]\w*)", src):
        doc = m.group(1) or ""
        doc = re.sub(r"^/\*\*|\*/$", "", doc.strip()).strip()
        doc = re.sub(r"\s*\n\s*\*?\s*", " ", doc)
        out.append((m.group(2), doc))
    return out, src


def parse_props(src, comp):
    """Props of a component from interfaces and types in its file whose names start with the component name."""
    aliases = {}
    for m in re.finditer(r"export type (\w+) =\s*((?:\"[^\"]+\"\s*\|?\s*)+);", src):
        aliases[m.group(1)] = re.findall(r"\"([^\"]+)\"", m.group(2))
    props = []
    seen = set()
    for m in re.finditer(r"(?:export )?(?:interface|type) (" + comp + r"\w*(?:Props|Options)) ", src):
        body = brace_block(src, m.end())
        lines = body.split("\n")
        doc = ""
        for line in lines:
            ls = line.strip()
            if ls.startswith("/**"):
                doc = re.sub(r"^/\*\*\s*|\s*\*/$", "", ls)
                continue
            pm = re.match(r"^ {2}(\w+)(\?)?:\s*(.+?);?\s*$", line)
            if pm and pm.group(1) not in seen:
                seen.add(pm.group(1))
                props.append((pm.group(1), pm.group(3).rstrip(";"), doc))
                doc = ""
    variants = []
    states = []
    state_names = {"disabled": "disabled", "loading": "loading", "invalid": "error", "selected": "selected", "checked": "checked",
                   "indeterminate": "some chosen", "closed": "closed", "error": "error", "dismissible": "dismissible", "onDismiss": "dismissible",
                   "outOfStock": "out of stock", "moving": "moving", "lifted": "lifted", "confirming": "confirming", "refreshing": "refreshing"}
    for name, typ, _ in props:
        parts = re.findall(r"\"([^\"]+)\"", typ)
        t0 = typ.replace("| undefined", "").strip()
        if t0 in aliases:
            parts = aliases[t0]
        if len(parts) >= 2 and name not in ("hidden",):
            variants.append((name, parts))
        if name in state_names and state_names[name] not in states:
            states.append(state_names[name])
    return props, variants, states


def extract_jsx(src, name, limit=22):
    """The first complete <Name ...>...</Name> or <Name ... /> in a source file, dedented."""
    m = re.search(r"<" + name + r"(?=[\s/>])", src)
    if not m:
        return None
    i = m.start()
    j = i + len(name) + 1
    depth_b = 0
    quote = None
    while j < len(src):
        c = src[j]
        if quote:
            if c == quote:
                quote = None
        elif c in "\"'`":
            quote = c
        elif c == "{":
            depth_b += 1
        elif c == "}":
            depth_b -= 1
        elif c == ">" and depth_b == 0:
            break
        j += 1
    else:
        return None
    if src[j - 1] == "/":
        end = j + 1
    else:
        depth = 1
        k = j + 1
        pat = re.compile(r"<(/?)" + name + r"(?=[\s/>])")
        end = None
        while depth and k < len(src):
            mm = pat.search(src, k)
            if not mm:
                return None
            if mm.group(1) == "/":
                depth -= 1
                k = src.index(">", mm.end()) + 1
                if depth == 0:
                    end = k
            else:
                # a nested open tag: self-closing ones do not add depth
                e = mm.end()
                bd = 0
                q = None
                while e < len(src):
                    ch = src[e]
                    if q:
                        if ch == q:
                            q = None
                    elif ch in "\"'`":
                        q = ch
                    elif ch == "{":
                        bd += 1
                    elif ch == "}":
                        bd -= 1
                    elif ch == ">" and bd == 0:
                        break
                    e += 1
                if src[e - 1] != "/":
                    depth += 1
                k = e + 1
        if end is None:
            return None
    code = src[i:end]
    # dedent using the indentation of the line the tag starts on
    line_start = src.rfind("\n", 0, i) + 1
    indent = len(src[line_start:i]) if src[line_start:i].strip() == "" else 0
    lines = [ln[indent:] if ln[:indent].strip() == "" else ln for ln in code.split("\n")]
    if len(lines) > limit:
        lines = lines[:limit] + ["…"]
    return "\n".join(lines)


def demo_blocks(path, tag):
    """component name -> block id of the first live demo block that uses it."""
    src = open(path).read()
    starts = [(m.start(), m.group(1)) for m in re.finditer(tag + r'\s+id="([\w-]+)"', src)]
    out = {}
    for n, (pos, bid) in enumerate(starts):
        end = starts[n + 1][0] if n + 1 < len(starts) else len(src)
        for m in re.finditer(r"<([A-Z]\w+)(?=[\s/>])", src[pos:end]):
            out.setdefault(m.group(1), bid)
    return out


GROUPS = [
    ("button", "Buttons and links"), ("link", "Buttons and links"),
    ("field", "Form controls"), ("input", "Form controls"), ("select", "Form controls"), ("choice", "Form controls"), ("stepper", "Form controls"), ("chip", "Form controls"),
    ("badge", "Display"), ("avatar", "Display"), ("rating", "Display"), ("divider", "Display"), ("loading", "Display"), ("price", "Display"),
    ("tabs", "Navigation"), ("accordion", "Navigation"), ("navigation", "Navigation"), ("menu", "Navigation"),
    ("dialog", "Overlays"), ("drawer", "Overlays"), ("popover", "Overlays"), ("tooltip", "Overlays"), ("toast", "Overlays"),
    ("layout", "Layout"), ("shell", "Layout"),
    ("cards", "Commerce"), ("orders", "Commerce"),
    ("feedback", "Feedback"),
    ("data", "Data and charts"), ("charts", "Data and charts"),
    ("map", "Maps"),
]
GROUP_ORDER = ["Buttons and links", "Form controls", "Display", "Navigation", "Overlays", "Layout", "Commerce", "Feedback", "Data and charts", "Maps"]


def web_catalog():
    files = sorted(f for f in os.listdir(WEB_SRC) if f.endswith(".tsx"))
    demo_src = open(os.path.join(HERE, "packages", "web", "demo", "demo.tsx")).read()
    live = demo_blocks(os.path.join(HERE, "packages", "web", "demo", "demo.tsx"), "<Block")
    native_names = set(re.findall(r"\b([A-Z]\w+)\b", open(os.path.join(NATIVE_SRC, "index.ts")).read()))
    group_of = dict(GROUPS)
    comps = []
    for f in files:
        base = f[:-4]
        names, src = exports_of(os.path.join(WEB_SRC, f))
        grp = group_of.get(base)
        if not grp:
            continue
        top = [n for n, _ in names]
        for n, doc in names:
            parent = next((o for o in top if o != n and n.startswith(o) and len(o) >= 4), None)
            comps.append(dict(name=n, doc=doc, file=base, group=grp, parent=parent, src=src))
    by_name = {c["name"]: c for c in comps}
    cards = {}
    for c in comps:
        if c["parent"]:
            continue
        props, variants, states = parse_props(c["src"], c["name"])
        parts = [x["name"] for x in comps if x["parent"] == c["name"]]
        code = extract_jsx(demo_src, c["name"])
        cards.setdefault(c["group"], []).append(dict(
            name=c["name"], doc=c["doc"], props=props, variants=variants, states=states, parts=parts, code=code,
            live=live.get(c["name"]) or next((live.get(p) for p in parts if live.get(p)), None), phone=c["name"] in native_names))
    return cards


def component_card(c):
    doc = c["doc"] or "See the live page for how it looks and behaves."
    live = f'<a href="components.html#{c["live"]}">See it live</a>' if c["live"] else ""
    phone = f'<a href="native.html">Phone version</a>' if c["phone"] else '<span class="g-small">Web only</span>'
    imp = [c["name"]] + c["parts"]
    import_line = f'import {{ {", ".join(imp)} }} from "{PKG}/web";'
    parts = []
    if c["variants"]:
        parts.append("<h5>Variants</h5><ul class=\"g-list\">" + "".join(f"<li><code>{esc(n)}</code>: {' | '.join(esc(v) for v in vals)}</li>" for n, vals in c["variants"]) + "</ul>")
    if c["states"]:
        parts.append("<h5>States</h5><p class=\"g-small\">" + ", ".join(esc(s) for s in c["states"]) + ". Default, hover, keyboard focus and pressed are built in.</p>")
    if c["code"]:
        parts.append(f'<h5>Code</h5><pre class="g-code"><code>{esc(import_line)}\n\n{esc(c["code"])}</code></pre>')
    else:
        parts.append(f'<h5>Code</h5><pre class="g-code"><code>{esc(import_line)}</code></pre>')
    if c["props"]:
        rows = "".join(f'<tr><th scope="row"><code>{esc(n)}</code></th><td><code>{esc(t)}</code></td><td>{esc(d)}</td></tr>' for n, t, d in c["props"][:24])
        parts.append(f'<h5>Props</h5><div class="g-scroll"><table class="g-table g-table--props"><thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">What it does</th></tr></thead><tbody>{rows}</tbody></table></div>')
    return (f'<details class="g-comp" data-name="{esc(c["name"].lower())}"><summary><b>{esc(c["name"])}</b><span>{esc(doc[:150] + ("…" if len(doc) > 150 else ""))}</span></summary>'
            f'<div class="g-comp__body"><p>{esc(doc)}</p><p class="g-links">{live} {phone}</p>{"".join(parts)}</div></details>')


def components_section():
    cards = web_catalog()
    total = sum(len(v) for v in cards.values())
    groups = []
    for g in GROUP_ORDER:
        items = cards.get(g)
        if not items:
            continue
        groups.append(f'<div class="g-group"><h3 class="g-h3">{esc(g)} <small>{len(items)}</small></h3>{"".join(component_card(c) for c in sorted(items, key=lambda x: x["name"]))}</div>')
    body = (f'<p class="g-small">{total} components, read from the package source. Each one lists its variants, states, props and a code example taken from the live demo. '
            f'Open any row. The <a href="components.html">Components</a> page shows them working, the <a href="native.html">Phone components</a> page shows the phone versions.</p>'
            '<p class="g-filter"><label for="comp-filter">Find a component</label><input id="comp-filter" type="search" autocomplete="off" placeholder="Button, Price, Table"></p>'
            '<p id="comp-count" class="g-small" aria-live="polite"></p>'
            + "".join(groups))
    return section("components", "Components", "Every component with its variants, states and code.", body)


# ---------------------------------------------------------------- 8 do and don't
def do_dont_section():
    def pair(title, do, dont, do_vis="", dont_vis=""):
        return (f'<div class="g-dd"><h4>{esc(title)}</h4><div class="g-dd__cols">'
                f'<div class="g-do"><b>Do</b>{do_vis}<p>{esc(do)}</p></div>'
                f'<div class="g-dont"><b>Don’t</b>{dont_vis}<p>{esc(dont)}</p></div></div></div>')

    btn_do = '<div class="g-vis"><span class="np-button np-button--primary" role="img" aria-label="Primary button example">Place order</span></div>'
    btn_dont = '<div class="g-vis"><span class="g-bad-btn" role="img" aria-label="Pill button with a soft shadow, the wrong look">Place order</span></div>'
    status_do = '<div class="g-vis"><span class="g-ok-status">✓ Delivered</span></div>'
    status_dont = '<div class="g-vis"><span class="g-bad-status">Delivered</span></div>'
    price_do = '<div class="g-vis"><b>PKR 1,200</b> <span class="g-small">Delivered 2:10 pm</span></div>'
    price_dont = '<div class="g-vis"><b>Rs.1200</b> <span class="g-small">Delivered 14:10</span></div>'
    items = [
        pair("Colour", "Take every colour from a role token such as var(--np-action).", "Type a hex value, or use terracotta in dark mode."),
        pair("Small warm text", "Use warm-strong for small warm text on cream (4.80:1).", "Use the brand terracotta for small text. It reads at 3.6:1 and fails."),
        pair("Shape", "Use the sticker look: a 2 px ink border and a hard offset shadow.", "Use pills, or soft blurred shadows.", btn_do, btn_dont),
        pair("State", "Say the state in words, with an icon. Colour supports it.", "Use colour alone to show a state.", status_do, status_dont),
        pair("Prices and time", "Write “PKR 1,200” and the 12-hour clock, “2:10 pm”.", "Write “Rs.1200” or a 24-hour time.", price_do, price_dont),
        pair("Words", "Use cart, nursery, vendor, rider, Place order, Sign in.", "Use basket, shop owner, driver, Submit, or any word on the never-use list."),
        pair("Empty and error", "Empty screens show the mascot. Errors show a plain icon and what to do.", "Show the mascot on an error, or say “Oops” or “Sorry”."),
        pair("Icons", "Use the approved icons, 2 px line, with a text label for anything important.", "Use emoji as icons, another icon set, or a different stroke."),
        pair("Touch targets", "Make every control at least 44 px tall (56 px in the rider app).", "Shrink a control below 44 px to fit more on the screen."),
        pair("Buttons", "One primary button per view. The warm button is one highlight per screen.", "Put two primary buttons side by side."),
        pair("Charts", "Use the brand green pair for one or two series, then the fixed colours in order.", "Use brand colours for three or more series, or two y axes."),
        pair("Motion", "Respect reduced motion. Keep moves short and springy.", "Play motion that cannot be switched off, or autoplay sound."),
        pair("New things", "Missing a part? Add it to the design system first, then use it.", "Build a one-off style inside an app."),
    ]
    body = '<div class="g-dds">' + "".join(items) + "</div>"
    return section("rules", "Do and don’t", "The rules that come up most. Each one is a decision from the log.", body)


# ---------------------------------------------------------------- 9 sizes and use
def preview_section():
    body = ('<p class="g-small">Pick a page and a screen width. The page below is the real page, resized.</p>'
            '<div class="g-pv__bar"><label>Page <select id="pv-page"><option value="components.html">Web components</option><option value="native.html">Phone components</option><option value="./">Overview</option></select></label>'
            '<div class="g-seg" role="group" aria-label="Screen width"><button type="button" data-w="360" aria-pressed="true">360</button><button type="button" data-w="768" aria-pressed="false">768</button><button type="button" data-w="1440" aria-pressed="false">1440</button></div>'
            '<span id="pv-note" class="g-small" aria-live="polite"></span></div>'
            '<div class="g-pv" id="pv"><iframe id="pv-frame" title="Page preview at the chosen width" src="components.html" loading="lazy"></iframe></div>')
    return section("sizes", "Screen sizes", "360 px phones, 768 px tablets, 1440 px computers.", body)


def use_section():
    css = (f'@import "{PKG}/tokens/tokens.css";\n@import "{PKG}/web/styles.css";')
    web = (f'import {{ Button }} from "{PKG}/web";\n\n<Button variant="secondary">Details</Button>')
    expo = (f'import {{ NpThemeProvider, Button }} from "{PKG}/native";\n\n'
            f'<NpThemeProvider mode="light">\n  <Button>Place order</Button>\n</NpThemeProvider>')
    body = ('<p class="g-small">Packages: <code>tokens</code> (the values), <code>web</code> (React) and <code>native</code> (React Native). They are versioned together. '
            'Apps use components from them and nothing else for colour, type, spacing, radius, shadow, icons and words.</p>'
            '<div class="g-three"><div><h4>Web: stylesheet</h4><pre class="g-code"><code>' + esc(css) + '</code></pre></div>'
            '<div><h4>Web: component</h4><pre class="g-code"><code>' + esc(web) + '</code></pre></div>'
            '<div><h4>Phone: Expo</h4><pre class="g-code"><code>' + esc(expo) + '</code></pre></div></div>'
            '<p class="g-small">The phone package needs <code>react-native-svg</code>, <code>lucide-react-native</code> and <code>react-native-safe-area-context</code> in the app. '
            'Wrap the app once in <code>ToastProvider</code>, and in <code>HapticsProvider</code> to turn haptics on.</p>')
    return section("use", "Using it in an app", "Install, import, and the one rule.", body)


# ---------------------------------------------------------------- page
TOC = [("brand", "Brand"), ("colour", "Colour"), ("type", "Type"), ("shape", "Spacing and shape"), ("icons", "Icons"), ("motion", "Motion"),
       ("components", "Components"), ("rules", "Do and don’t"), ("sizes", "Screen sizes"), ("use", "Use it")]


def page():
    head = ('<main id="main"><div class="wrap"><div class="head"><h1>Style guide</h1>'
            '<p class="lede">The one reference for how Nursery Panda looks and sounds. It is generated from the same files the apps use, so it cannot drift: '
            'change a token and this page changes with it. Every colour, size and component below can be copied.</p>'
            '<nav class="g-toc" aria-label="On this page">' + "".join(f'<a href="#{i}">{esc(t)}</a>' for i, t in TOC) + '</nav></div></div>')
    parts = [brand_section(), colour_section(), type_section(), shape_section(), icons_section(), motion_section(),
             components_section(), do_dont_section(), preview_section(), use_section()]
    return head + "".join(parts) + "</main>"
