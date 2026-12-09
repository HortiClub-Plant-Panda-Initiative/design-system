"""Builds the Nursery Panda design site (static HTML) into site/."""
import os, html
import gen_marks as g
import gen_marks2 as m2
import lockups as lk
import decisions as dc
import d2

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, "site")

# ---------- contrast maths (real numbers, computed at build time) ----------
def lum(h):
    h = h.lstrip("#"); r, gg, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b)

def cr(a, b):
    la, lb = lum(a), lum(b)
    if la < lb: la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)

def ratio(a, b): return f"{cr(a, b):.2f}"
def verdict(a, b, large=False):
    need = 3 if large else 4.5
    ok = cr(a, b) >= need
    return f'<span class="{"pill-ok" if ok else "pill-no"}">{"Pass" if ok else "Fail"}</span>'

FOREST, SPROUT, TERRA, CREAM, INK = g.FOREST, g.SPROUT, g.TERRA, g.CREAM, g.INK
DEEP = "#BA4C22"
import json, re

def _palettes():
    """Role colours for the overview page, read from the generated tokens (site/tokens/tokens.json)."""
    path = os.path.join(SITE, "tokens", "tokens.json")
    if not os.path.exists(path):
        raise SystemExit("site/tokens/tokens.json is missing. Run `pnpm build` first.")
    tk = {t["path"]: t for t in json.load(open(path))["tokens"]}
    keys = dict(bg="bg", surface="surface", surface2="surface-2", text="fg", muted="fg-muted", action="action", onaction="on-action", line="line")
    lt = {k: tk["color.role." + v]["light"] for k, v in keys.items()}
    dk = {k: tk["color.role." + v]["dark"] for k, v in keys.items()}
    return lt, dk

L, D = _palettes()

def themed(html_text):
    """Panels forced to one mode (data-force) also carry data-theme, so the generated tokens apply inside them."""
    return re.sub(r'data-force="(light|dark)"', r'data-force="\1" data-theme="\1"', html_text)

def mark(k, dark=False):
    return g.wrap(g.MARKS[k][1](dark), "Nursery Panda mark")

HEAD = """<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{title}</title>
<meta name="description" content="Nursery Panda design system: working draft.">
<link rel="preload" href="fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="icons/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="icons/apple-touch-icon-180.png">
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="site.css">
<script>try{{var t=localStorage.getItem('np-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t)}}catch(e){{}}</script>
</head>
<body>
<header class="bar"><div class="wrap">
  <a class="brand" href="./" aria-label="Nursery Panda design system home">{brand}<span>Nursery Panda design</span></a>
  <nav aria-label="Pages">
    <a href="./"{c1}>Overview</a>
    <a href="logos.html"{c2}>Logo</a>
    <a href="mascot.html"{c6}>Mascot</a>
    <a href="files.html"{c7}>Files</a>
    <a href="components.html"{c8}>Components</a>
    <a href="native.html"{c9}>Phone components</a>
    <a href="decisions.html"{c3}>Decisions 1</a>
    <a href="decisions2.html"{c4}>Decisions 2</a>
    <a href="decisions3.html"{c5}>Decisions 3</a>
  </nav>
  <div class="toggle" role="group" aria-label="Theme">
    <button type="button" data-set-theme="light" aria-pressed="true">Light</button>
    <button type="button" data-set-theme="dark" aria-pressed="false">Dark</button>
  </div>
</div></header>
"""
FOOT = """<footer><div class="wrap">Working draft, updated 9 Dec 2026. This site is not indexed by search engines.</div></footer>
<script src="theme.js"></script>
</body></html>
"""

def head(title, page):
    cur = ' aria-current="page"'
    return HEAD.format(title=title, brand=m2.seal(False, simple=True), c1=cur if page == "home" else "", c2=cur if page in ("logos", "round1") else "", c3=cur if page == "decisions" else "", c4=cur if page == "decisions2" else "", c5=cur if page == "decisions3" else "", c6=cur if page == "mascot" else "", c7=cur if page == "files" else "", c8=cur if page == "components" else "", c9=cur if page == "native" else "")

# ---------------- index.html ----------------
def swatch(name, hexv, ink, note):
    return (f'<div class="sw"><div class="chip" style="background:{hexv};color:{ink}">{name}</div>'
            f'<div class="meta"><b>{hexv}</b>{note}</div></div>')

def role_rows(P, label_ink):
    rows = [
        ("Page", P["bg"], P["text"], P["bg"], "text on page"),
        ("Card", P["surface"], P["text"], P["surface"], "text on card"),
        ("Quiet text", P["bg"], P["muted"], P["bg"], "muted on page"),
        ("Main button", P["action"], P["onaction"], P["action"], "label on button"),
    ]
    out = ""
    for name, sw, fg, bg, what in rows:
        out += (f'<div class="role"><i style="background:{sw}"></i><div>{name}<small>{what}</small></div>'
                f'<em>{ratio(fg, bg)}</em></div>')
    return out

