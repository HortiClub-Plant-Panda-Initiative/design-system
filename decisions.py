"""Decisions page, batch 1: shape and density, depth, motion, icons, favicon, no-photo tiles, dark mode."""
import json, os, html
import gen_marks2 as m2

HERE = os.path.dirname(os.path.abspath(__file__))
ICONS = json.load(open(os.path.join(HERE, "icons_data.json")))
ICON_ORDER = ["shopping-cart", "search", "heart", "map-pin", "truck", "leaf", "star", "user", "clock", "bell", "house", "store"]

def icon(name, size=24, sw=2, duo=False, cls=""):
    DUO = {"shopping-cart": {1}, "search": {1}, "heart": {0}, "map-pin": {0}, "truck": {0}, "leaf": {0}, "star": {0},
           "user": {1}, "clock": {0}, "bell": {1}, "house": {1}, "store": set()}
    parts = ""
    for i, (tag, a) in enumerate(ICONS[name]):
        at = " ".join(f'{k}="{v}"' for k, v in a.items())
        fill = ' fill="var(--tint)" ' if (duo and i in DUO.get(name, set())) else ""
        parts += f'<{tag} {at}{fill}/>'
    return (f'<svg class="ico {cls}" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{parts}</svg>')

def both(light, dark):
    return f'<span class="only-light">{light}</span><span class="only-dark">{dark}</span>'

# ---------- 1 and 2: mini product UI ----------
def mini_ui(extra=""):
    return f"""<div class="mini {extra}">
  <div class="m-search">{icon("search", 20, 2)}<span>Search plants</span></div>
  <div class="m-chips"><span class="m-chip on">Indoor</span><span class="m-chip">Outdoor</span><span class="m-chip">Pots</span></div>
  <div class="m-card">
    <div class="m-img">{icon("leaf", 40, 1.5)}</div>
    <div class="m-body">
      <b>Monstera deliciosa</b>
      <span class="m-sub">{icon("map-pin", 14, 2)} Sample nursery</span>
      <div class="m-rule"></div>
      <div class="m-row"><strong>Rs 1,200</strong><button class="m-btn" type="button">Add</button></div>
    </div>
  </div>
</div>"""

CHOSEN = {"1C", "2C", "3B", "4B", "5A", "6A", "7A"}  # Junaid, 9 Dec 2026, 12:44 PM PKT

def optcard(label, title, desc, body, rec=False, note=""):
    chosen = label in CHOSEN
    tag = '<span class="tag pick">Chosen</span>' if chosen else ""
    n = f'<p class="desc">{html.escape(note)}</p>' if note else ""
    cls = "optcard chosen" if chosen else "optcard"
    return f'<div class="{cls}"><h3>{label}. {html.escape(title)} {tag}</h3><p class="desc">{html.escape(desc)}</p>{body}{n}</div>'

def section(num, title, plan, intro, cards, cols=3):
    return f'''<section class="opt" id="d{num}"><div class="wrap">
  <div class="opt-head"><h2>{num}. {html.escape(title)}</h2><p>{html.escape(intro)} <span class="plan">Plan step {html.escape(plan)}.</span></p></div>
  <div class="opts c{cols}">{cards}</div>
</div></section>'''

