"""Builds the Nursery Panda design site (static HTML) into site/."""
import os, html
import gen_marks as g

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
L = dict(bg="#FFF8EC", surface="#FFFFFF", surface2="#F7EEDB", text="#10231B", muted="#46564E", action="#0F3D2E", onaction="#FFF8EC", line="#E5DAC3")
D = dict(bg="#0A1812", surface="#112A20", surface2="#17362A", text="#FFF8EC", muted="#B4C2B7", action="#B8E04A", onaction="#10231B", line="#24463A")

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
<link rel="stylesheet" href="site.css">
<script>try{{var t=localStorage.getItem('np-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',t)}}catch(e){{}}</script>
</head>
<body>
<header class="bar"><div class="wrap">
  <a class="brand" href="./" aria-label="Nursery Panda design system home">{brand}<span>Nursery Panda design</span></a>
  <nav aria-label="Pages">
    <a href="./"{c1}>Overview</a>
    <a href="logos.html"{c2}>Logo options</a>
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
    return HEAD.format(title=title, brand=mark("a"), c1=cur if page == "home" else "", c2=cur if page == "logos" else "")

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
      <h2>Decision needed: pick the logo</h2>
      <p>Five logo options are on the next page, each on light and dark backgrounds, as a full lockup and as an app icon at 96, 56 and 32 pixels. Every lockup carries the line "by HortiClub". Say which one to keep, or which two to combine.</p>
    </div>
    <a class="btn primary" href="logos.html">Open logo options</a>
  </div>
</div>

<section class="sec"><div class="wrap">
  <h2>Locked decisions</h2>
  <p class="sub">Each entry is final unless you reopen it.</p>
  <ol class="log">
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Voice C, calm expert.</b> <span class="d">Facts first, then the next step. The sample copy below is stricter than the first draft because A and B read as generic.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Colours: Fresh Grove.</b> <span class="d">Forest, sprout, terracotta, cream and ink. The five hex values stay. Light and dark roles are designed together below.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Fonts.</b> <span class="d">Bricolage Grotesque for headings. Inter for body text and buttons.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Light and dark designed together.</b> <span class="d">Every token has a light and a dark value from the start. <span class="tag open">Open</span> Whether dark mode ships at launch.</span></div></li>
    <li><time datetime="2026-12-09">9 Dec</time><div><b>Logo brief.</b> <span class="d">Several real options, shown visually. A "by HortiClub" line in the lockup. The three HortiClub logos are reference only and are not copied.</span></div></li>
  </ol>
</div></section>

<section class="sec"><div class="wrap">
  <h2>Colour</h2>
  <p class="sub">The five brand colours, then the roles they play in each mode. Contrast numbers are computed from the hex values. Body text needs 4.5 or higher.</p>
  <div class="sw5">""" + \
        swatch("Forest", FOREST, CREAM, "Main surfaces and buttons in light mode") + \
        swatch("Sprout", SPROUT, INK, "Highlights, and the main button in dark mode") + \
        swatch("Terracotta", TERRA, INK, "Warm call to action, one per screen") + \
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
      <tr><td><span class="sample" style="background:#0A1812;color:#E2683C">Terracotta on dark page</span></td><td class="n">""" + ratio(TERRA, D["bg"]) + "</td><td>" + verdict(TERRA, D["bg"]) + "</td><td>" + verdict(TERRA, D["bg"], True) + """</td></tr>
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
    open(os.path.join(SITE, "index.html"), "w").write(h)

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

def build_logos():
    h = head("Nursery Panda logo options", "logos")
    h += """<main id="main"><div class="wrap">
  <div class="head">
    <h1>Logo options</h1>
    <p class="lede">Five directions, each with the "by HortiClub" line under the wordmark. The wordmark is Bricolage Grotesque Bold in every option so the marks can be compared fairly. The wordmark styling is a separate decision for later.</p>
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
    open(os.path.join(SITE, "logos.html"), "w").write(h)

if __name__ == "__main__":
    g_main = os.path.join(SITE, "logos"); os.makedirs(g_main, exist_ok=True)
    for k, (n, fn) in g.MARKS.items():
        for mode in ("light", "dark"):
            open(os.path.join(g_main, f"{k}-{n.lower().replace(' ', '-')}-mark-{mode}.svg"), "w").write(g.wrap(fn(mode == "dark")))
    build_index(); build_logos(); print("built")