def build_index():
    h = head("Nursery Panda design system", "home")
    h += """<main id="main">
<div class="wrap">
  <div class="head">
    <h1>Nursery Panda design system</h1>
    <p class="lede">One set of colours, type and words for the customer website, vendor portal, admin portal and the three mobile apps. Phase 2 is in progress. This page shows what is locked and what is waiting for a decision.</p>
  </div>
  <div class="ask">
    <div>
      <h2>Batch 1 answered, batch 2 next</h2>
      <p>All seven batch 1 decisions are locked below. The one open item is a small proposal for the three app icons.</p>
    </div>
    <a class="btn primary" href="decisions.html">See batch 1</a>
  </div>
</div>

<section class="sec"><div class="wrap">
  <h2>Locked decisions</h2>
  <p class="sub">Each entry is final unless you reopen it.</p>
  <ol class="log">
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Voice C, calm expert.</b> <span class="d">Facts first, then the next step. The sample copy below is stricter than the first draft because A and B read as generic.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Colours: Fresh Grove.</b> <span class="d">Forest, sprout, terracotta, cream and ink. The five hex values stay. Light and dark roles are designed together below.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Fonts.</b> <span class="d">Bricolage Grotesque for headings. Inter for body text and buttons.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Light and dark designed together.</b> <span class="d">Every token has a light and a dark value from the start. Both modes ship together at launch, so every screen is checked twice.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Wordmark: Y, heritage swash.</b> <span class="d">A bold serif with calligraphic swash capitals and a sprout growing from the last letter, with "by HortiClub" between two fine rules.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Logo direction.</b> <span class="d">A (the emblem) is the logo and B (the panda in the pot) is the mascot. The name gets a hand-lettered script, not a plain font.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Terracotta is for light mode only.</b> <span class="d">It looks wrong on dark backgrounds, so dark mode has no terracotta text, buttons or accents. Dark mode uses sprout and cream for warm moments.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Logo brief.</b> <span class="d">Several real options, shown visually. A "by HortiClub" line in the lockup. The three HortiClub logos are reference only and are not copied.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Shape and density: crisp and compact.</b> <span class="d">Small corners, 44 px controls, tighter space.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Depth: sticker.</b> <span class="d">A 2 px dark border and a hard offset shadow, 2 px dividers.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Motion: lively.</b> <span class="d">200 to 350 ms with a springy overshoot. Reduced-motion settings fall back to plain fades.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Icons: regular outline.</b> <span class="d">2 px line with rounded ends (Lucide, ISC licence).</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Favicon and app icon: the seal.</b> <span class="d">The round emblem on a cream tile. The three app icons are a family built on it (proposal on the decisions page).</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>No-photo tile: the mascot.</b> <span class="d">The panda in the pot, centred, on a soft tint.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Logo cleanup.</b> <span class="d">The pointed white cheek tufts were removed from the emblem and the mascot. The head is one smooth outline.</span></div></li>
  </ol>
</div></section>

<section class="sec"><div class="wrap">
  <h2>Colour</h2>
  <p class="sub">The five brand colours, then the roles they play in each mode. Contrast numbers are computed from the hex values. Body text needs 4.5 or higher.</p>
  <div class="sw5">""" + \
        swatch("Forest", FOREST, CREAM, "Main surfaces and buttons in light mode") + \
        swatch("Sprout", SPROUT, INK, "Highlights, and the main button in dark mode") + \
        swatch("Terracotta", TERRA, INK, "Warm call to action in light mode only, one per screen") + \
        swatch("Cream", CREAM, INK, "Page background in light mode, text in dark mode") + \
        swatch("Ink", INK, CREAM, "Text in light mode") + \
        """</div>
  <div class="pair" style="margin-top:22px">
    <div class="mode l"><h3>Light mode roles</h3><div class="rows">""" + role_rows(L, INK) + """</div></div>
    <div class="mode d"><h3>Dark mode roles</h3><div class="rows">""" + role_rows(D, CREAM) + """</div></div>
  </div>
  <p class="sub" style="margin-top:10px;font-size:.875rem">The number on each row is the contrast ratio of the label against its swatch.</p>
</div></section>

<section class="sec"><div class="wrap">
  <h2>Terracotta needs a second shade for small text</h2>
  <p class="sub">The brand terracotta works for large type and for buttons with ink text. It fails as small text on cream, and white text on it fails too. Step 2.4 proposes one deeper shade for those cases.</p>
  <div class="scroll"><table class="ct">
    <thead><tr><th>Pair</th><th>Ratio</th><th>Small text</th><th>Large text</th></tr></thead>
    <tbody>
      <tr><td><span class="sample" style="background:#E2683C;color:#10231B">Ink on terracotta</span></td><td class="n">""" + ratio(INK, TERRA) + "</td><td>" + verdict(INK, TERRA) + "</td><td>" + verdict(INK, TERRA, True) + """</td></tr>
      <tr><td><span class="sample" style="background:#E2683C;color:#FFFFFF">White on terracotta</span></td><td class="n">""" + ratio("#FFFFFF", TERRA) + "</td><td>" + verdict("#FFFFFF", TERRA) + "</td><td>" + verdict("#FFFFFF", TERRA, True) + """</td></tr>
      <tr><td><span class="sample" style="background:#FFF8EC;color:#E2683C">Terracotta on cream</span></td><td class="n">""" + ratio(TERRA, CREAM) + "</td><td>" + verdict(TERRA, CREAM) + "</td><td>" + verdict(TERRA, CREAM, True) + """</td></tr>
      <tr><td><span class="sample" style="background:#0A1812;color:#B4C2B7">Terracotta on dark page</span></td><td class="n">Not used</td><td colspan="2">Dropped by Junaid on 9 Dec: it looks wrong on dark.</td></tr>
      <tr><td><span class="sample" style="background:#FFF8EC;color:#BA4C22">Proposed deep terracotta on cream</span></td><td class="n">""" + ratio(DEEP, CREAM) + "</td><td>" + verdict(DEEP, CREAM) + "</td><td>" + verdict(DEEP, CREAM, True) + """</td></tr>
      <tr><td><span class="sample" style="background:#BA4C22;color:#FFF8EC">Cream on proposed deep terracotta</span></td><td class="n">""" + ratio(CREAM, DEEP) + "</td><td>" + verdict(CREAM, DEEP) + "</td><td>" + verdict(CREAM, DEEP, True) + """</td></tr>
    </tbody></table></div>
  <p class="note"><b>Proposed:</b> #BA4C22 as the terracotta for small text and for buttons with cream labels. #E2683C stays for large type, illustrations and buttons with ink labels. Nothing changes until you approve it in step 2.4.</p>
</div></section>

<section class="sec"><div class="wrap">
  <h2>Type</h2>
  <p class="sub">Bricolage Grotesque for headings, Inter for everything you read or tap. Body text never goes below 16 pixels. The scale below is a starting point for step 2.5.</p>
  <div class="tscale">
    <div class="trow"><div class="k"><b>Display</b>Bricolage 800, 56 px</div><div style="font:800 3.5rem/1 var(--font-head);letter-spacing:-.03em">Plants at your door</div></div>
    <div class="trow"><div class="k"><b>Heading 1</b>Bricolage 700, 40 px</div><div style="font:700 2.5rem/1.05 var(--font-head);letter-spacing:-.02em">Monstera deliciosa</div></div>
    <div class="trow"><div class="k"><b>Heading 2</b>Bricolage 700, 28 px</div><div style="font:700 1.75rem/1.1 var(--font-head)">Nurseries near you</div></div>
    <div class="trow"><div class="k"><b>Heading 3</b>Bricolage 700, 20 px</div><div style="font:700 1.25rem/1.2 var(--font-head)">Pots and planters</div></div>
    <div class="trow"><div class="k"><b>Body</b>Inter 400, 16 px on 24</div><div style="max-width:60ch">Water twice a week and keep the pot in bright, indirect light. Check the soil with a finger before you add more water.</div></div>
    <div class="trow"><div class="k"><b>Small</b>Inter 400, 14 px on 20</div><div style="font-size:.875rem;line-height:1.43;color:var(--muted)">Last watered 3 days ago.</div></div>
    <div class="trow"><div class="k"><b>Button</b>Inter 600, 16 px</div><div style="font:600 1rem/1 var(--font-body)">Add to cart</div></div>
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <h2>Voice C in use</h2>
  <p class="sub">The rules: state the fact, then the next step. Use numbers instead of adjectives. Errors say what failed and what to do, with no apology. Never write seamless, effortless, curated, journey, unlock, elevate or discover. The lines below are sample copy to show tone. They are not product rules.</p>
  <div class="vgrid">
    <div class="vc yes"><h3>Write like this</h3><ul>
      <li><q>Order 1042 confirmed.</q><span>A rider is assigned when the vendor accepts.</span></li>
      <li><q>Payment failed. The card was declined.</q><span>Try another card.</span></li>
      <li><q>Your cart is empty.</q><span>Browse plants near you.</span></li>
    </ul></div>
    <div class="vc no"><h3>Not like this</h3><ul>
      <li><q>Woohoo! Your order is on its way!</q><span>States nothing the customer can check.</span></li>
      <li><q>Oops! Something went wrong. We're so sorry!</q><span>Apologises and says nothing about what failed.</span></li>
      <li><q>Discover a seamless plant journey.</q><span>Uses three banned words and promises nothing.</span></li>
    </ul></div>
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <h2>Tokens in use</h2>
  <p class="sub">A first look at buttons, a field and chips in the current theme. Use the Light and Dark switch at the top of the page to compare. Full component states come in later steps.</p>
  <div class="demo">
    <div class="row">
      <button class="btn primary" type="button">Add to cart</button>
      <button class="btn secondary" type="button">Save for later</button>
      <button class="btn warm" type="button">Order now</button>
      <button class="btn quiet" type="button">Cancel</button>
    </div>
    <div class="field"><label for="demo-area">Delivery area</label><input id="demo-area" placeholder="Type your area"><small>Enter the area where the plants should be delivered.</small></div>
    <div class="row"><span class="chipx on">Indoor</span><span class="chipx">Outdoor</span><span class="chipx">Pots</span><span class="chipx">Soil and fertiliser</span></div>
  </div>
</div></section>
</main>
"""
    h += FOOT
    open(os.path.join(SITE, "index.html"), "w").write(themed(h))