# ---------- 5: favicon and app icon art ----------
def tile(kind):
    if kind == "a":
        seal = m2.seal(False, simple=True).replace("<svg ", '<svg x="9" y="9" width="82" height="82" ', 1)
        bg = '<rect width="100" height="100" rx="22" fill="#FFF8EC"/>'
        return f'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Seal icon">{bg}{seal}</svg>'
    if kind == "b":
        d, body = m2.face(leaf=("#5FB04F", "#1F6B47"), leaf2=("#9ED34F", "#2F8A55"))
        g = uid_bg = "tb"
        defs = d + '<radialGradient id="tbg" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#DDF47F"/><stop offset="1" stop-color="#9CC82E"/></radialGradient>'
        return (f'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Face on sprout tile"><defs>{defs}</defs>'
                f'<rect width="100" height="100" rx="22" fill="url(#tbg)"/><g transform="translate(50 56) scale(.5) translate(-100 -100)">{body}</g></svg>')
    d, body = m2.face(dark_bg=True, leaf=("#D6F27F", "#B8E04A"), leaf2=("#E6F9A0", "#9ED34F"), vein="#0F3D2E", stem="#B8E04A")
    defs = d + '<linearGradient id="tcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B5C45"/><stop offset="1" stop-color="#0A2A20"/></linearGradient>'
    return (f'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Face on forest tile"><defs>{defs}</defs>'
            f'<rect width="100" height="100" rx="22" fill="url(#tcg)"/><g transform="translate(50 56) scale(.5) translate(-100 -100)">{body}</g></svg>')

def icon_set(kind):
    # each size needs its own instance so gradient ids stay unique
    out = f'<div class="fav-row">'
    out += f'<figure><div class="tabmock"><span class="fv" style="width:16px;height:16px">{tile(kind)}</span><span>Nursery Panda</span></div>16 px tab</figure>'
    out += f'<figure><div class="fv" style="width:32px;height:32px">{tile(kind)}</div>32 px</figure>'
    out += f'<figure><div class="fv" style="width:60px;height:60px">{tile(kind)}</div><span class="appname">Nursery Panda</span></figure>'
    out += f'<figure><div class="fv circ" style="width:60px;height:60px">{tile(kind)}</div><span class="appname">Android circle</span></figure>'
    out += '</div>'
    return out

# ---------- 6: no-photo tiles ----------
def ph_a():
    return f'<div class="ph">{both(m2.mascot(False).replace("<svg ", "<svg class=\"phs mas\" ", 1), m2.mascot(True).replace("<svg ", "<svg class=\"phs mas\" ", 1))}</div>'

def ph_b():
    return '''<div class="ph"><svg class="phs line" viewBox="0 0 200 150" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="M100 86 C100 70 100 62 100 56"/><path d="M100 64 C86 66 74 58 70 44 C86 40 99 48 100 64Z"/><path d="M100 60 C113 61 125 54 129 41 C113 38 101 46 100 60Z"/>
<rect x="64" y="86" width="72" height="14" rx="5"/><path d="M70 100 L76 132 Q77 136 82 136 H118 Q123 136 124 132 L130 100"/><path d="M78 118 H122"/></svg></div>'''

def ph_c():
    leaf = '<path d="M0 0 C-5 -5 -5 -12 0 -16 C5 -12 5 -5 0 0Z"/>'
    pat = ('<svg class="phs pat" viewBox="0 0 200 150" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><pattern id="lp" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">'
           f'<g fill="currentColor"><g transform="translate(10 22)">{leaf}</g><g transform="translate(30 38) rotate(180)">{leaf}</g></g></pattern></defs><rect width="200" height="150" fill="url(#lp)"/></svg>')
    return f'<div class="ph">{pat}<span class="mono">N</span></div>'


def badge_tile(name):
    t = tile("a")
    if not name:
        return t
    parts = ""
    for tag, a in ICONS[name]:
        at = " ".join(f'{k}="{v}"' for k, v in a.items())
        parts += f"<{tag} {at}/>"
    badge = ('<circle cx="75" cy="75" r="17" fill="#0F3D2E" stroke="#FFF8EC" stroke-width="3"/>'
             f'<g transform="translate(63.5 63.5) scale(.96)" fill="none" stroke="#B8E04A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{parts}</g>')
    head, _, _ = t.rpartition("</svg>")
    return head + badge + "</svg>"