# ---------------- logos.html ----------------
def lockup(k, dark, scale=1.0):
    return (f'<span class="lockup"><span class="lk-mark">{mark(k, dark)}</span>'
            f'<span class="lk-text"><span class="lk-name">Nursery Panda</span><span class="lk-by">by HortiClub</span></span></span>')

def icons(k):
    own = (k == "e")
    sizes = [96, 56, 32]
    out = '<div class="icons">'
    for s in sizes:
        cls = "tile own" if own else "tile tl"
        out += f'<figure><div class="{cls}" style="width:{s}px;height:{s}px">{mark(k, False)}</div>{s} px</figure>'
    ds = "tile own" if own else "tile td"
    out += f'<figure><div class="{ds}" style="width:56px;height:56px">{mark(k, True)}</div>56 px, dark</figure>'
    out += '</div>'
    return out

OPTIONS = [
    ("a", "A. Seal", "A round badge: the panda with a sprout, inside a sprout-green disc and a forest ring.",
     "Reads clearly down to 32 px. The disc carries its own background, so it works on cream, white, forest and photos. Closest to a finished app icon.",
     "Friendly and stamp-like, less premium than D. The ring blends into the page in dark mode, so the disc does the work there."),
    ("b", "B. Pot panda", "The panda rises out of a terracotta pot with a sprout on its head.",
     "Tells the whole story in one picture: plants, delivered by a panda. The terracotta pot brings the warm accent into the brand.",
     "Detail blurs at 32 px, and the pot makes the lockup tall. Strongest as the mascot illustration, weaker as the main logo."),
    ("c", "C. Leaf", "The panda face sits inside one large leaf with a short stem.",
     "The most ownable silhouette of the five. Nobody else has a panda in a leaf, and the shape reads as plants before you see the face.",
     "The stem tail disappears below 40 px, and the leaf shape sits off-centre in a square icon."),
    ("d", "D. Monoline", "One colour, outline-style panda. The sprout is the only accent.",
     "The most modern and the cheapest to print, stamp or embroider. Works as a single colour on any background.",
     "Thin strokes lose weight at 32 px. Looks less friendly than A or B."),
    ("e", "E. Mask", "The panda face fills a forest rounded-square tile, with no ears.",
     "The simplest app icon. Strong and flat, and the sprout stands out against the forest tile.",
     "Closest in idea to Foodpanda's flat panda face, so people may see it as a copy. Without ears the animal reads less clearly."),
]

def build_logos_r1():
    h = head("Nursery Panda logo options, round 1", "round1")
    h += """<main id="main"><div class="wrap">
  <div class="head">
    <h1>Logo round 1</h1>
    <p class="lede"><a href="logos.html">Round 2 is the current one.</a> This page is kept as a record. Five directions, each with the "by HortiClub" line under the wordmark. The wordmark is Bricolage Grotesque Bold in every option so the marks can be compared fairly. The wordmark styling is a separate decision for later.</p>
  </div>
</div>
"""
    for k, name, idea, good, risk in OPTIONS:
        h += f"""<section class="opt" id="{k}"><div class="wrap">
  <div class="opt-head"><h2>{html.escape(name)}</h2><p>{html.escape(idea)}</p></div>
  <div class="panels">
    <div class="panel pl">{lockup(k, False)}</div>
    <div class="panel pd">{lockup(k, True)}</div>
  </div>
  {icons(k)}
  <div class="pros">
    <div><h3>What works</h3><p>{html.escape(good)}</p></div>
    <div><h3>What to watch</h3><p>{html.escape(risk)}</p></div>
  </div>
</div></section>
"""
    h += f"""<section class="opt"><div class="wrap">
  <div class="rec">
    <h2>Recommendation: A as the logo, B as the mascot</h2>
    <p>A holds up at every size and on every background, so it can be the app icon, the favicon and the header mark. B is too detailed for small sizes but is the better character: use it on the empty cart, order confirmation and the onboarding screens. C is the most distinctive, so it is the one to pick if standing apart from Foodpanda matters more than a friendly face.</p>
    <div class="stack">
      <div class="panel pl">{lockup("a", False)}</div>
      <div class="panel pl" style="padding:12px 26px"><span class="lockup"><span class="lk-mark" style="width:110px">{mark("b", False)}</span></span></div>
    </div>
    <p style="color:var(--muted)">Reply with a letter, or two letters to combine, or what to change. Up to three rounds are planned before the logo is locked.</p>
  </div>
</div></section>
</main>
"""
    h += FOOT
    open(os.path.join(SITE, "logos-round-1.html"), "w").write(themed(h))