def app_family():
    figs = ""
    for name, label in ((None, "Nursery Panda"), ("store", "Nursery Panda Vendor"), ("truck", "Nursery Panda Rider")):
        figs += f'<figure><div class="fv" style="width:72px;height:72px">{badge_tile(name)}</div><span class="appname">{label}</span></figure>'
    return f'''<section class="opt" id="d5b"><div class="wrap"><div class="opts c1"><div class="optcard chosen-soft">
  <h3>The three app icons, one family <span class="tag pick">Proposal</span></h3>
  <p class="desc">Customer, vendor and rider are three separate apps. All three use the chosen seal, so the brand is the same everywhere. The vendor and rider apps add a small badge in the corner, so a person who has two of them on one phone can tell them apart at a glance. The rider app is the launch app. Customer and vendor apps come later in the plan.</p>
  <div class="fav-row">{figs}</div>
  <p class="desc">Nothing to pick unless you want a change. This becomes the app icon set in step 2.3.</p>
</div></div></div></section>'''

def page():
    h = '<main id="main"><div class="wrap"><div class="head">'
    h += '<h1>Decisions, batch 1</h1>'
    h += '<p class="lede"><b>Answered on 9 Dec: 1C, 2C, 3B, 4B, 5A, 6A, 7A.</b> The chosen option in each group is marked. The other options stay on this page as the record. The three app icons under decision 5 are a small follow-up proposal.</p></div></div>'

    # 1 shape and density
    c = ""
    c += optcard("1A", "Soft and roomy", "Large corners, chunky 52 px controls, generous space. Friendly, matches the round panda and the soft forms of Bricolage.", mini_ui("s-a"), rec=True)
    c += optcard("1B", "Pill and lively", "Fully rounded buttons, inputs and chips, 48 px controls. The look most delivery apps use, including Foodpanda.", mini_ui("s-b"))
    c += optcard("1C", "Crisp and compact", "Small corners, 44 px controls, tighter space. More products on screen, a more businesslike feel.", mini_ui("s-c"))
    h += section(1, "Shape and density", "2.6", "How rounded and how roomy buttons, fields, chips and cards are. This sets the radius scale, control heights and spacing steps.", c)

    # 2 depth
    c = ""
    c += optcard("2A", "Flat and outlined", "A 1.5 px border and no shadows. Clean, prints well, works the same in light and dark.", mini_ui("s-a d-a"))
    c += optcard("2B", "Soft shadows", "Layered soft shadows with a faint border. Cards lift off the page. In dark mode the border carries the edge and the shadow gets stronger.", mini_ui("s-a d-b"), rec=True)
    c += optcard("2C", "Sticker", "A 2 px dark border and a hard offset shadow. The most distinctive, also the most playful.", mini_ui("s-a d-c"))
    h += section(2, "Depth, borders and dividers", "2.6", "How cards, sheets and dividers separate from the page. This sets the shadow scale, border weights and divider style.", c)

    # 3 motion
    def motion(cls):
        return f'''<div class="mo {cls}"><div class="mo-card lift"><div class="mo-img">{icon("leaf", 28, 1.6)}</div><div><b>Monstera</b><span class="m-sub">Rs 1,200</span></div>
<button class="btnx" type="button" data-add><span class="l1">Add</span><span class="l2"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> Added</span><svg class="sprout" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6Z"/><path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5Z"/></svg></button></div>
<div class="skel s1"></div><div class="skel s2"></div></div>'''
    c = ""
    c += optcard("3A", "Calm", "150 to 200 ms, ease-out, small movements. Press feedback, quiet fades.", motion("calm"), rec=False, note="Tap Add, hover the card, watch the loading bars.")
    c += optcard("3B", "Lively", "200 to 350 ms with a springy overshoot. Buttons squish when pressed, Add pops and grows a sprout, cards lift. The mascot reacts on key screens.", motion("lively"), rec=True, note="My pick for customer web and app. Vendor and admin portals use 3A so staff are not slowed down.")
    c += optcard("3C", "Minimal", "90 ms fades only. No movement at all. Fastest, least delight.", motion("minimal"))
    h += section(3, "Motion and effects", "2.6", "How things move: presses, confirmations, hover lifts and loading states. People who set reduced motion in their system get 3C automatically.", c)

    # 4 icons
    def icon_grid(sw, duo):
        return '<div class="icons-grid">' + "".join(icon(n, 28, sw, duo) for n in ICON_ORDER) + '</div>'
    c = ""
    c += optcard("4A", "Outline, thin", "1.5 px line. Light and elegant, closer to a boutique.", icon_grid(1.5, False))
    c += optcard("4B", "Outline, regular", "2 px line, rounded ends. Clear on small phones and in bright sun. Lucide, which is already used in the apps.", icon_grid(2, False), rec=True)
    c += optcard("4C", "Duotone", "2 px line with a soft sprout tint inside closed shapes. More character, a little busier.", icon_grid(2, True))
    h += section(4, "Icon style", "2.7", "One icon family for every app. The sample uses the Lucide set, ISC licence.", c)

    # 5 favicon
    c = ""
    c += optcard("5A", "Seal", "The round emblem on a cream tile. Same mark as the logo, so it is the easiest to recognise.", icon_set("a"), rec=True)
    c += optcard("5B", "Face on sprout", "The panda face on a sprout-green tile with forest leaves. Bright and friendly.", icon_set("b"))
    c += optcard("5C", "Face on forest", "The panda face on a deep forest tile with sprout leaves. The strongest contrast on a home screen.", icon_set("c"), note="Closest in idea to Foodpanda's flat panda face, so people may read it as a copy.")
    h += section(5, "Favicon and app icon", "2.3", "Two different things. The favicon is the small icon in a browser tab for the customer and vendor websites. The app icon is the home-screen icon of each mobile app. Shown at 16 px, 32 px and 60 px, plus the Android round mask.", c)
    h += app_family()

    # 6 placeholder
    c = ""
    c += optcard("6A", "Mascot", "The panda in the pot on a soft tint. Warmest, and it keeps the brand on every empty photo.", ph_a() + '<p class="phcap">Photo coming soon</p>', rec=True)
    c += optcard("6B", "Pot line drawing", "A single-line pot and sprout. Quiet, so real photos stand out next to it.", ph_b() + '<p class="phcap">Photo coming soon</p>')
    c += optcard("6C", "Leaf pattern and letter", "A leaf pattern with the first letter of the nursery. Each nursery looks different with no photo.", ph_c() + '<p class="phcap">Photo coming soon</p>')
    h += section(6, "Tile when a nursery or plant has no photo", "2.7, rule D11", "A designed placeholder instead of a blank grey box, used until the vendor uploads a photo.", c)

    # 7 dark launch
    c = ""
    c += optcard("7A", "Both modes at launch", "Light and dark ship together. Every screen is checked twice, which adds testing time to each phase.", "")
    c += optcard("7B", "Light at launch, dark right after", "Every token already has a dark value, so dark mode is switched on after launch with a short test pass.", "", rec=True)
    h += section(7, "Does dark mode ship at launch?", "2.1, rule D10", "Both modes are designed either way. This decides when customers get the dark one.", c, cols=2)

    h += """<section class="opt"><div class="wrap"><div class="rec"><h2>What comes next</h2>
<p>Your answers lock steps 2.3 (favicon), 2.6 and 2.7 in the plan. Without needing a pick from you, the next page shows my drafts of the colour scales with their contrast checks (2.4), the type scale (2.5), the spacing scale and the component list (2.10 to 2.12) for you to approve or change.</p></div></div></section>
</main>"""
    return h

EXTRA_JS = """<script>
document.querySelectorAll('[data-add]').forEach(function(b){b.addEventListener('click',function(){b.classList.remove('added');void b.offsetWidth;b.classList.add('added');clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove('added')},2200)})});
</script>"""