# ---------------- logos.html (round 2) ----------------
WM_NOTES = {
    "brush": ("Brush script", "Hand-painted and quick, like a signature. The most energetic of the three and the one that feels least like a template.",
              "The thick and thin strokes soften below about 30 px of height, so small uses fall back to the emblem on its own."),
    "formal": ("Formal script", "Copperplate-style calligraphy with a flowing capital N and P. The most refined of the three.",
               "The hairlines are thin on a phone screen and the by-line is delicate. It suits a boutique more than a delivery app."),
    "heritage": ("Heritage swash", "A bold serif with calligraphic swash capitals. Warm, and the easiest of the three to read at any size.",
                 "Less of a signature than the brush script. It looks closer to a traditional nursery brand."),
}

def build_logos_r2():
    h = head("Nursery Panda logo round 2", "logos")
    h += """<main id="main"><div class="wrap">
  <div class="head">
    <h1>Logo round 2</h1>
    <p class="lede"><b>Locked on 9 Dec: wordmark Y, heritage swash.</b> A is the logo and B is the mascot. The mascot now sits lower so its chin tucks behind the pot rim. The other two wordmark styles stay on this page for the record.</p>
  </div>
</div>
<section class="opt"><div class="wrap">
  <div class="opt-head"><h2>The wordmark: pick a style</h2><p>Each lockup is the A emblem, the hand-lettered name with a sprout growing from the last letter, and "by HortiClub" between two fine rules.</p></div>
"""
    for i, k in enumerate(lk.WORDMARKS):
        name, good, risk = WM_NOTES[k]
        letter = "WXY"[i]
        h += f"""  <div class="opt-head" style="margin-top:34px"><h2 style="font-size:1.5rem">{letter}. {html.escape(name)}{' <span class="tag pick">Chosen</span>' if k == 'heritage' else ''}</h2></div>
  <div class="rows2">
    <div class="panel pl wide">{lk.lockup_h(k, False).replace('<svg ', '<svg class="lk" ', 1)}</div>
    <div class="panel pd wide">{lk.lockup_h(k, True).replace('<svg ', '<svg class="lk" ', 1)}</div>
  </div>
  <div class="wm-note">
    <div class="pros" style="margin:0;display:contents"><div><h3>What works</h3><p>{html.escape(good)}</p></div><div><h3>What to watch</h3><p>{html.escape(risk)}</p></div></div>
  </div>
"""
    h += """</div></section>
<section class="opt" id="emblem"><div class="wrap">
  <div class="opt-head"><h2>The emblem (A)</h2><p>A forest ring with an engraved dot border, a sprout-green disc, a laurel of leaves, and a panda with shaded fur, glossy eyes and a sprout on its head. Below 56 px the laurel and dots drop out so the face stays clear.</p></div>
  <div class="panels">
    <div class="panel pl tall">""" + m2.seal(False).replace('<svg ', '<svg class="big" ', 1) + """</div>
    <div class="panel pd tall">""" + m2.seal(True).replace('<svg ', '<svg class="big" ', 1) + """</div>
  </div>
  <div class="tiles">"""
    for s_ in (96, 56, 32):
        h += f'<figure><div class="tile tl round" style="width:{s_}px;height:{s_}px;box-shadow:none">{m2.seal(False, simple=True)}</div>{s_} px</figure>'
    h += f'<figure><div class="tile td round" style="width:56px;height:56px;box-shadow:none">{m2.seal(True, simple=True)}</div>56 px, on dark</figure>'
    h += """</div>
  <div class="pros"><div><h3>What works</h3><p>The disc carries its own background, so the emblem sits on cream, dark and photos without changes. The detail rewards a large size and the simplified version keeps the face clear in a favicon.</p></div>
  <div><h3>What to watch</h3><p>The panda drawing is still my own vector illustration. A professional illustrator could push the character further, and the wordmark fonts are open-licence fonts with a custom sprout, so they are not exclusive to Nursery Panda.</p></div></div>
</div></section>
<section class="opt" id="mascot"><div class="wrap">
  <div class="opt-head"><h2>The mascot (B)</h2><p>The panda peeks out of a terracotta pot with its paws on the rim. The pot has a leaf-pattern band and shading, and two leaves flare out behind. On dark it sits on a sprout disc, because terracotta on a dark background is dropped.</p></div>
  <div class="panels">
    <div class="panel pl tall">""" + m2.mascot(False).replace('<svg ', '<svg class="big" ', 1) + """</div>
    <div class="panel pd tall">""" + m2.mascot(True).replace('<svg ', '<svg class="big" ', 1) + """</div>
  </div>
  <div class="pros"><div><h3>Use it for</h3><p>Empty cart, order confirmed, onboarding, loading and error screens. Round 3 adds the poses from step 2.3: delivering, happy, empty cart, error, loading and order done.</p></div>
  <div><h3>What to watch</h3><p>Not for sizes below about 120 px. Use the emblem there.</p></div></div>
</div></section>
<section class="opt"><div class="wrap">
  <div class="rec">
    <h2>Locked: heritage swash</h2>
    <p>The name is set in the heritage swash with a sprout growing from the last letter. Next is the favicon and app icon (decision 5 on the <a href="decisions.html#d5">decisions page</a>). Tell me anything to change in the emblem or the mascot.</p>
    <div class="stack"><div class="panel pl wide" style="padding:24px 32px;width:min(100%,420px)">""" + lk.lockup_v("heritage", False).replace('<svg ', '<svg class="lk" ', 1) + """</div></div>
    <p style="color:var(--muted)"><a href="logos-round-1.html">Round 1</a> is kept for reference.</p>
  </div>
</div></section>
</main>
"""
    h += FOOT
    open(os.path.join(SITE, "logos.html"), "w").write(themed(h))

POSE_NOTES = {
    "happy": ("Happy", "Order placed, welcome and success messages."),
    "delivering": ("Delivering", "Order on the way, and the rider screens."),
    "empty_cart": ("Empty cart", "Empty cart, no orders and no results."),
    "error": ("Error", "Rare: page not found and server trouble. Puzzled, never guilty."),
    "loading": ("Loading", "The app start screen only. The sprout grows and the can waters it; with reduced motion it stays still. Lists use skeleton shapes (23A)."),
    "order_done": ("Order done", "Delivered, and the review prompt."),
}

def build_mascot():
    import poses
    out = os.path.join(SITE, "mascot")
    os.makedirs(out, exist_ok=True)
    for k in poses.POSES:
        for mode in ("light", "dark"):
            open(os.path.join(out, f"{k.replace('_', '-')}-{mode}.svg"), "w").write(poses.render(k, mode == "dark", poses.LABELS[k][1]))
    h = head("Nursery Panda mascot poses", "mascot")
    h += """<main id="main"><div class="wrap">
  <div class="head"><h1>Mascot poses</h1>
  <p class="lede">The panda in the pot, drawn six ways for step 2.3. Each pose exists in light and dark, as a standalone SVG. In dark mode the pose sits on the sprout disc, the same as the logo mascot. Please tell me if any pose should change; otherwise they stand as the six in the approved list (A4).</p></div>
  <div class="pose-grid">"""
    for k, (name, where) in POSE_NOTES.items():
        f = k.replace("_", "-")
        h += (f'<article class="pose"><h2>{name}</h2><p class="sm">{where}</p>'
              f'<div class="pose-tiles"><div class="pt" data-theme="light"><img src="mascot/{f}-light.svg" alt="{poses.LABELS[k][1]}, on light" width="240" height="240" loading="lazy"></div>'
              f'<div class="pt" data-theme="dark"><img src="mascot/{f}-dark.svg" alt="{poses.LABELS[k][1]}, on dark" width="240" height="240" loading="lazy"></div></div>'
              f'<div class="pose-small"><span>At 96 px</span><img data-theme="light" src="mascot/{f}-light.svg" alt="" width="96" height="96" loading="lazy"><img data-theme="dark" src="mascot/{f}-dark.svg" alt="" width="96" height="96" loading="lazy"><span>and 56 px</span><img data-theme="light" src="mascot/{f}-light.svg" alt="" width="56" height="56" loading="lazy"></div>'
              f'<p class="sm"><a href="mascot/{f}-light.svg">Light SVG</a> and <a href="mascot/{f}-dark.svg">Dark SVG</a></p></article>')
    h += """</div>
  <section class="sec" style="padding-top:28px"><h2>How the poses are used</h2>
  <ul class="plain">
    <li>The mascot appears only in these six places, plus the logo and the no-photo tile. Errors that need an exact message use a small icon and plain words (decision 36C).</li>
    <li>The panda is always the potted panda: same face, same pot, same dark paws. Poses change the expression, the arms and one prop.</li>
    <li>It never covers text, and it never appears on a coloured fill other than the page, a card or the sprout disc.</li>
    <li>Every image carries a text description for screen readers. The only moving pose is Loading, and it stops under reduced motion.</li>
  </ul></section>
</div></main>
"""
    h += FOOT
    open(os.path.join(SITE, "mascot.html"), "w").write(themed(h))


FILES = [
    ("Website and browser", "These go on the customer and vendor websites. The favicon is the seal alone, so a browser tab gets the most pixels.", [
        ("favicon.svg", "Favicon, vector", "Modern browsers", "tile"),
        ("favicon.ico", "Favicon, 16, 32 and 48 px", "Older browsers and bookmarks", "tile"),
        ("favicon-32.png", "Favicon PNG, 32 px", "Tab and bookmark bar", "tile"),
        ("apple-touch-icon-180.png", "Home screen icon, 180 px", "iPhone and iPad web shortcut", "plain"),
        ("icon-192.png", "Web app icon, 192 px", "Web manifest", "plain"),
        ("icon-512.png", "Web app icon, 512 px", "Web manifest", "plain"),
        ("icon-512-maskable.png", "Maskable web app icon, 512 px", "Android home screen, any shape", "plain"),
    ]),
    ("Customer app", "Seal only. The customer app is the plain seal; the other two apps add a corner badge.", [
        ("ios-customer-1024.png", "iOS App Store, 1024 px", "No transparency, no rounded corners: the store rounds it", "plain"),
        ("play-customer-512.png", "Google Play, 512 px", "Play Console", "plain"),
        ("android-adaptive-background-432.png", "Android adaptive background", "Shared by all three apps", "plain"),
        ("android-customer-foreground-432.png", "Android adaptive foreground", "Inside the safe zone, so any launcher shape works", "grid"),
        ("android-customer-monochrome-432.png", "Android themed icon", "One colour with transparency, tinted by the phone", "grid"),
    ]),
    ("Vendor app", "Seal with the store badge, bottom right.", [
        ("ios-vendor-1024.png", "iOS App Store, 1024 px", "No transparency, no rounded corners", "plain"),
        ("play-vendor-512.png", "Google Play, 512 px", "Play Console", "plain"),
        ("android-vendor-foreground-432.png", "Android adaptive foreground", "Seal and badge both inside the safe zone", "grid"),
        ("android-vendor-monochrome-432.png", "Android themed icon", "Badge is cut out of the seal", "grid"),
    ]),
    ("Rider app", "Seal with the truck badge, bottom right.", [
        ("ios-rider-1024.png", "iOS App Store, 1024 px", "No transparency, no rounded corners", "plain"),
        ("play-rider-512.png", "Google Play, 512 px", "Play Console", "plain"),
        ("android-rider-foreground-432.png", "Android adaptive foreground", "Seal and badge both inside the safe zone", "grid"),
        ("android-rider-monochrome-432.png", "Android themed icon", "Badge is cut out of the seal", "grid"),
    ]),
    ("One-colour logos", "For print, stamps, embroidery, a single-colour sign, or any ground where the full-colour logo does not fit. Text is outlined, so no font is needed. Forest for light grounds, ink for black print, cream for dark or forest grounds.", [
        ("onecolour/seal-forest.svg", "Seal, forest", "Light grounds", "tile"),
        ("onecolour/seal-ink.svg", "Seal, ink", "Black print", "tile"),
        ("onecolour/seal-cream.svg", "Seal, cream", "Dark and forest grounds", "dark"),
        ("onecolour/lockup-heritage-forest.svg", "Logo across, forest", "Light grounds", "tile"),
        ("onecolour/lockup-heritage-ink.svg", "Logo across, ink", "Black print", "tile"),
        ("onecolour/lockup-heritage-cream.svg", "Logo across, cream", "Dark and forest grounds", "dark"),
        ("onecolour/lockup-stacked-heritage-forest.svg", "Logo stacked, forest", "Light grounds", "tile"),
        ("onecolour/lockup-stacked-heritage-ink.svg", "Logo stacked, ink", "Black print", "tile"),
        ("onecolour/lockup-stacked-heritage-cream.svg", "Logo stacked, cream", "Dark and forest grounds", "dark"),
    ]),
]

def build_files():
    h = head("Nursery Panda files", "files")
    h += """<main id="main"><div class="wrap">
  <div class="head"><h1>Files</h1>
  <p class="lede">Every icon and one-colour logo exported for step 2.3, ready to download. The full-colour logos are on the <a href="logos.html">Logo</a> page and the six mascot poses on the <a href="mascot.html">Mascot</a> page. Tell me if any of these should change; the checklist ticks only when you say they are final.</p></div>"""
    for title, note, items in FILES:
        h += f'<section class="sec" style="padding-top:28px"><h2>{title}</h2><p class="sub">{note}</p><div class="file-grid">'
        for fn, name, use, kind in items:
            path = os.path.join(SITE, "icons", fn)
            kb = os.path.getsize(path) / 1024
            size = f"{kb:.0f} KB" if kb >= 10 else f"{kb:.1f} KB"
            dim = ""
            if fn.endswith(".png"):
                from PIL import Image
                with Image.open(path) as im:
                    dim = f"{im.size[0]} x {im.size[1]} px, "
            h += (f'<article class="file"><div class="ft ft-{kind}" data-theme="{'dark' if kind == 'dark' else 'light'}"><img src="icons/{fn}" alt="{name}" loading="lazy"></div>'
                  f'<h3>{name}</h3><p class="sm">{use}</p>'
                  f'<p class="sm"><a href="icons/{fn}" download>{os.path.basename(fn)}</a> ({dim}{size})</p></article>')
        h += "</div></section>"
    h += """<section class="sec" style="padding-top:28px"><h2>Rules for using the icons</h2>
  <ul class="plain">
    <li>iOS and Google Play icons are square and opaque. The stores round the corners themselves, so never round them in the file.</li>
    <li>The Android foreground and themed files keep the seal and badge inside the central 61 percent of the canvas, so circle, squircle and square launchers all show the whole mark.</li>
    <li>The seal always sits on cream in the full-colour icons. The one-colour files are the only place the seal appears without its green fill.</li>
    <li>Not produced yet: the iOS dark and tinted icon variants. They are optional and are made when the apps are built (Phases 6 to 8).</li>
  </ul></section>
</div></main>
"""
    h += FOOT
    open(os.path.join(SITE, "files.html"), "w").write(themed(h))

def build_components():
    h = head("Nursery Panda web components", "components")
    h = h.replace('<link rel="stylesheet" href="site.css">', '<link rel="stylesheet" href="site.css">\n<link rel="stylesheet" href="components/components.css">\n<link rel="stylesheet" href="components/demo.css">')
    h += """<main id="main"><div class="wrap">
  <div class="head"><h1>Web components</h1>
  <p class="lede">These are the real components from the <code>@horticlub-plant-panda-initiative/web</code> package, not pictures of them: click, type, press Tab and the arrow keys, switch Light and Dark above, and narrow the window below 768 px wide to see dropdowns become bottom sheets. Tier 1 (step 2.10, done): buttons, links, form controls, chips, badges, avatar, rating, loading pieces, tabs, accordion, dialog, drawer, menu, tooltip, popover, toast and the layout pieces. Tier 2 (step 2.11, built): price, plant card, nursery card, cart line, order card, order timeline, empty and error states, banner, breadcrumb, pagination, header, footer, the vendor and admin side menu and page frame, the address picker and map markers, data table, stat cards, and bar and line charts.</p></div>
  <noscript><p class="lede">This page needs JavaScript to show the live components.</p></noscript>
  <div id="demo-root"></div>
</div></main>
<script src="components/demo.js" defer></script>
"""
    h += FOOT
    open(os.path.join(SITE, "components.html"), "w").write(themed(h))

def build_native():
    h = head("Nursery Panda phone components", "native")
    h = h.replace('<link rel="stylesheet" href="site.css">', '<link rel="stylesheet" href="site.css">\n<link rel="stylesheet" href="native/demo.css">')
    h += """<main id="main"><div class="wrap">
  <div class="head"><h1>Phone components</h1>
  <p class="lede">These are the real React Native components from the <code>@horticlub-plant-panda-initiative/native</code> package, drawn in your browser by react-native-web. They share the colours, sizes, words and order rules of the web components, so a screen looks the same on a phone and on a computer. Switch Light and Dark above and press the buttons. This page shows layout, colours, roles and labels. Touch feel, vibration, native pull to refresh and the notch are checked on a real phone when the apps are built (Phases 6 to 8).</p></div>
  <noscript><p class="lede">This page needs JavaScript to show the live components.</p></noscript>
  <div id="native-root"></div>
</div></main>
<script src="native/demo.js" defer></script>
"""
    h += FOOT
    open(os.path.join(SITE, "native.html"), "w").write(themed(h))

def build_decisions():
    h = head("Nursery Panda design decisions, batch 1", "decisions")
    h += dc.page() + FOOT.replace('<script src="theme.js"></script>', '<script src="theme.js"></script>' + dc.EXTRA_JS)
    open(os.path.join(SITE, "decisions.html"), "w").write(themed(h))

def build_decisions3():
    import d3
    h = head("Nursery Panda design decisions 3: follow-ups", "decisions3").replace('<link rel="stylesheet" href="site.css">', '<link rel="stylesheet" href="site.css">\n<link rel="stylesheet" href="d2.css">')
    h += d3.page() + FOOT.replace('<script src="theme.js"></script>', '<script src="theme.js"></script>' + d2.EXTRA_JS)
    open(os.path.join(SITE, "decisions3.html"), "w").write(themed(h))

def build_decisions2():
    h = head("Nursery Panda design decisions, batch 2", "decisions2").replace('<link rel="stylesheet" href="site.css">', '<link rel="stylesheet" href="site.css">\n<link rel="stylesheet" href="d2.css">')
    h += d2.page() + FOOT.replace('<script src="theme.js"></script>', '<script src="theme.js"></script>' + d2.EXTRA_JS)
    open(os.path.join(SITE, "decisions2.html"), "w").write(themed(h))

if __name__ == "__main__":
    g_main = os.path.join(SITE, "logos"); os.makedirs(g_main, exist_ok=True)
    for k, (n, fn) in g.MARKS.items():
        for mode in ("light", "dark"):
            open(os.path.join(g_main, f"{k}-{n.lower().replace(' ', '-')}-mark-{mode}.svg"), "w").write(g.wrap(fn(mode == "dark")))
    r2 = os.path.join(SITE, "logos", "round2"); os.makedirs(r2, exist_ok=True)
    for mode, dk in (("light", False), ("dark", True)):
        open(os.path.join(r2, f"emblem-{mode}.svg"), "w").write(m2.seal(dk))
        open(os.path.join(r2, f"emblem-small-{mode}.svg"), "w").write(m2.seal(dk, simple=True))
        open(os.path.join(r2, f"mascot-{mode}.svg"), "w").write(m2.mascot(dk))
        for k in lk.WORDMARKS:
            open(os.path.join(r2, f"lockup-{k}-{mode}.svg"), "w").write(lk.lockup_h(k, dk))
            open(os.path.join(r2, f"lockup-stacked-{k}-{mode}.svg"), "w").write(lk.lockup_v(k, dk))
    build_index(); build_logos_r1(); build_logos_r2(); build_decisions(); build_decisions2(); build_decisions3(); build_mascot(); build_files(); build_components(); build_native()
    import shutil; shutil.copy(os.path.join(SITE, "icons", "favicon.ico"), os.path.join(SITE, "favicon.ico")); print("built")
