"""Decisions page, batch 2. Every demo is built on the locked batch 1 tokens (1C crisp, 2C sticker, 3B lively)."""
import json, os, html
import gen_marks2 as m2

HERE = os.path.dirname(os.path.abspath(__file__))
ICONS = json.load(open(os.path.join(HERE, "icons_all.json")))

# icons drawn for this product, same 24 px grid and 2 px round stroke as Lucide
CUSTOM = {
    "pot": [("rect", dict(x="4", y="9", width="16", height="4", rx="1")),
            ("path", dict(d="M6 13l1 6a2 2 0 0 0 2 1.7h6a2 2 0 0 0 2-1.7l1-6")),
            ("path", dict(d="M12 9V6")),
            ("path", dict(d="M12 7c0-2.2-1.8-3.4-4-3.4 0 2.2 1.8 3.4 4 3.4z")),
            ("path", dict(d="M12 6c0-1.8 1.6-3 3.6-3 0 1.8-1.6 3-3.6 3z"))],
    "watering-can": [("path", dict(d="M4 10h10v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z")),
                     ("path", dict(d="M14 14l6-5")),
                     ("path", dict(d="M19 6l3 3")),
                     ("path", dict(d="M4 13H3.5a2.5 2.5 0 0 1 0-5H9")),
                     ("path", dict(d="M9 10V8"))],
    "soil-bag": [("path", dict(d="M7 3h10l1.5 4v13a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V7z")),
                 ("path", dict(d="M5.5 7h13")),
                 ("path", dict(d="M9 13h.01M12 17h.01M15 13h.01"))],
    "greenhouse": [("path", dict(d="M3 20V10l9-6 9 6v10z")),
                   ("path", dict(d="M3 20h18")),
                   ("path", dict(d="M12 4v16")),
                   ("path", dict(d="M3 14h18"))],
}

def esc(s): return html.escape(s)

def I(name, size=20, sw=2, cls="", fill="none"):
    node = CUSTOM.get(name) or ICONS[name]
    parts = "".join("<%s %s/>" % (t, " ".join('%s="%s"' % (k, v) for k, v in a.items())) for t, a in node)
    return (f'<svg class="ic {cls}" width="{size}" height="{size}" viewBox="0 0 24 24" fill="{fill}" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{parts}</svg>')

# ---------- colour maths ----------
def lum(h):
    h = h.lstrip("#"); r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def cr(a, b):
    la, lb = lum(a), lum(b)
    if la < lb: la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)

def rt(a, b): return f"{cr(a, b):.2f}:1"

FOREST, SPROUT, TERRA, CREAM, INK, DEEP = "#0F3D2E", "#B8E04A", "#E2683C", "#FFF8EC", "#10231B", "#BA4C22"

# ---------- page helpers ----------
# Junaid's answers, 9 Dec 2026, 2:18 pm PKT. Value = his note, if any.
CHOSEN2 = {
    "8A": "", "9B": "Standard colours, not my pick.",
    "10A": "",
    "11B": "You could not tell the three apart, so my pick stands. They differ only in the shadow colour.",
    "12B": "", "13C": "International-tier feel, like a global marketplace rather than a local shop.",
    "14B": "", "15C": "Fill sweep, not my pick.", "16A": "", "17B": "Hard shadow, not my pick. Fields in decision 18 use the same focus, so the two match.",
    "18A": "", "19C": "Tiles for choices, not my pick. The checkbox tick was nearly invisible; fixed in all three options.",
    "20B": "", "21B": "Sheets on phones, a centred dialog on computers.", "22B": "",
    "23A": "Skeleton loaders. The growing sprout stays only on the app start screen (my call).",
    "24A": "Button changes, not my pick.", "25A": "", "26C": "", "27B": "", "28A": "", "29A": "",
    "30D": "Not A, B or C. Like the Nurseries store: a size picker built into the card, with Add to cart.",
    "31C": "Five leaves, not my pick.", "32B": "Sticker label, not my pick.", "33C": "", "34A": "",
    "35B": "Plus a city picker, in the spirit of Foodpanda. Options are in follow-up F2.",
    "36C": "", "37A": "", "38A": "", "39B": "", "40C": "", "41C": "Cart in the middle, not my pick.",
    "42C": "", "43C": "", "44B": "Light first, not my pick.", "45A": "",
}

def opt(label, title, desc, body, rec=False, note=""):
    ch = label in CHOSEN2
    if ch:
        tag = '<span class="tag pick">Chosen</span>'
    elif rec:
        tag = '<span class="tag was">My pick</span>'
    else:
        tag = ""
    n = f'<p class="desc onote">{esc(note)}</p>' if note else ""
    yn = f'<p class="desc ynote"><b>Your note.</b> {esc(CHOSEN2[label])}</p>' if ch and CHOSEN2[label] else ""
    return f'<div class="optcard{" chosen" if ch else ""}"><h3>{label}. {esc(title)} {tag}</h3><p class="desc">{esc(desc)}</p>{body}{n}{yn}</div>'

def approved(sec, note=""):
    sec = sec.replace("</h2>", ' <span class="tag pick">Approved</span></h2>', 1)
    if note:
        sec = sec.replace("</p></div>", f'</p><p class="ynote"><b>Your note.</b> {esc(note)}</p></div>', 1)
    return sec

def grp(num, title, step, intro, cards, cols=3, why=""):
    w = f' <span class="plan">{esc(why)}</span>' if why else ""
    return (f'<section class="opt" id="d{num}"><div class="wrap"><div class="opt-head"><h2>{num}. {esc(title)}</h2>'
            f'<p>{esc(intro)} <span class="plan">Plan step {esc(step)}.</span>{w}</p></div><div class="opts c{cols}">{cards}</div></div></section>')

def stage(inner, cls="", force=None, extra=""):
    f = f' data-force="{force}"' if force else ""
    return f'<div class="stage k {cls}"{f}{extra}>{inner}</div>'

def both2(light, dark):
    return f'<span class="only-light">{light}</span><span class="only-dark">{dark}</span>'

def mascot_for(mode):
    return m2.mascot(mode == "dark")

# ===================================================================
# PART 1: colour, type, language
# ===================================================================
def d8():
    def col(small, btn_bg, btn_fg, label_small, label_btn):
        return (f'<div class="stage k pg" data-force="light" style="gap:14px">'
                f'<div style="font:800 28px/1.05 var(--font-head);color:{TERRA}">Order by 5 pm</div>'
                f'<div class="ratio">Large heading, terracotta: {rt(TERRA, CREAM)}. Passes for large text only.</div>'
                f'<div style="font-size:14px;font-weight:600;color:{small}">Same-day delivery in your area</div>'
                f'<div class="ratio">{label_small}</div>'
                f'<div><span class="kb" style="background:{btn_bg};color:{btn_fg};border-color:{INK};box-shadow:3px 3px 0 {INK}">Place order</span></div>'
                f'<div class="ratio">{label_btn}</div></div>')
    a = col(DEEP, DEEP, CREAM, f"Small text in deep terracotta #BA4C22: {rt(DEEP, CREAM)}. Passes.", f"Cream label on #BA4C22: {rt(CREAM, DEEP)}. Passes.")
    b = col(FOREST, TERRA, INK, f"Small text falls back to forest: {rt(FOREST, CREAM)}. Passes.", f"Ink label on #E2683C: {rt(INK, TERRA)}. Passes.")
    return grp(8, "A deeper terracotta for small text", "2.4",
               "The brand terracotta fails as small text on cream. This decides whether we add one deeper shade or live without it. Light mode only, as decided.",
               opt("8A", "Add #BA4C22", "One extra shade for small text and for buttons with a cream label. The brand terracotta stays for large type and ink-label buttons.", a, rec=True,
                   note="Gives the warm colour a second job: prices, deadlines and small warnings can be warm and still readable.")
               + opt("8B", "Keep one terracotta", "No second shade. Small text is forest or ink, terracotta appears only on large type and on buttons with ink labels.", b,
                     note="Simpler token list, but warm accents are limited to big or button-sized spots."), 2)

SEM = {
    "a": {"light": dict(ok=("#1F7A4D", "#E3F3EA"), wn=("#8A5A00", "#FBEFD0"), er=("#B3261E", "#FBE4E1"), inf=("#1C6285", "#E0EEF5")),
          "dark": dict(ok=("#6FD79A", "#17402E"), wn=("#F0C260", "#443410"), er=("#FF9A90", "#4A1D1A"), inf=("#7CC4E8", "#143A4E"))},
    "b": {"light": dict(ok=("#15803D", "#DCFCE7"), wn=("#A16207", "#FEF9C3"), er=("#C62828", "#FEE2E2"), inf=("#1D4ED8", "#DBEAFE")),
          "dark": dict(ok=("#4ADE80", "#12351F"), wn=("#FACC15", "#3F3410"), er=("#F87171", "#481C1C"), inf=("#60A5FA", "#14284F"))},
}
SEM_MSG = dict(ok=("circle-check", "Order placed", "A rider picks it up soon."), wn=("triangle-alert", "Delivery is slower today", "Expect about 60 min."),
               er=("circle-alert", "Address not saved", "Add a house number and try again."), inf=("info", "Delivers to Madina Town", "And nearby areas."))

def sem_style(pal):
    s = ""
    for k, (c, t) in pal.items():
        s += f"--{k}:{c};--{k}-t:{t};"
    return s

def sem_stage(key, mode):
    pal = SEM[key][mode]; tx = INK if mode == "light" else CREAM
    rows = ""
    for k in ("ok", "wn", "er", "inf"):
        c, t = pal[k]; ic, h, s = SEM_MSG[k]
        rows += (f'<div class="alert" style="--c:{c};--t:{t};--tx:{tx}">{I(ic, 18)}<div><b>{h}</b><small>{s}</small></div></div>')
    worst = min(cr(c, t) for c, t in pal.values())
    return (f'<div class="stage k pg" data-force="{mode}" style="gap:8px"><div class="lbl">{"Light" if mode == "light" else "Dark"} mode</div>{rows}'
            f'<div class="ratio">Status colour on its tint, lowest of four: {worst:.2f}:1</div></div>')

def d9():
    a = sem_stage("a", "light") + sem_stage("a", "dark")
    b = sem_stage("b", "light") + sem_stage("b", "dark")
    return grp(9, "Status colours", "2.4",
               "Success, warning, danger and info need their own colours. Danger must never look like the terracotta call to action, so it is a true red in both options.",
               opt("9A", "Earthy", "Muted green, amber, brick red and teal blue. Sits quietly next to forest and cream.", a, rec=True,
                   note="Lower saturation, so a danger message does not shout louder than the page.")
               + opt("9B", "Standard", "Brighter green, yellow, red and blue, the colours people expect on any app.", b,
                     note="Instantly familiar, but louder and further from the brand."), 2)

NEUTRALS = {
    "a": ("Green-tinted", ["#F4F7F3", "#E6ECE7", "#CFD9D2", "#93A59A", "#56685E", "#25362D"]),
    "b": ("Warm stone", ["#F7F4EC", "#ECE6D8", "#D9D0BC", "#9E9580", "#6B6354", "#38332A"]),
    "c": ("Cool grey", ["#F4F6F7", "#E6E9EC", "#CED3D8", "#8D959D", "#5C646C", "#2B3137"]),
}

def d10():
    cards = ""
    for key, rec in (("a", True), ("b", False), ("c", False)):
        name, r = NEUTRALS[key]
        sw = '<div class="sw-row">' + "".join(f'<i style="background:{c}"></i>' for c in r) + "</div>"
        demo = (f'<div class="stage k pg" data-force="light" style="gap:10px"><div style="padding:12px;border:2px solid {r[2]};border-radius:12px;background:#fff;display:grid;gap:8px">'
                f'<b style="font-family:var(--font-head);font-size:1.0625rem">Monstera deliciosa</b>'
                f'<span style="color:{r[4]};font-size:.875rem">Muted text, {rt(r[4], "#FFFFFF")} on white</span>'
                f'<div style="border-top:1px solid {r[1]}"></div>'
                f'<div style="background:{r[0]};border:2px solid {r[2]};border-radius:8px;min-height:40px;display:flex;align-items:center;padding:0 12px;color:{r[3]};font-size:.9375rem">Search plants</div>'
                f'<span style="align-self:start;background:{r[1]};color:{r[5]};border-radius:6px;padding:4px 10px;font-size:.8125rem;font-weight:600">Indoor</span></div></div>')
        notes = {"a": "Shares its hue with ink and forest, and the same family works in dark mode.",
                 "b": "Matches the cream page best in light mode. In dark mode it needs its own brownish family.",
                 "c": "Neutral and familiar, but sits cold against cream and green."}
        cards += opt(f"10{key.upper()}", name, "Borders, quiet text, field fills and dividers.", sw + demo, rec=rec, note=notes[key])
    return grp(10, "Greys for borders, quiet text and fills", "2.4",
               "Every app uses greys all day. Their tint decides whether the product feels warm, fresh or neutral. Swatches run from lightest to darkest.", cards)

def d11():
    def dk(cls, title, desc, rec=False, note=""):
        inner = (f'<div class="stage k pg {cls}" data-force="dark" style="gap:14px;padding:20px">'
                 f'<div class="kc" style="padding:14px;display:grid;gap:10px"><b style="font:700 1.0625rem var(--font-head)">Monstera deliciosa</b><span class="sm">Sample nursery, Madina Town</span>'
                 f'<div style="display:flex;justify-content:space-between;align-items:center"><span class="kprice">PKR 1,200</span><span class="kb sm">Add</span></div></div>'
                 f'<input class="ki" placeholder="Search plants" aria-label="Search plants"></div>')
        return opt(title[:3], title[5:], desc, inner, rec=rec, note=note)
    return grp(11, "Sticker borders and shadows in dark mode", "2.6",
               "The sticker look needs a hard shadow. On a near-black page a black shadow disappears, so dark mode needs a rule. Terracotta is not used here.",
               dk("dk-a", "11A. Mirror of light", "Cream border and a cream hard shadow. The same drawing as light mode, inverted.", note="Strongest outlines, the starkest look.")
               + dk("dk-b", "11B. Cream border, sprout shadow", "Cream border with the shadow in sprout, the dark-mode action colour. Ties dark mode to the brand.", rec=True, note="Playful and clearly Nursery Panda.")
               + dk("dk-c", "11C. Soft outline", "A cream border at 70% and a dark-green shadow. Quietest, closest to ordinary dark UI.", note="Calmest, but the sticker character is mostly gone."))

TS = {
    "a": ("Compact", dict(d=(34, 40), h1=(26, 30), h2=(21, 24), h3=18, b=16, s=14, c=12)),
    "b": ("Balanced", dict(d=(40, 52), h1=(30, 36), h2=(24, 28), h3=20, b=16, s=14, c=12)),
    "c": ("Large", dict(d=(48, 64), h1=(36, 44), h2=(28, 32), h3=22, b=17, s=15, c=13)),
}

def d12():
    cards = ""
    for key, rec in (("a", False), ("b", True), ("c", False)):
        name, t = TS[key]
        rows = ""
        def row(lbl, size, sample, fam="var(--font-head)", w=700, lh="1.1"):
            return (f'<div style="display:grid;gap:2px"><span class="lbl">{lbl}</span><span style="font:{w} {size}px/{lh} {fam};letter-spacing:-.01em;overflow-wrap:anywhere">{sample}</span></div>')
        rows += row(f"Display {t['d'][0]} px, {t['d'][1]} px on desktop", t["d"][0], "Plants near you", w=800)
        rows += row(f"Heading 1, {t['h1'][0]} px", t["h1"][0], "Monstera deliciosa")
        rows += row(f"Heading 2, {t['h2'][0]} px", t["h2"][0], "Care and light")
        rows += row(f"Heading 3, {t['h3']} px", t["h3"], "Sample nursery")
        rows += row(f"Body {t['b']} px", t["b"], "Water once the top 3 cm of soil is dry. Keep it out of direct afternoon sun.", fam="var(--font-body)", w=400, lh="1.5")
        rows += row(f"Small {t['s']} px and caption {t['c']} px", t["s"], f'Delivery in 35 min <span style="font-size:{t["c"]}px;color:var(--muted)">Updated just now</span>', fam="var(--font-body)", w=500)
        cards += opt(f"12{key.upper()}", name, {"a": "Steps of about 1.15. More on screen, quieter headings.", "b": "Steps of about 1.2. Clear hierarchy, still dense enough for shopping.", "c": "Steps of about 1.25. Big and easy to read, fewer products per screen."}[key],
                     stage(rows, "pg", extra=' style="gap:12px"'), rec=rec)
    return grp(12, "Type scale", "2.5", "How big headings and text are on a phone. Bricolage Grotesque for headings and Inter for text in every option. Sizes shown are the phone sizes. Body text never drops below 16 px in any option.", cards)

def d13():
    def price(fmt, label):
        return (f'<div class="stage k pg" style="gap:8px"><span class="lbl">Monstera, 6 in pot</span><div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">'
                f'<span style="font:800 28px/1 var(--font-head);font-variant-numeric:tabular-nums">{fmt.format("1,200")}</span>'
                f'<s style="color:var(--muted);font-variant-numeric:tabular-nums">{fmt.format("1,500")}</s></div>'
                f'<span class="sm">Total in cart: <b>{fmt.format("3,450")}</b></span></div>')
    return grp(13, "How prices are written", "2.5", "One format everywhere: no decimals, comma for thousands, numerals that line up in columns.",
               opt("13A", "Rs 1,200", "Short and clean. No full stop.", price("Rs {}", ""), rec=True, note="Reads fastest on small cards and in tables.")
               + opt("13B", "Rs. 1,200", "With the full stop, as many shops in Pakistan write it.", price("Rs. {}", ""), note="Familiar, slightly busier.")
               + opt("13C", "PKR 1,200", "The international currency code.", price("PKR {}", ""), note="Formal and unambiguous, longer on every price."))

def d14():
    def txt(items):
        return '<ul class="sm" style="margin:0;padding-left:18px;display:grid;gap:4px">' + "".join(f"<li>{esc(i)}</li>" for i in items) + "</ul>"
    return grp(14, "Languages at launch", "2.5",
               "Every layout is built so Urdu and right-to-left can be added later. This decides what ships first.",
               opt("14A", "English only", "Urdu comes after launch.", txt(["Fastest to ship", "No translation to check", "Riders and some vendors read English labels"]), note="Layouts stay Urdu-ready either way.")
               + opt("14B", "English, plus Urdu in the rider app", "The rider app is the launch app and its screens are short: accept, picked up, delivered, call.", txt(["About 60 short strings to translate", "One Urdu font to add (Noto Nastaliq Urdu, free licence)", "You review the wording", "Customer and vendor stay English"]), rec=True,
                     note="Riders on a bike read short words fast. This is the cheapest Urdu with the most benefit.")
               + opt("14C", "English and Urdu everywhere", "Customer, vendor, admin and rider apps all switch language.", txt(["Hundreds of strings and every error message", "Right-to-left checked on every screen", "Plant names and descriptions need both languages", "Adds weeks to Phases 3 and 4"]), note="Largest reach, largest cost. Better as its own phase."))

# ===================================================================
# PART 2: interaction feel
# ===================================================================
def card_demo(extra=""):
    return (f'<div class="kc"{extra}><div class="kimg" style="height:90px">{I("leaf", 40, 1.6)}</div>'
            f'<div class="kcb"><b>Monstera</b><span class="sm">Sample nursery</span><span class="kprice">PKR 1,200</span></div></div>')

def d15():
    def btns(cls):
        return stage(f'<div class="stage plain {cls}" style="gap:14px"><div style="display:flex;gap:14px;flex-wrap:wrap;padding:6px"><button class="kb" type="button">Add to cart</button><button class="kb sec" type="button">Details</button></div>'
                     f'<div class="lbl">Hover, press and hold it. Tab to it too.</div></div>', "")
    return grp(15, "Button hover and press", "2.6",
               "How a button answers a finger or a cursor. All three use the lively spring you chose.",
               opt("15A", "Push into the shadow", "Hover lifts it a little. Press pushes it flat into its shadow, like a physical key.", btns("bp-a"), rec=True, note="Most sticker-like. The press is felt even without sound or haptics.")
               + opt("15B", "Squish", "Hover floats it up. Press squashes it to 93%.", btns("bp-b"), note="Soft and bouncy. The shadow stays put.")
               + opt("15C", "Fill sweep", "Hover sweeps a sprout fill across from the left. Press shrinks it slightly.", btns("bp-c"), note="Draws the eye, but moves more on a page full of buttons."))

def d16():
    def cards(cls):
        return stage(f'<div class="{cls}" style="display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:4px 6px 10px 4px">{card_demo()}{card_demo()}</div><div class="lbl">Hover a card.</div>')
    return grp(16, "Card hover", "2.6", "What a card does when a cursor is over it. Touch screens skip hover and use the press state instead.",
               opt("16A", "Lift", "The card moves up and left and its shadow grows from 4 to 8 px.", cards("ch-a"), rec=True, note="Clearest sign that a card is tappable.")
               + opt("16B", "Colour shift", "The card stays put. Its border and shadow turn to the action colour.", cards("ch-b"), note="Quiet. Works well in long lists.")
               + opt("16C", "Photo reacts", "The card stays put. The picture grows slightly and the name is underlined.", cards("ch-c"), note="Playful on a plant grid, less clear on text cards."))

def d17():
    def fo(cls):
        return stage(f'<div class="fo {cls}" style="display:grid;gap:14px;padding:8px"><input class="ki" placeholder="Click or tab into me" aria-label="Sample field">'
                     f'<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><button class="kb" type="button">Place order</button><a class="link" href="#d17" onclick="return false">Sign in</a></div>'
                     f'<div class="lbl">Press Tab to move through them.</div></div>')
    return grp(17, "Focus ring", "2.6", "The outline that shows where the keyboard is. Every clickable thing uses the same one, in forest on light and sprout on dark. It always passes the 3:1 contrast rule.",
               opt("17A", "Ring", "A 3 px line with a 3 px gap around the element.", fo("fo-a"), rec=True, note="The standard shape. Nobody has to learn it.")
               + opt("17B", "Hard shadow", "The element nudges up-left and gets a hard offset shadow in the focus colour. Links get the ring.", fo("fo-b"), note="Fits the sticker look, but marks only two sides.")
               + opt("17C", "Double ring", "A thin page-colour gap and then a 3 px ring.", fo("fo-c"), note="Reads on any background, including photos."))

def d18():
    def fld(cls):
        return stage(f'<div class="{cls}" style="display:grid;gap:14px"><div class="kf"><label for="m{cls}">Mobile number</label><input class="ki" id="m{cls}" placeholder="03XX XXXXXXX" inputmode="tel">'
                     f'<span class="help">We call this number when the rider arrives.</span></div>'
                     f'<div class="kf err"><label for="a{cls}">House number</label><input class="ki" id="a{cls}" value="" placeholder="e.g. 12-B" aria-invalid="true">'
                     f'<span class="help">{I("circle-alert", 16)}Enter your house number so the rider can find you.</span></div></div>', "pg")
    return grp(18, "Form fields", "2.10", "How inputs look when empty, focused and in error. The error message says what is wrong and what to do.",
               opt("18A", "Sticker box", "A 2 px dark border. Focus adds a hard shadow in the action colour. The label sits above.", fld("fa"), rec=True, note="Same family as buttons and cards.")
               + opt("18B", "Flat box", "A 2 px grey border that turns to the action colour with a soft ring on focus.", fld("fb"), note="Calmer. Reads more like a standard form.")
               + opt("18C", "Filled, floating label", "A filled field with a bottom bar. The label moves up when you type.", fld("fc"), note="Compact, but the moving label is harder to read at a glance."))

def d19():
    def sc(cls, kind="std"):
        return stage(f'<div class="sc {cls}"><label><input type="checkbox" checked> Leave at the gate</label><label><input type="checkbox"> Call before arriving</label>'
                     f'<label><input type="radio" name="p{cls}" checked> Cash on delivery</label><label><input type="radio" name="p{cls}"> Pay at pickup</label>'
                     f'<label><input type="checkbox" role="switch" checked aria-label="Order updates"> Order updates</label></div>', "pg")
    tiles = stage('<div class="tiles2"><label class="tile2"><input type="radio" name="slot" checked><b>Today</b><small>by 6 pm</small><span class="tick">' + I("check", 16, 3) + '</span></label>'
                  '<label class="tile2"><input type="radio" name="slot"><b>Tomorrow</b><small>10 am to 2 pm</small><span class="tick">' + I("check", 16, 3) + '</span></label></div>'
                  '<div class="sc sc-a" style="margin-top:6px"><label><input type="checkbox"> Leave at the gate</label><label><input type="checkbox" role="switch" aria-label="Order updates" checked> Order updates</label></div>', "pg")
    return grp(19, "Checkbox, radio and switch", "2.10", "Small controls people tap constantly. Click them to feel the press.",
               opt("19A", "Sticker squares", "Square checkbox, round radio, and a rectangular switch with a square thumb. All with the 2 px border.", sc("sc-a"), rec=True, note="Consistent with buttons and fields.")
               + opt("19B", "Soft classic", "Rounded checkbox, round radio and the usual pill switch.", sc("sc-b"), note="What most apps use, so nothing to learn.")
               + opt("19C", "Tiles for choices", "Big tappable tiles for delivery slot and payment, plain sticker controls for small yes or no.", tiles, note="Best for choices that matter. Tiles take more room."))

# ---- 20 menus ----
def menu_panel(items, checked=1):
    out = ""
    for i, it in enumerate(items):
        out += f'<button class="mi" role="menuitemradio" aria-checked="{"true" if i == checked else "false"}" data-v="{esc(it)}"><span>{esc(it)}</span>{I("check", 18, 2.6)}</button>'
    return out

SORT = ["Nearest first", "Fastest delivery", "Top rated", "Price, low to high"]

def menu_demo(inner_extra=""):
    return (f'<div class="menu-wrap" data-menu><button class="kb sec" type="button" data-menu-btn aria-haspopup="true" aria-expanded="false">Sort: <span data-menu-label>Fastest delivery</span> {I("chevron-down", 18)}</button>'
            f'<div class="menu" role="menu">{menu_panel(SORT)}</div></div>')

def d20():
    a = stage(menu_demo() + '<div style="height:210px"></div><div class="lbl">Click the button. Escape closes it.</div>')
    sheet = ('<div class="frame short" style="max-width:230px"><div class="fbar">Sort</div><div class="fbody"><div class="line"></div><div class="line w2"></div><button class="kb sec sm" type="button" data-open>Sort: Fastest ' + I("chevron-down", 16) + '</button></div>'
             '<div class="scrim"></div><div class="dlg sheet"><div class="grab"></div><b style="font:700 1rem var(--font-head)">Sort by</b><div style="display:grid;gap:2px">' + menu_panel(SORT[:3]).replace('class="mi"', 'class="mi" data-close') + '</div></div></div>')
    b = stage(menu_demo() + '<div style="height:170px"></div><div class="lbl">Desktop: a panel, as above. Phone: a sheet from the bottom, tap the small button.</div>' + sheet)
    c = stage('<label class="kl lbl" for="ns">Sort by</label><select class="ksel" id="ns"><option>Nearest first</option><option selected>Fastest delivery</option><option>Top rated</option><option>Price, low to high</option></select>'
              '<div class="lbl">A real select. Phones show their own picker.</div>')
    return grp(20, "Dropdowns and selects", "2.10", "How a list of choices opens: sort, area, quantity. Same question for every menu in the apps.",
               opt("20A", "Panel everywhere", "A sticker panel under the button, on every screen size.", a, note="One design to build. On a phone a floating panel can sit under the thumb.")
               + opt("20B", "Panel on desktop, sheet on phones", "Computers get the panel. Phones get a sheet that slides up, with big rows.", b, rec=True, note="Easiest to tap on a phone. Two layouts, one set of items.")
               + opt("20C", "The phone's own picker", "A plain select styled to match. Phones open their native picker.", c, note="Fewest bugs and best for screen readers. Least branded."))

# ---- 21 dialogs ----
def dlg_frame(kind):
    body = ('<h4>Remove Monstera?</h4><p>It leaves your cart. You can add it again from the nursery page.</p>'
            '<div class="acts"><button class="kb sm" type="button" data-close>Remove</button><button class="kb sec sm" type="button" data-close>Keep it</button></div>')
    if kind == "center":
        d = f'<div class="dlg center">{body}</div>'
    elif kind == "sheet":
        d = f'<div class="dlg sheet"><div class="grab"></div>{body}</div>'
    else:
        d = f'<div class="dlg full"><button class="iconbtn x" type="button" data-close aria-label="Close">{I("x", 20)}</button>{body}</div>'
    return (f'<div class="frame"><div class="fbar">Cart <span class="sm">1 item</span></div><div class="fbody"><div class="kc" style="padding:12px;display:grid;gap:6px"><b>Monstera</b><span class="sm">PKR 1,200</span></div>'
            f'<button class="kb sec sm" type="button" data-open style="justify-self:start">{I("trash", 16)} Remove</button><div class="line"></div><div class="line w2"></div></div><div class="scrim"></div>{d}</div>')

def d21():
    return grp(21, "Dialogs and sheets", "2.10", "How a question or short form appears on top of the page. Click Remove in each phone to see it open. On a computer, all three become a centred dialog.",
               opt("21A", "Centred dialog everywhere", "A sticker dialog in the middle, popping in with a spring.", stage(dlg_frame("center")), note="One pattern. A dialog on a small phone can feel cramped.")
               + opt("21B", "Sheet on phones", "On phones the question slides up from the bottom and sits under the thumb.", stage(dlg_frame("sheet")), rec=True, note="Easiest to reach. Computers still get the centred dialog.")
               + opt("21C", "Full screen on phones", "On phones it takes the whole screen with a close button at the top left.", stage(dlg_frame("full")), note="Room for long forms like adding an address. Heavy for a yes or no."))

# ---- 22 toasts ----
def toast_frame(kind):
    t = {"top": '<div class="toast top" role="status"><span>Monstera removed</span><button class="undo" type="button" data-toast-close>Undo</button></div>',
         "bot": '<div class="toast bot" role="status"><span>Monstera removed</span><button class="undo" type="button" data-toast-close>Undo</button></div>',
         "inl": ''}[kind]
    bn = '<div class="bnr" role="status">' + I("circle-check", 18) + '<span style="flex:1">Monstera removed from cart.</span><button class="undo" type="button" data-toast-close style="border:0;background:transparent;font:700 .875rem var(--font-body);text-decoration:underline;cursor:pointer;color:inherit">Undo</button></div>' if kind == "inl" else ""
    return (f'<div class="frame short"><div class="fbar">Cart</div>{bn}<div class="fbody"><div class="kc" style="padding:12px;display:grid;gap:6px"><b>Monstera</b><span class="sm">PKR 1,200</span></div>'
            f'<button class="kb sec sm" type="button" data-toast style="justify-self:start">Remove item</button><div class="line"></div><div class="line w2"></div></div>{t}</div>')

def d22():
    return grp(22, "Short messages (toasts)", "2.10", "How the app confirms something small, like removing an item. Press Remove item.",
               opt("22A", "Top of the screen", "Slides down from the top, disappears after about 4 seconds.", stage(toast_frame("top")), note="Visible, but far from the thumb and can cover the header.")
               + opt("22B", "Bottom, with Undo", "Slides up from the bottom with an Undo link, above the tab bar.", stage(toast_frame("bot")), rec=True, note="Within thumb reach. Undo prevents mistakes.")
               + opt("22C", "Banner in the page", "No popup. A banner pushes the content down and stays until closed.", stage(toast_frame("inl")), note="Never covers anything. Easy to miss when scrolled."))

# ---- 23 loading ----
SPROUT_SVG = ('<svg class="grow-s" width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
              '<path class="stem" d="M28 50V26"/><path class="l1" d="M28 30C20 32 12 27 10 17c8-2 16 2 18 13z" fill="var(--tint)"/><path class="l2" d="M28 26c8 2 16-3 18-13-8-2-16 2-18 13z" fill="var(--tint)"/></svg>')

def d23():
    skel = '<div class="skl"><div class="sk" style="height:64px"></div><div class="sk" style="height:12px;width:80%"></div><div class="sk" style="height:12px;width:50%"></div></div>'
    a = stage('<div class="frame short"><div class="fbar">Plants</div><div class="fbody"><div class="kc" style="padding:12px">' + skel + '</div><div class="kc" style="padding:12px">' + skel + '</div></div></div>'
              '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="kb sm" type="button" disabled style="opacity:1">Placing order <span class="dots"><i></i><i></i><i></i></span></button></div>')
    b = stage('<div class="frame short"><div class="fbar">Plants</div><div class="fbody" style="justify-items:center;padding-top:40px"><div class="grow">' + SPROUT_SVG + '<span class="sm">Loading plants</span></div></div></div>'
              '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="kb sm" type="button" disabled style="opacity:1"><span class="spin"></span> Placing order</button><span class="sm">Lists use grey placeholders, full-screen waits use the sprout.</span></div>')
    c = stage('<div class="frame short"><div class="pbar"></div><div class="fbar">Plants</div><div class="fbody" style="opacity:.55"><div class="kc" style="padding:12px;display:grid;gap:6px"><b>Monstera</b><span class="sm">PKR 1,200</span></div><div class="kc" style="padding:12px;display:grid;gap:6px"><b>Peace lily</b><span class="sm">PKR 900</span></div></div></div>'
              '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="kb sm" type="button" disabled style="opacity:1"><span class="spin"></span> Placing order</button></div>')
    return grp(23, "Loading states", "2.10", "What people see while something loads. These play continuously so you can judge them.",
               opt("23A", "Placeholders only", "Grey shapes shaped like the content, with dots inside buttons.", a, note="Calm and predictable. No brand moment.")
               + opt("23B", "Placeholders plus a growing sprout", "Lists show grey shapes. Full-screen waits show a sprout growing. Buttons get a small spinner.", b, rec=True, note="A small brand moment where waiting is longest.")
               + opt("23C", "Progress bar on top", "A thin bar runs across the top. The old content stays, dimmed.", c, note="Familiar from the web. Weak on a slow phone, as nothing shows where content will land."))

# ---- 24 add to cart ----
def cart_frame(mode):
    step = ('<div class="stepper"><button type="button" aria-label="Remove one">' + I("minus", 16, 2.6) + '</button><span>1</span><button type="button" aria-label="Add one">' + I("plus", 16, 2.6) + '</button></div>')
    return (f'<div class="frame short" data-cart="{mode}"><div class="fbar">Plants <span class="cartbtn">{I("shopping-cart", 20)}<span class="badge">0</span></span></div>'
            f'<div class="fbody"><div class="kc" data-prod><div class="kimg" style="height:80px">{I("leaf", 36, 1.6)}</div><div class="kcb"><b>Monstera</b><span class="sm">PKR 1,200</span>'
            f'<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px"><span class="kprice">PKR 1,200</span>'
            f'<button class="kb sm addbtn" type="button"><span class="l1">Add</span><span class="l2">{I("check", 16, 3)} Added</span><span class="sp">{I("sprout", 22, 2.4)}</span></button>{step}</div></div></div></div></div>')

def d24():
    return grp(24, "Add to cart", "2.10", "What happens when someone taps Add. This is the most repeated moment in the whole product, so click each one a few times.",
               opt("24A", "Button changes", "The button turns into Added with a sprout popping out, and the cart count bounces.", stage(cart_frame("inplace")), note="Clear and quick. Still needs another tap to add a second plant.")
               + opt("24B", "Leaf flies to the cart", "A dot flies from the button to the cart icon and the count bounces.", stage(cart_frame("fly")), note="Delightful and shows where the plant went. Needs a visible cart icon on screen.")
               + opt("24C", "Stepper takes over", "The button becomes minus, 1, plus. The cart count bounces. Minus at 1 removes it.", stage(cart_frame("stepper")), rec=True, note="Adds many with no extra screens. Feels like a shop."))

# ===================================================================
# PART 3: movement across the page
# ===================================================================
def route_frame(kind):
    plant = ('<div class="kc"><div class="kimg" style="height:90px">' + I("leaf", 44, 1.6) + '</div><div class="kcb"><b>Monstera deliciosa</b><span class="sm">Sample nursery</span><span class="kprice">PKR 1,200</span></div></div><button class="kb sm" type="button" data-go="home" style="justify-self:start">' + I("arrow-left", 16) + ' Back</button>')
    home = ('<b style="font:700 1.0625rem var(--font-head)">Plants near you</b>' + card_demo().replace('class="kc"', 'class="kc"', 1) + '<button class="kb sm" type="button" data-go="plant" style="justify-self:start">Open plant ' + I("arrow-right", 16) + '</button>')
    pb = '<div class="pb"></div>' if kind == "c" else ""
    return (f'<div class="frame rt-{kind}" data-rt><div class="fbar">Nursery Panda</div><div class="stack">{pb}<div class="scr" data-scr="home">{home}</div><div class="scr off" data-scr="plant">{plant}</div></div></div>')

def d25():
    return grp(25, "Moving between pages", "2.6", "What the website does when you go from one page to another. Press Open plant, then Back. The apps use the phone's own screen slide whichever you pick.",
               opt("25A", "Fade and rise", "The new page fades in while rising 14 px with a spring.", stage(route_frame("a")), rec=True, note="Light, works on every screen size.")
               + opt("25B", "Slide sideways", "The new page slides in from the right and the old one steps back, like an app.", stage(route_frame("b")), note="Feels like an app. On a wide desktop screen it moves a long way.")
               + opt("25C", "Instant, with a progress line", "No animation. A thin sprout line runs across the top.", stage(route_frame("c")), note="Fastest. Least personality."))

def scroll_items(n=7):
    names = ["Monstera", "Peace lily", "Snake plant", "Aloe vera", "Money plant", "Rubber plant", "Jade plant"]
    return "".join(f'<div class="rcard rv"><div class="kimg">{I("leaf", 22, 1.8)}</div><div><b>{names[i % 7]}</b><div class="sm">PKR {1200 - i * 100:,}</div></div></div>' for i in range(n))

def d26():
    def box(mode, cls):
        return stage(f'<div class="{cls}"><div class="sbox sb-a" data-reveal="{mode}"><div class="inner">{scroll_items()}</div></div></div><button class="kb sec sm" type="button" data-replay style="justify-self:start">Replay</button>')
    return grp(26, "Content appearing as you scroll", "2.6", "Whether sections animate in when they come into view. Scroll inside the box, press Replay to see it again.",
               opt("26A", "None", "Everything is there from the start.", box("none", "rv-a"), note="Fastest and calmest. Nothing to go wrong on slow phones.")
               + opt("26B", "Rise in", "Each card rises 14 px and fades in once.", box("rise", "rv-b"), note="Gentle. Works for long lists.")
               + opt("26C", "Lively pop in", "Cards pop in staggered with a spring. On long lists it falls back to B.", box("stagger", "rv-c"), rec=True, note="Matches the lively motion you chose. Home page sections get it, lists use B."))

def d27():
    def box(mode):
        inner = ('<div class="hd"><span class="lg">Nursery Panda</span><span class="hs">' + I("search", 14) + ' Search plants</span></div><div class="inner">' + scroll_items(8).replace(" rv", "") + '</div>')
        return stage(f'<div class="sbox sb-a" data-hd="{mode}">{inner}</div><div class="lbl">Scroll down, then up.</div>')
    return grp(27, "The header while scrolling", "2.6", "What the top bar does as the page scrolls.",
               opt("27A", "Always there", "The header stays at the top on every screen.", box("none"), note="Simple and always one tap from the cart. Uses screen height on phones.")
               + opt("27B", "Hides going down, returns going up", "More room to read. It slides back as soon as you scroll up. Computers keep it fixed.", box("hide"), rec=True, note="The best use of a small screen.")
               + opt("27C", "Shrinks and shows search", "The header gets shorter and a search field appears in it.", box("shrink"), note="Search always in reach. The header never fully leaves."))

def d28():
    items = "".join(f'<div class="rcard"><div class="kimg">{I("leaf", 22, 1.8)}</div><div><b>Plant {i}</b><div class="sm">PKR {1000 + i * 50:,}</div></div></div>' for i in range(1, 9))
    chips = '<div class="hscroll" style="margin-top:4px">' + "".join(f'<span class="chip">{t}</span>' for t in ("Indoor", "Outdoor", "Flowering", "Herbs", "Cactus", "Pots", "Soil", "Seeds", "Tools")) + '</div>'
    def box(cls, extra=""):
        return stage(f'<div class="sbox {cls}"><div class="inner">{items}</div></div>' + extra)
    return grp(28, "Scrollbars", "2.6", "How scrollbars look on computers. Phones draw their own thin ones and ignore this.",
               opt("28A", "Thin and green", "An 8 px forest thumb on no track. Sprout in dark mode.", box("sb-a"), rec=True, note="Quiet and on brand.")
               + opt("28B", "Sticker scrollbar", "A 16 px track and thumb with 2 px outlines, like the buttons.", box("sb-b"), note="Very on brand, takes width, and Firefox shows only a simplified version.")
               + opt("28C", "The computer's own", "Nothing custom. Category chip rows hide their bar and scroll by swipe.", stage('<div class="sbox"><div class="inner">' + items + '</div></div>' + chips), note="Zero risk. Looks different on Windows and Mac."))

# ===================================================================
# PART 4: components and layout
# ===================================================================
def star(n="star", v=4.6, size=16):
    return I(n, size, 2)

def d29():
    meta = f'<div class="meta"><span>{I("map-pin", 14)}Madina Town</span><span>2.4 km</span><span>{I("clock", 14)}35 min</span></div>'
    rating = f'<span class="rate">{I("star", 14)}4.6 <span class="n">(120)</span></span>'
    a = stage(f'<div class="kc ncard"><div class="kimg" style="aspect-ratio:16/9">{I("store", 38, 1.6)}</div><div class="kcb"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>Sample nursery</b>{rating}</div>{meta}</div></div>', "pg")
    b = stage(f'<div class="kc ncard" style="display:grid;grid-template-columns:96px 1fr"><div class="kimg" style="min-height:96px">{I("store", 30, 1.6)}</div><div class="kcb"><b>Sample nursery</b>{rating}{meta}</div></div>', "pg")
    c = stage(f'<div class="kc ncard"><div class="kimg" style="aspect-ratio:16/7">{I("tree-deciduous", 38, 1.6)}</div><div class="kcb" style="padding-top:0"><div class="logo-circ" style="margin-top:-24px;background:var(--surface)">S</div><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>Sample nursery</b>{rating}</div>{meta}</div></div>', "pg")
    return grp(29, "Nursery card", "2.11", "The card customers browse first. It shows name, area, distance, delivery time and rating, never a full address.",
               opt("29A", "Photo on top", "A wide photo, then name and rating, then area, distance and time.", a, rec=True, note="Good for a two-column grid on phones.")
               + opt("29B", "Row with small photo", "A square photo on the left and the details beside it.", b, note="Shows more nurseries per screen. Photos are small.")
               + opt("29C", "Cover with round logo", "A wide cover photo and the nursery's round logo overlapping it.", c, note="Gives each nursery an identity. Needs vendors to upload both a logo and a cover."))

def plant_card_a(i):
    qa = ('<div class="qa" data-qa><button class="kb addq" type="button" aria-label="Add">' + I("plus", 18, 2.8) + '</button>'
          '<div class="stepper"><button type="button" aria-label="Remove one">' + I("minus", 16, 2.6) + '</button><span>1</span><button type="button" aria-label="Add one">' + I("plus", 16, 2.6) + '</button></div></div>')
    return f'<div class="kc"><div class="kimg" style="aspect-ratio:1">{I("leaf", 40, 1.6)}{qa}</div><div class="kcb"><b style="font-size:.9375rem">Monstera</b><span class="kprice">PKR {1200 - i * 300:,}</span></div></div>'

VC_SIZES = [("10 in", 300, 360), ("12 in", 450, 520), ("16 in", 700, 800)]

def variant_card(kind="chips", name="Tulsi plant", many=False):
    """Plant card with the size picker built in, plus Add to cart (like the Nurseries store)."""
    sizes = VC_SIZES + ([("20 in", 1100, 1250), ("24 in", 1500, 1700)] if many else [])
    def off(p, w): return round((w - p) * 100 / w)
    p0, w0 = sizes[0][1], sizes[0][2]
    if kind == "chips":
        picker = '<div class="vsz" role="radiogroup" aria-label="Size">' + "".join(
            f'<button type="button" role="radio" class="chip{" on" if i == 0 else ""}" aria-checked="{"true" if i == 0 else "false"}" data-p="{p:,}" data-w="{w:,}" data-o="{off(p, w)}">{esc(l)}</button>'
            for i, (l, p, w) in enumerate(sizes)) + '</div>'
    else:
        picker = ('<label class="vsel"><span class="sm">Size</span><select class="ki" aria-label="Size">' + "".join(
            f'<option data-p="{p:,}" data-w="{w:,}" data-o="{off(p, w)}">{esc(l)}</option>' for l, p, w in sizes) + '</select></label>')
    return (f'<div class="kc vcard" data-vc><div class="kimg" style="aspect-ratio:1">{I("leaf", 44, 1.6)}<span class="off"><span data-os>{off(p0, w0)}</span>% off</span></div>'
            f'<div class="kcb"><b>{esc(name)}</b><div class="tags"><span>Pet friendly</span><span>Bright light</span></div>'
            f'<div class="vprice"><span class="kprice">PKR <span data-ps>{p0:,}</span></span><s>PKR <span data-ws>{w0:,}</span></s></div>{picker}'
            f'<button class="kb sm block addbtn" type="button"><span class="l1">Add to cart</span><span class="l2">{I("check", 16, 3)} Added</span><span class="sp">{I("sprout", 22, 2.4)}</span></button></div></div>')

def vc_stage(kind, many=False):
    cart = f'<span class="cartbtn">{I("shopping-cart", 20)}<span class="badge">0</span></span>'
    return stage(f'<div class="vc-top"><span class="sm">Plants</span>{cart}</div><div style="max-width:260px">{variant_card(kind, many=many)}</div><div class="lbl">Pick a size, then Add to cart.</div>', "pg", extra=' data-cart="inplace"')

def d30():
    a = stage('<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' + plant_card_a(0) + plant_card_a(1) + '</div><div class="lbl">Tap the plus.</div>', "pg")
    bcard = lambda i: f'<div class="kc"><div class="kimg" style="aspect-ratio:1">{I("leaf", 40, 1.6)}</div><div class="kcb"><b style="font-size:.9375rem">Monstera</b><span class="kprice">PKR {1200 - i * 300:,}</span><button class="kb sm block" type="button" style="margin-top:6px">Add to cart</button></div></div>'
    b = stage('<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' + bcard(0) + bcard(1) + '</div>', "pg")
    ccard = ('<div class="kc" data-size><div class="kimg" style="aspect-ratio:2/1">' + I("leaf", 40, 1.6) + '</div><div class="kcb"><b>Monstera</b><span class="kprice">From PKR 900</span>'
             '<div class="opts-size"><span class="chip on">4 in</span><span class="chip">6 in</span><span class="chip">8 in</span></div>'
             '<button class="kb sm choose" type="button" style="margin-top:6px;justify-self:start">Choose size</button></div></div>')
    c = stage(ccard + '<div class="lbl">Tap Choose size.</div>', "pg")
    d = vc_stage("chips")
    return grp(30, "Plant card and how to add", "2.11", "The card for one plant and the quickest way to put it in the cart.",
               opt("30A", "Plus button on the photo", "One tap adds. The plus turns into minus, 1, plus. Plants with sizes open a sheet instead.", a, rec=True, note="Fastest to fill a cart. Close to what food apps do.")
               + opt("30B", "Add button under the price", "A full-width Add to cart button on every card.", b, note="Obvious, and easy for thumbs. Makes cards taller.")
               + opt("30C", "Choose first", "The card asks for size, then adds. No quick add.", c, note="Right for plants where size changes the price. Slowest for simple items.")
               + opt("30D", "Size picker built into the card", "Photo with a discount badge, name, care tags, price with the old price struck through, size chips, then Add to cart. Picking a size updates the price and badge.", d,
                     note="Your own option, modelled on the Nurseries store. Follow-up F1 compares chips with a dropdown."), 2)

_gid = [0]
def rate_row(name, val=4.6, size=18):
    out = ""
    for i in range(5):
        frac = max(0.0, min(1.0, val - i)); _gid[0] += 1; g = f"rg{_gid[0]}"
        parts = ""
        for j, (t, a) in enumerate(ICONS[name]):
            at = " ".join(f'{k}="{v}"' for k, v in a.items())
            parts += f'<{t} {at}{" fill=none" if j else ""}/>'
        out += (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="fill:url(#{g});overflow:visible" aria-hidden="true">'
                f'<defs><linearGradient id="{g}" x1="0" x2="1" y1="0" y2="0"><stop offset="{frac}" style="stop-color:var(--accent)"/><stop offset="{frac}" style="stop-color:transparent"/></linearGradient></defs>{parts}</svg>')
    return out

def d31():
    a = stage('<div style="display:grid;gap:10px"><span class="rate">' + I("star", 16) + ' 4.6 <span class="n">(120)</span></span><span class="sm">One star, the number, the count. Used on cards and lists.</span></div>', "pg")
    b = stage('<div style="display:grid;gap:10px"><span class="rate five">' + rate_row("star") + ' <span style="margin-left:6px">4.6</span> <span class="n">(120)</span></span><span class="sm">Five stars, the usual look.</span></div>', "pg")
    c = stage('<div style="display:grid;gap:10px"><span class="rate five">' + rate_row("leaf", 4.6, 20) + ' <span style="margin-left:6px">4.6</span> <span class="n">(120)</span></span><span class="sm">Five leaves. The rating is a plant motif.</span></div>', "pg")
    return grp(31, "Rating", "2.11", "How a nursery or plant's rating is shown. Every option carries the number, so a rating never relies on shape or colour alone.",
               opt("31A", "One star and a number", "Compact, reads in a glance, fits tiny cards.", a, rec=True, note="Smallest. Cannot show a half step visually.")
               + opt("31B", "Five stars", "The familiar row, filled to the rating.", b, note="Instantly understood. Takes more width.")
               + opt("31C", "Five leaves", "The same row, drawn with leaves.", c, note="On brand and ownable. Slightly less obvious as a rating at first sight."))

STATUS = [("nu", "Placed", "receipt"), ("wn", "Packing", "package"), ("in", "On the way", "truck"), ("ok", "Delivered", "circle-check"), ("er", "Cancelled", "x")]

def d32():
    def badges(kind):
        out = ""
        for c, t, ic in STATUS:
            if kind == "a": out += f'<span class="bd bd-a {c}"><i></i>{t}</span>'
            elif kind == "b": out += f'<span class="bd bd-b {c}">{I(ic, 14, 2.6)}{t}</span>'
            else: out += f'<span class="bd bd-c {c}">{I(ic, 16, 2.4)}{t}</span>'
        return stage(f'<div class="sem-a bd-stack">{out}</div>', "pg")
    return grp(32, "Order status labels", "2.11", "The small label on every order. Shown with the Earthy colours from decision 9. The text always names the state, so colour never works alone.",
               opt("32A", "Soft label with dot", "A pale tint with coloured text and a small dot.", badges("a"), rec=True, note="Calm. Easy to scan down a list of orders.")
               + opt("32B", "Sticker label", "A tinted chip with a 2 px outline, hard shadow and icon.", badges("b"), note="Most on brand. Loud when a page has many.")
               + opt("32C", "Icon and word", "No background, just a coloured icon and word.", badges("c"), note="Quietest. Hard to see at a distance."))

def d33():
    steps = [("receipt", "Order placed", "2:10 pm", "done"), ("package", "Packed", "2:35 pm", "done"), ("truck", "On the way", "Left at 3:05 pm, about 18 min away", "now"), ("house", "Delivered", "Expected by 3:30 pm", "")]
    a = stage('<div class="tl">' + "".join(f'<div class="st1 {s}"><div class="dot">{I(i, 18)}</div><div><b>{t}</b><span>{d}</span></div></div>' for i, t, d, s in steps) + '</div>', "pg")
    b = stage('<div class="hp">' + "".join(f'<div class="{s}"><div class="dot">{I(i, 16)}</div><span>{t}</span></div>' for i, t, d, s in steps) + '</div><div class="sm" style="margin-top:4px">Rider left at 3:05 pm. About 18 min away.</div>', "pg")
    route = '<svg viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true"><path d="M40 110 C90 110 100 50 160 60 S230 40 262 38" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/></svg>'
    c = stage('<div><div class="map">' + route + '<div class="pin" style="left:20px;top:92px">' + I("bike", 18) + '</div><div class="pin home" style="right:20px;top:20px">' + I("house", 18) + '</div></div>'
              '<div class="eta"><b>Arriving in about 18 min</b><div class="bar2"><i></i></div><span class="sm">On the way. Rider left Sample nursery at 3:05 pm.</span></div></div>', "pg")
    return grp(33, "Order tracking", "2.11", "How an order's progress is shown. The sample is the On the way state.",
               opt("33A", "Vertical timeline", "Every step listed with its time and the current one highlighted.", a, note="Complete record. Takes a full screen.")
               + opt("33B", "Four-step bar", "A short bar with four steps, near the top of the order.", b, note="Compact. Fits inside an order card.")
               + opt("33C", "Map first", "While the rider is out, a map with the rider's pin and an arrival sheet. Order history uses the timeline.", c, rec=True, note="What people want to see once the order has left. Needs the live map in Phase 3."))

def wf_boxes(kind):
    cap = lambda t: f'<div class="cap">{t}</div>'
    bx = lambda t, c="", h="": f'<div class="bx {c} {h}">{t}</div>'
    top = f'<div class="row2">{bx("Madina Town, Faisalabad", "")}{bx("Cart", "", "")}</div>'
    chips = '<div class="row2">' + bx("Indoor") + bx("Outdoor") + bx("Pots") + bx("Soil") + '</div>'
    near = cap("Nurseries near you") + '<div class="r">' + bx("Nursery card", "", "tall") + bx("Nursery card", "", "tall") + '</div>'
    pop = cap("Popular plants") + '<div class="r">' + bx("Plant") + bx("Plant") + bx("Plant") + '</div>'
    if kind == "a":
        body = top + bx("Search plants and nurseries", "f", "") + chips + near + pop + bx("How it works, three steps", "t")
    elif kind == "b":
        body = top + bx("Promo banner, rotating", "t", "huge") + chips + near + cap("Offers") + '<div class="r">' + bx("Deal") + bx("Deal") + '</div>'
    else:
        body = top + bx("Mascot and headline: Plants from nurseries near you", "t", "huge") + bx("Search plants and nurseries", "f", "") + near + pop
    return f'<div class="wf">{body}</div>'

def d34():
    return grp(34, "Customer home page", "2.14", "What a customer sees first and in what order. These are rough layouts, not final screens. You review the real screens at step 2.14.",
               opt("34A", "Search first", "Location, then a big search, categories, nurseries near you, popular plants.", stage(wf_boxes("a"), "pg"), rec=True, note="Fastest route to a plant. Calm, and not like a food app that opens on offers.")
               + opt("34B", "Promotions first", "A rotating banner on top, then categories and nurseries.", stage(wf_boxes("b"), "pg"), note="Good for pushing offers. Pushes the plants down the page.")
               + opt("34C", "Mascot welcome", "A mascot and headline, then search and nurseries.", stage(wf_boxes("c"), "pg"), note="Warm and on brand. Costs one screen of height every visit."))

def d35():
    logo = both2(m2.seal(False, simple=True), m2.seal(True, simple=True))
    brand = f'<span class="lg">{logo}Nursery Panda</span>'
    cart = f'<span class="cartbtn" style="width:40px;height:40px;border-radius:8px">{I("shopping-cart", 20)}</span>'
    loc = f'<span class="loc">{I("map-pin", 16)}Madina Town {I("chevron-down", 16)}</span>'
    srch = f'<span class="srch">{I("search", 18)}Search plants and nurseries</span>'
    cats = '<div class="hdr2"><a class="on" href="#d35" onclick="return false">All</a><a href="#d35" onclick="return false">Indoor</a><a href="#d35" onclick="return false">Outdoor</a><a href="#d35" onclick="return false">Flowering</a><a href="#d35" onclick="return false">Herbs</a><a href="#d35" onclick="return false">Pots</a><a href="#d35" onclick="return false">Soil</a></div>'
    a = f'<div class="hdrwrap"><div class="hdr">{brand}{loc}{srch}<span class="rt"><a class="link" href="#d35" onclick="return false">Sign in</a>{cart}</span></div></div>'
    b = f'<div class="hdrwrap"><div class="hdr">{brand}{srch}<span class="rt"><a class="link" href="#d35" onclick="return false">Sign in</a>{cart}</span></div>{cats}</div>'
    c = f'<div class="hdrwrap"><div class="hdr">{brand}{loc}<span class="rt">{cart}</span></div><div class="hero"><h4>Plants from nurseries near you</h4>{srch.replace("class=\"srch\"", "class=\"srch\" style=\"width:100%;max-width:520px;flex:none\"")}</div></div>'
    return grp(35, "Customer website header", "2.14", "The bar at the top of every page on the website. Drawn full width.",
               opt("35A", "Location, search, cart", "Logo, location picker, search in the middle, sign in and cart on the right.", stage(a, "pg"), note="The location matters because customers pick a nursery by area. Categories live in the page.")
               + opt("35B", "Two rows with categories", "Logo, search and cart on top. A category row underneath.", stage(b, "pg"), rec=True, note="Every plant category one tap away. Location sits in the page, near the nursery list.")
               + opt("35C", "Minimal bar, search in the page", "A slim bar with location and cart. Search appears large in the page.", stage(c, "pg"), note="Cleanest. Search is missing from inner pages unless it returns when scrolling."), 1)

def d36():
    def big(h, p, b):
        return f'<div class="empty"><div class="mas">{both2(m2.mascot(False), m2.mascot(True))}</div><h4>{h}</h4><p>{p}</p><button class="kb sm" type="button">{b}</button></div>'
    def small(ic, h, p, b):
        return f'<div class="empty small"><div class="ib">{I(ic, 24)}</div><b>{h}</b><p style="grid-column:2">{p}</p><button class="kb sm sec" type="button">{b}</button></div>'
    e1 = ("Your cart is empty", "Add plants from a nursery near you.", "Browse nurseries")
    e2 = ("Orders did not load", "Check your connection and try again.", "Try again")
    a = stage(big(*e1) + '<div style="border-top:2px solid var(--ink);opacity:.2"></div>' + big(*e2), "pg")
    b = stage(small("shopping-cart", *e1) + small("wifi-off", *e2), "pg")
    c = stage(big(*e1) + '<div style="border-top:2px solid var(--ink);opacity:.2"></div>' + small("wifi-off", *e2), "pg")
    return grp(36, "Empty and error screens", "2.7", "What people see with nothing to show or when something fails. Plain words say what happened and what to do.",
               opt("36A", "Mascot every time", "The mascot appears on every empty and error screen.", a, note="Warm. Gets tiring on errors, and the mascot loses its meaning.")
               + opt("36B", "Icon and words", "A small icon tile and two lines. The mascot is only in the logo.", b, note="Fast to build, neutral. Wastes the mascot.")
               + opt("36C", "Mascot for empty, icon for errors", "Empty cart, no orders and no results get the mascot. Errors get a small icon and plain words.", c, rec=True, note="The mascot stays friendly and never looks like it caused the failure."))

def d37():
    def tile(ratio, label, size=22):
        return f'<div class="ph2" style="aspect-ratio:{ratio}">{I("leaf", size, 1.6)}<small>{label}</small></div>'
    def col(pr, pl, cr_, cl):
        t = tile(pr, pl)
        return stage(f'<span class="lbl">Plants</span><div class="pgrid g3">{t}{t}{t}</div><span class="lbl">Nursery cover</span>' + tile(cr_, cl, 28), "pg")
    return grp(37, "Photo shapes", "2.7", "The shape every plant and nursery photo is cropped to. Vendors upload any photo, the app crops it to this shape, so it also tells vendors how to shoot.",
               opt("37A", "Square plants, wide covers", "Plants 1:1, nursery covers 16:9.", col("1/1", "1:1", "16/9", "16:9"), rec=True, note="Easiest photo to take. Tidy grids.")
               + opt("37B", "Tall plants, 3:2 covers", "Plants 4:5, nursery covers 3:2.", col("4/5", "4:5", "3/2", "3:2"), note="Shows tall plants better. Fewer plants per row.")
               + opt("37C", "4:3 for everything", "One shape everywhere.", col("4/3", "4:3", "4/3", "4:3"), note="Simplest rule. Neither plants nor covers are shown at their best."))

ORDERS = [("#4821", "Madina Town", "3 items", "PKR 3,450", "in", "On the way"), ("#4820", "Peoples Colony", "1 item", "PKR 1,200", "ok", "Delivered"),
          ("#4819", "Eden Valley", "2 items", "PKR 2,100", "wn", "Packing"), ("#4818", "Madina Town", "5 items", "PKR 6,300", "ok", "Delivered")]

def d38():
    def table(cls):
        rows = "".join(f'<tr><td><b>{o}</b></td><td>{a}</td><td>{n}</td><td class="num">{p}</td><td><span class="bd bd-a {c}"><i></i>{s}</span></td></tr>' for o, a, n, p, c, s in ORDERS)
        return stage(f'<div class="sem-a scroll-x"><table class="tbl {cls}"><thead><tr><th>Order</th><th>Area</th><th>Items</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>{rows}</tbody></table></div>', "pg")
    cards = "".join(f'<div class="rowcard"><b>{o} · {p}</b><span class="bd bd-a {c}"><i></i>{s}</span><span class="sm">{a}, {n}</span></div>' for o, a, n, p, c, s in ORDERS)
    c = stage(f'<div class="sem-a rowcards">{cards}</div>', "pg")
    return grp(38, "Tables in the vendor and admin portals", "2.11", "How lists of orders and products look. Admin can get a compact switch later whichever you pick.",
               opt("38A", "Comfortable rows", "52 px rows, a header band and a sticker frame.", table("tbl-a"), rec=True, note="Easy for vendors who are not used to dense tables.")
               + opt("38B", "Compact rows", "40 px rows with alternate stripes and a ruled header.", table("tbl-b"), note="More rows on screen. Better for admin.")
               + opt("38C", "Each row a card", "Every order is its own small card.", c, note="Best on a phone. Slow to scan a hundred orders."), 1)

def bars(week_a, week_b, mode, w=320, h=170):
    """Small clustered bar chart. Thin marks, 2 px between neighbours, rounded 4 px data ends, selective label."""
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    l, r, t, b = 28, 8, 12, 24
    pw, ph = w - l - r, h - t - b
    mx = 20.0
    slot = pw / 7; bw = 11
    out = f'<svg class="chart" viewBox="0 0 {w} {h}" role="img" aria-label="Orders per day, this week and last week">'
    for v in (0, 10, 20):
        y = t + ph - ph * v / mx
        out += f'<line class="{"ax" if v == 0 else "grid"}" x1="{l}" x2="{w - r}" y1="{y:.1f}" y2="{y:.1f}"/><text x="{l - 6}" y="{y + 4:.1f}" text-anchor="end">{v}</text>'
    for i, d in enumerate(days):
        cx = l + slot * i + slot / 2
        for k, (val, series) in enumerate(((week_b[i], 2), (week_a[i], 1))):
            x = cx - bw - 1 + k * (bw + 2); bh = ph * val / mx; y = t + ph - bh
            rr = 4
            path = f"M{x:.1f} {y + bh:.1f}V{y + rr:.1f}Q{x:.1f} {y:.1f} {x + rr:.1f} {y:.1f}H{x + bw - rr:.1f}Q{x + bw:.1f} {y:.1f} {x + bw:.1f} {y + rr:.1f}V{y + bh:.1f}Z"
            if mode == "c" and series == 2:
                style = 'fill="none" stroke="var(--action)" stroke-width="2"'
            else:
                style = f'fill="var(--s{series})"'
            out += f'<path d="{path}" {style}><title>{d}: {val} orders, {"this" if series == 1 else "last"} week</title></path>'
        out += f'<text x="{cx:.1f}" y="{h - 7}" text-anchor="middle">{d}</text>'
    pk = max(week_a); pi = week_a.index(pk); px = l + slot * pi + slot / 2 + 6
    out += f'<text x="{px:.1f}" y="{t + ph - ph * pk / mx - 5:.1f}" text-anchor="middle" style="fill:var(--text);font-weight:700">{pk}</text></svg>'
    return out

def d39():
    this = [10, 11, 14, 12, 15, 19, 17]; last = [8, 12, 9, 14, 11, 16, 13]
    def ch(cls, note=""):
        leg = f'<div class="ch-lg"><span style="--s:var(--s1)"><i></i>This week</span><span style="--s:var(--s2)"><i></i>Last week</span></div>'
        if cls == "chc":
            leg = '<div class="ch-lg"><span style="--s:var(--action)"><i></i>This week</span><span><i style="background:none;border:2px solid var(--action)"></i>Last week</span></div>'
        return stage(f'<div class="{cls}" style="display:grid;gap:8px"><b style="font:700 1rem var(--font-head)">Orders per day</b>{leg}{bars(this, last, cls[-1])}</div>', "pg")
    return grp(39, "Chart colours", "2.11", "Colours for the sales and order charts in the vendor and admin portals. Checked with the colour-blind validator in both modes. Hover a bar for its value.",
               opt("39A", "Standard multi-colour set", "Blue, orange, aqua, yellow, then more, a set that is already tested for colour-blind readers.", ch("cha", ""),
                   note="Passes every check in light and dark. Not on brand, and the orange resembles terracotta.")
               + opt("39B", "Brand green first", "One green for the main series and a lighter green for comparison. A third series or more takes colours from option A.", ch("chb", ""), rec=True,
                     note="On brand and calm. The green pair passes the one-hue checks in both modes.")
               + opt("39C", "One colour, outlines", "Everything is forest (sprout in dark). The comparison is shown as an outline.", ch("chc", ""),
                     note="Needs no colour checks and works in print. Only two series can be told apart."))

def wfd_side(active):
    items = "".join(f'<i{" class=on" if i == active else ""}>{t}</i>' for i, t in enumerate(["Orders", "Products", "Payouts", "Settings"]))
    return (f'<div class="wfd"><div class="tb">Vendor portal<span>Account</span></div><div class="sd">{items}</div>'
            f'<div class="mn"><div class="row2"><div class="bx">Today</div><div class="bx">This week</div><div class="bx">Payout</div></div><div class="bx tall" style="min-height:70px">Orders table</div></div></div>')

def d40():
    side = stage(wfd_side(0), "pg")
    top = stage('<div class="wfd topnav"><div class="tb">Vendor portal<span>Account</span></div><div class="tabs"><i class="on">Orders</i><i>Products</i><i>Payouts</i><i>Settings</i></div>'
                '<div class="mn"><div class="row2"><div class="bx">Today</div><div class="bx">This week</div><div class="bx">Payout</div></div><div class="bx" style="min-height:70px">Orders table</div></div></div>', "pg")
    both_ = stage('<div class="dual">' + wfd_side(0) + '<div class="pbn"><div class="mn"><div class="bx">Today</div><div class="bx" style="min-height:70px">Orders</div></div><div class="tabs2"><i class="on">Orders</i><i>Products</i><i>Payouts</i><i>More</i></div></div></div>', "pg")
    return grp(40, "Layout of the vendor and admin portals", "2.11", "The frame around every screen in the vendor and admin portals. Rough layouts only.",
               opt("40A", "Side menu", "A menu down the left with a slim top bar. Collapses to icons.", side, note="Room for many sections. Cramped on a phone unless it hides.")
               + opt("40B", "Tabs along the top", "A short row of tabs under the top bar.", top, note="More width for tables. Gets crowded past six sections.")
               + opt("40C", "Side menu, tab bar on phones", "Computers get the side menu. Phones get a bottom tab bar.", both_, rec=True, note="Vendors will work from phones. One menu, two layouts."), 3)

def pfr(kind):
    items = [("house", "Home"), ("search", "Search"), ("receipt", "Orders"), ("user", "Account")]
    page = '<div class="fbody"><div class="kc" style="padding:12px;display:grid;gap:6px"><b>Monstera</b><span class="sm">PKR 1,200</span></div><div class="line"></div><div class="line w2"></div></div>'
    def btn(ic, t, on):
        return f'<button type="button"{" aria-current=true" if on else ""}>{I(ic, 22, 2)}<span>{t}</span></button>'
    if kind == "a":
        bar = '<nav class="tb-a" data-tabs aria-label="Main">' + "".join(btn(i, t, n == 0) for n, (i, t) in enumerate(items)) + '</nav>'
        return f'<div class="pfr">{page}{bar}</div>'
    if kind == "b":
        bar = '<nav class="tb-b" data-tabs aria-label="Main">' + "".join(btn(i, t, n == 0) for n, (i, t) in enumerate(items)) + '</nav>'
        return f'<div class="pfr">{page}<div style="height:76px"></div>{bar}</div>'
    its = [btn(*items[0], True), btn(*items[1], False), f'<div class="mid"><span>{I("shopping-cart", 24)}</span></div>', btn(*items[2], False), btn(*items[3], False)]
    return f'<div class="pfr">{page}<nav class="tb-c" data-tabs aria-label="Main">' + "".join(its) + '</nav></div>'

def d41():
    return grp(41, "Bottom bar in the phone apps", "2.12", "The row of tabs at the bottom of the customer app. Tap the tabs.",
               opt("41A", "Flat bar", "Four tabs with labels. The current one has a bar on top and a filled icon.", stage(pfr("a"), "pg"), rec=True, note="Familiar. Largest touch targets, nothing to explain.")
               + opt("41B", "Floating bar", "A sticker bar inset from the edges. The current tab is a filled block.", stage(pfr("b"), "pg"), note="Distinctive. Covers some of the page behind it.")
               + opt("41C", "Cart in the middle", "Two tabs, a raised round cart button, two tabs.", stage(pfr("c"), "pg"), note="Puts the cart front and centre. Takes one of the five tab slots."))

# ===================================================================
# PART 5: the rider app and apps only
# ===================================================================
def rider(inner):
    return (f'<div class="rider k"><div class="job"><span class="lbl">Delivery 1 of 3</span><b>House 12-B, Madina Town</b><span class="sm">Customer: 0312 0000000 · Cash on delivery PKR 3,450</span></div>{inner}</div>')

def d42():
    a = rider('<button class="kb block" type="button" data-tapdone style="min-height:60px;font-size:1.125rem">Delivered</button><span class="lbl">Tap it.</span>')
    b = rider('<button class="hold" type="button" data-hold><span class="hf"></span><span class="ht">Hold to confirm</span></button><span class="lbl">Press and hold for 1.2 seconds.</span>')
    c = rider(f'<div class="cfm" data-swipe><div class="fill"></div><div class="txt">Swipe to confirm delivery</div><div class="th">{I("chevron-right", 26, 3)}</div></div><span class="lbl">Drag the block to the end.</span>')
    return grp(42, "Rider app: confirming a delivery", "2.12", "How a rider marks a delivery as done. A wrong tap here can start a dispute, so this one is worth a second of effort.",
               opt("42A", "One tap", "A big Delivered button.", stage(a, "pg"), note="Fastest. A phone in a pocket or a bumped screen can mark an order delivered by mistake.")
               + opt("42B", "Press and hold", "Hold the button for about a second and it fills.", stage(b, "pg"), note="Hard to trigger by accident. Needs a visible hold hint.")
               + opt("42C", "Swipe to confirm", "Drag a block across the bar.", stage(c, "pg"), rec=True, note="The usual pattern for important actions. Works with gloves and one thumb."))

def d43():
    def sz(cls):
        btns = f'<button class="kb sec" type="button">{I("phone", 20)}Call customer</button><button class="kb sec" type="button">{I("navigation", 20)}Open map</button><button class="kb" type="button">{I("circle-check", 20)}Arrived</button>'
        return stage(f'<div class="rider k"><div class="rsz {cls}">{btns}</div></div>', "pg")
    return grp(43, "Rider app: size of buttons", "2.12", "Riders use the phone on a bike, in sunlight, often with one thumb. Bigger targets are easier to hit, but fewer fit on a screen.",
               opt("43A", "44 px, like the rest", "The same size as the customer app.", sz("rsz-44"), note="Consistent, and nothing to build separately.")
               + opt("43B", "52 px", "A little bigger, with 16 px text.", sz("rsz-52"), note="A small gain for the cost of a little room.")
               + opt("43C", "56 px with 18 px text", "The most generous size and larger text.", sz("rsz-56"), rec=True, note="Fewer misses outdoors. Screens hold fewer buttons, so each one earns its place."), 3)

def d44():
    a = stage('<div class="seg" data-seg role="group" aria-label="Theme"><button type="button" aria-pressed="true">' + I("sun", 16) + ' Match phone</button><button type="button" aria-pressed="false">Light</button><button type="button" aria-pressed="false">Dark</button></div>'
              '<span class="sm">First launch follows the phone. The switch lives in Settings.</span>', "pg")
    b = stage('<div class="seg" data-seg role="group" aria-label="Theme"><button type="button" aria-pressed="true">Light</button><button type="button" aria-pressed="false">Dark</button></div>'
              '<span class="sm">Always starts light. People switch to dark in Settings.</span>', "pg")
    c = stage('<b>Choose a look</b><div class="seg" data-seg role="group" aria-label="Theme"><button type="button" aria-pressed="false">Light</button><button type="button" aria-pressed="false">Dark</button><button type="button" aria-pressed="false">Match phone</button></div>'
              '<span class="sm">Asked once on first launch.</span>', "pg")
    return grp(44, "Which look people get first", "2.6", "Light and dark both ship. This decides which one a new user sees.",
               opt("44A", "Match the phone", "Follows the phone's setting. Changeable in Settings.", a, rec=True, note="Nobody is surprised. A phone set to dark at night gets dark.")
               + opt("44B", "Light first", "Always opens in light until someone changes it.", b, note="The brand's main look is the first impression. Dark users must find the switch.")
               + opt("44C", "Ask on first launch", "A short choice before the first screen.", c, note="Respectful, but one more step before anyone sees a plant."))

def d45():
    def txt(items):
        return '<ul class="sm" style="margin:0;padding-left:18px;display:grid;gap:4px">' + "".join(f"<li>{esc(i)}</li>" for i in items) + "</ul>"
    return grp(45, "Haptics in the phone apps", "2.12", "A small buzz on a tap. It is part of how lively the apps feel.",
               opt("45A", "Key moments only", "A buzz on add to cart, order placed, delivery confirmed and errors.", txt(["Feels meaningful", "Little battery use", "Rider swipe gets a click at the end"]), rec=True)
               + opt("45B", "Every tap", "A light tick on every button and tab.", txt(["Very tactile", "Tiring over a long shift", "More to test on cheap phones"]))
               + opt("45C", "None", "No haptics anywhere.", txt(["Simplest", "Pressing feels flat on a phone", "Silent phones give no feedback at all"])))

# ===================================================================
# APPROVALS (no pick needed)
# ===================================================================
import math

def _lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def _gam(c): return 12.92 * c if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055

def hex_oklch(h):
    h = h.lstrip("#"); r, g, b = [_lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = [x ** (1 / 3) for x in (l, m, s)]
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(a, bb), math.degrees(math.atan2(bb, a)) % 360

def oklch_hex(L, C, H):
    for _ in range(60):
        a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
        l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
        m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
        s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
        rgb = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
               -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
               -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
        if all(-1e-4 <= c <= 1 + 1e-4 for c in rgb): break
        C *= 0.96
    return "#" + "".join(f"{round(max(0, min(1, _gam(c))) * 255):02X}" for c in rgb)

STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]
LTARGET = [.975, .94, .885, .81, .73, .64, .55, .46, .37, .27]

def scale(brand, chroma_cap=None, hue=None):
    L0, C0, H0 = hex_oklch(brand)
    if hue is not None: H0 = hue
    if chroma_cap is not None: C0 = chroma_cap
    out = []
    for L in LTARGET:
        c = C0 * min(1.0, 0.12 + (0.98 - L) * 1.7)
        out.append(oklch_hex(L, c, H0))
    k = min(range(10), key=lambda i: abs(LTARGET[i] - L0))
    if chroma_cap is None: out[k] = brand.upper()
    return out, k

def scale_html(name, brand, anchor_note, **kw):
    cols, k = scale(brand, **kw)
    cells = ""
    for i, (st, c) in enumerate(zip(STEPS, cols)):
        ink_r, cream_r = cr(c, INK), cr(c, CREAM)
        fg, r = (INK, ink_r) if ink_r >= cream_r else (CREAM, cream_r)
        cells += f'<div{" class=anchor" if i == k and kw.get("chroma_cap") is None else ""} style="background:{c};color:{fg}"><b>{st}</b>{c}<br>{r:.1f}</div>'
    return f'<div><h4 style="font-size:1rem;margin:4px 0 8px">{name} <span class="sm">{anchor_note}</span></h4><div class="scale">{cells}</div></div>'

def a1():
    groups = [
        ("Shopping and orders", ["shopping-cart", "shopping-bag", "store", "package", "receipt", "truck", "bike", "wallet", "banknote", "credit-card", "tag", "percent"]),
        ("Place and contact", ["map-pin", "map", "navigation", "locate-fixed", "house", "phone", "headset", "message-circle"]),
        ("Actions", ["search", "funnel", "sliders-horizontal", "plus", "minus", "x", "check", "pencil", "trash", "eye", "share-2", "rotate-ccw", "log-out", "menu", "ellipsis", "list", "chevron-down", "chevron-up", "chevron-left", "chevron-right", "arrow-left", "arrow-right"]),
        ("Status and help", ["circle-check", "circle-alert", "triangle-alert", "info", "circle-question-mark", "bell", "bell-ring", "wifi-off", "clock", "calendar", "badge-check", "shield-check", "loader-circle"]),
        ("People and account", ["user", "users", "heart", "star", "camera", "image", "settings", "chart-column"]),
        ("Plants and care", ["leaf", "sprout", "flower-2", "tree-deciduous", "sun", "moon", "droplets", "shovel"]),
    ]
    h = '<div class="igrid">'
    n = 0
    for title, names in groups:
        h += f'<h4>{title}</h4>'
        for nm in names:
            h += f'<figure>{I(nm, 28, 2)}{nm}</figure>'; n += 1
    h += '<h4>Drawn for Nursery Panda (new)</h4>'
    for nm, lbl in (("pot", "pot"), ("watering-can", "watering can"), ("soil-bag", "soil bag"), ("greenhouse", "greenhouse")):
        h += f'<figure class="new">{I(nm, 36, 2)}{lbl}</figure>'; n += 1
    h += '</div>'
    return (f'<section class="opt" id="a1"><div class="wrap"><div class="opt-head"><h2>A1. Icon set</h2><p>{n} icons: {n - 4} from Lucide (ISC licence) and 4 drawn for the product on the same grid, same 2 px round line. '
            f'If a screen needs another icon, it is added here first. <span class="plan">Plan step 2.7.</span></p></div>{h}</div></section>')

def a2():
    rows = [
        ("Cart", "basket, bag, trolley", "One word for the same thing everywhere."),
        ("Nursery", "shop, store, seller (to customers)", "Customers see nurseries. In the vendor portal it says your nursery."),
        ("Vendor", "merchant, partner", "Only inside the vendor portal and admin."),
        ("Rider", "driver, courier, agent", "Same word in the rider app and in messages to customers."),
        ("Place order", "Buy now, Checkout now, Submit", "The button on the last step says exactly what happens."),
        ("Sign in, Create account", "Log in, Login, Register", "Same words on every screen."),
        ("Add (on cards), Add to cart (on plant page)", "Buy, Get", "Short on a small card, full on the page."),
        ("Cash on delivery", "COD, Pay later", "Written out in full on screen."),
        ("PKR 1,200", "Rs 1,200, Rs. 1200, 1,200 rupees, PKR 1200.00", "Final format is decision 13C: PKR, a space, comma for thousands, no decimals."),
        ("35 min, Today by 6 pm, 3:05 pm", "35 minutes approx, 15:05", "Numbers and a 12-hour clock with am or pm."),
        ("Error: what failed, then what to do", "Oops, Sorry, Something went wrong", "Example: Orders did not load. Check your connection and try again."),
        ("Never used anywhere", "seamless, effortless, curated, journey, unlock, elevate, discover, oops, sorry, exclamation marks", "Voice C, locked on 9 Dec."),
    ]
    t = '<table class="words"><thead><tr><th>We write</th><th>We do not write</th><th>Note</th></tr></thead><tbody>' + "".join(f"<tr><td>{esc(a)}</td><td><s>{esc(b)}</s></td><td>{esc(c)}</td></tr>" for a, b, c in rows) + "</tbody></table>"
    return (f'<section class="opt" id="a2"><div class="wrap"><div class="opt-head"><h2>A2. Words we use</h2><p>The short vocabulary that keeps every screen sounding the same. Finishes the word list in step 2.2. '
            f'<span class="plan">Plan step 2.2.</span></p></div><div class="scroll-x">{t}</div></div></section>')

def a3():
    rows = [
        ("Colour", "Bright pink or red, flat and loud.", "Forest, sprout and cream. Terracotta in light mode only."),
        ("Mark", "A flat panda face.", "A seal with the panda and a sprout, plus a mascot panda in a pot. Script wordmark with by HortiClub."),
        ("Shape", "Soft, large rounded cards and pill buttons.", "Crisp corners, 2 px outlines and a hard offset shadow."),
        ("First screen", "Offers and promotions first.", "Location and search first, then nurseries near you."),
        ("Voice", "Promotional, exclamation marks, urgency.", "Facts, then the next step. No exclamation marks."),
        ("Cart rule", "Many restaurants are possible in one order.", "One nursery per order. Adding from another nursery asks: Your cart has plants from Sample nursery. Start a new cart?"),
        ("Plants", "Not applicable.", "Care facts on every plant: light, water, size. Numbers over adjectives."),
        ("Payments", "Cards and wallets.", "Cash on delivery at launch."),
    ]
    t = '<table class="words"><thead><tr><th>Area</th><th>Typical food-delivery app</th><th>Nursery Panda</th></tr></thead><tbody>' + "".join(f"<tr><td>{esc(a)}</td><td>{esc(b)}</td><td>{esc(c)}</td></tr>" for a, b, c in rows) + "</tbody></table>"
    return (f'<section class="opt" id="a3"><div class="wrap"><div class="opt-head"><h2>A3. How it differs from a food-delivery app</h2><p>You asked that it must not look like Foodpanda. These are the points the design holds to, so any screen can be checked against them. '
            f'<span class="plan">Plan step 2.2.</span></p></div><div class="scroll-x">{t}</div></div></section>')

def a4():
    poses = [("Happy", "Order placed, welcome, success messages."), ("Delivering", "Order on the way, rider screens."), ("Empty cart", "Empty cart, no orders, no results."),
             ("Error", "Rare, page not found, server trouble. Looks puzzled, never guilty."), ("Loading", "App start screen, with the growing sprout. Lists use skeleton shapes (23A)."), ("Order done", "Delivered, review prompt.")]
    li = "".join(f"<tr><td>{esc(a)}</td><td>{esc(b)}</td></tr>" for a, b in poses)
    return (f'<section class="opt" id="a4"><div class="wrap"><div class="opt-head"><h2>A4. Mascot poses</h2><p>Six poses, as written in step 2.3. I draw all six at once after you approve the list, then show them on the logo page. '
            f'<span class="plan">Plan step 2.3.</span></p></div><table class="words"><thead><tr><th>Pose</th><th>Where it appears</th></tr></thead><tbody>{li}</tbody></table></div></section>')

def a5():
    fo = scale_html("Forest", FOREST, "brand colour is step 800")
    sp = scale_html("Sprout", SPROUT, "brand colour is step 200")
    te = scale_html("Terracotta", TERRA, "brand colour is step 500, light mode only")
    nl, _ = NEUTRALS["a"]
    ne = scale_html("Neutral (green-tinted, decision 10A)", "#56685E", "from the lightest page tint to near-black", chroma_cap=0.022, hue=165)
    return (f'<section class="opt" id="a5"><div class="wrap"><div class="opt-head"><h2>A5. Colour scales</h2><p>Ten steps for each family, from 50 (lightest) to 900 (darkest). Each swatch shows the hex and the best contrast it reaches with ink or cream text. '
            f'The brand colour keeps its exact hex and its step is outlined. Components only use the roles built from these, never a raw step. Terracotta steps are never used in dark mode. <span class="plan">Plan step 2.4.</span></p></div>'
            f'<div style="display:grid;gap:18px">{fo}{sp}{te}{ne}</div></div></section>')

# ===================================================================
# PAGE
# ===================================================================
PARTS = [
    (8, "Part 1. Colour, type and language", "Steps 2.4 and 2.5. Decisions 8 to 14.", [d8, d9, d10, d11, d12, d13, d14]),
    (15, "Part 2. How things feel when you use them", "Steps 2.6 and 2.10. Decisions 15 to 24: buttons, cards, focus, fields, small controls, menus, dialogs, messages, loading and add to cart.", [d15, d16, d17, d18, d19, d20, d21, d22, d23, d24]),
    (25, "Part 3. Movement across the page", "Step 2.6. Decisions 25 to 28: page changes, content appearing, the header and scrollbars.", [d25, d26, d27, d28]),
    (29, "Part 4. How components and layouts look", "Steps 2.7 and 2.11 to 2.14. Decisions 29 to 41.", [d29, d30, d31, d32, d33, d34, d35, d36, d37, d38, d39, d40, d41]),
    (42, "Part 5. Rider app and phone apps", "Steps 2.6 and 2.12. Decisions 42 to 45.", [d42, d43, d44, d45]),
]

STEP_ROWS = [
    ("2.1", "Inventory what exists and what is needed", "done", "Done", "Finished 9 Dec."),
    ("2.2", "Lock the brand foundation", "dec", "Decided", "Voice, colours, fonts, word list (A2) and differences from food apps (A3) are all settled."),
    ("2.3", "Final logo and mascot", "most", "Poses next", "Logo, wordmark, mascot, favicon and app icons are locked. The six poses are approved and get drawn next."),
    ("2.4", "Colour system", "dec", "Decided", "Decisions 8 to 11 and the scales in A5 are settled. The token file is written in 2.8."),
    ("2.5", "Typography", "dec", "Decided", "Decisions 12 to 14 are settled."),
    ("2.6", "Layout and feel tokens", "dec", "Decided", "Shape, depth, motion, hover, press, focus and page movement are settled (decisions 15 to 28)."),
    ("2.7", "Icons, illustration and photography", "most", "Mostly decided", "Icon set approved (A1). Empty screens and photo shapes decided. Card payment marks are follow-up F3."),
    ("2.8", "Design-system repo and token pipeline", "most", "Next", "The repo and this site are live. The token file and build start now, from your answers."),
    ("2.9", "One component in all three stacks", "todo", "Not started", "Needs the tokens. No decisions from you."),
    ("2.10", "Web components, basics", "dec", "Look decided", "How they look is decided in 15 to 24. Building them needs no more questions."),
    ("2.11", "Web components, shopping and data", "most", "Mostly decided", "Look decided in 29 to 33 and 36 to 41. The plant card with size picker is follow-up F1."),
    ("2.12", "Phone app components", "dec", "Look decided", "How they look is decided in 41 to 45."),
    ("2.13", "The living style guide page", "most", "Draft live", "This site is the draft. It becomes the full guide once the tokens exist. No decisions from you."),
    ("2.14", "Patterns and key screens", "most", "Mostly decided", "Home and header structure decided (34, 35). The city picker is follow-up F2. You review the finished customer and vendor screens."),
    ("2.15", "Enforce the rule in every repo", "todo", "Not started", "No decisions from you."),
    ("2.16", "Budgets and automatic checks", "todo", "Not started", "No decisions from you."),
    ("2.17", "Review rounds and sign-off of v1.0", "todo", "Not started", "You review and approve."),
]

def page():
    h = '<main id="main"><div class="wrap"><div class="head"><h1>Decisions, batch 2</h1>'
    h += ('<p class="lede">Answered by you on 9 Dec 2026, 2:18 pm PKT. The option you chose is outlined and tagged Chosen. Where it differs from mine, my pick stays visible in grey. '
          'All 38 decisions and the 5 approvals are recorded. Three follow-ups your answers raised are on the next page, Decisions 3, and those are answered too (F1A, F2A, F3A).</p></div>')
    h += ('<div class="replybox"><h2>What changed after your answers</h2><ul class="sm" style="margin:0;padding-left:20px;display:grid;gap:4px">'
          '<li><b>Price format is PKR 1,200</b> (13C). The word list in A2 now says so.</li>'
          '<li><b>Loading is skeleton shapes</b> (23A). The growing sprout stays only on the app start screen; that is my call, tell me if you want it elsewhere.</li>'
          '<li><b>Plant card has a size picker built in</b> (30D, like the Nurseries store). Follow-up F1 compares chips with a dropdown.</li>'
          '<li><b>Header gets a city picker</b> (35B plus F2). Follow-up F2 has three placements.</li>'
          '<li><b>Checkbox tick fixed.</b> It was nearly invisible in light mode because a style rule outranked the checked colour.</li>'
          '<li><b>Money system noted.</b> A proper income and money system, like Foodpanda has, comes after launch: rider earnings, vendor payouts, a wallet. It is on the tracker.</li></ul></div>')
    h += '<h2 style="font-size:1.75rem;margin:8px 0 12px">Where Phase 2 stands</h2>'
    rows = "".join(f'<tr><td>{n}</td><td>{esc(t)}</td><td><span class="st {c}">{esc(sx)}</span></td><td>{esc(d)}</td></tr>' for n, t, c, sx, d in STEP_ROWS)
    h += f'<div class="scroll-x"><table class="steps"><thead><tr><th>Step</th><th>What</th><th>Status</th><th>What happens to it</th></tr></thead><tbody>{rows}</tbody></table></div>'
    h += ('<p class="sm" style="margin-top:12px;max-width:70ch">1 of 17 is ticked off, because a step is ticked only when it is done and tested. Every decision for steps 2.4 to 2.7 and for how components look is now made. '
          'Next I write the token file (2.8), draw the six mascot poses (2.3) and start the components. Your remaining work is the three follow-ups, your review of the key screens at 2.14 and the sign-off at 2.17.</p>')
    h += '<ul class="jump" aria-label="Jump to a part">' + "".join(f'<li><a href="#p{n}">{esc(t.split(". ", 1)[1])}</a></li>' for n, t, _, _ in PARTS) + '<li><a href="#a1">Approvals A1 to A5</a></li></ul></div>'
    for n, title, sub, fns in PARTS:
        h += f'<section class="part" id="p{n}"><div class="wrap"><h2>{esc(title)}</h2><p>{esc(sub)}</p></div></section>'
        for fn in fns:
            h += fn()
    h += '<section class="part" id="approvals"><div class="wrap"><h2>Approvals</h2><p>All five approved on 9 Dec 2026, 2:18 pm PKT, with the notes below.</p></div></section>'
    h += approved(a1(), "Approved. Card payments get an obvious Visa mark, like other stores. Follow-up F3 shows it.")
    h += approved(a2(), "Approved. The price row now follows your choice of PKR (13C).")
    h += approved(a3(), "Approved. Noted: you want a proper income and money system like Foodpanda has, eventually. It is on the tracker as a later phase and does not change launch screens.")
    h += approved(a4(), "Approved. Since you chose skeleton loaders (23A), the Loading pose is used on the app start screen only.")
    h += approved(a5(), "Approved.")
    return h + '</main>'

EXTRA_HEAD = '<link rel="stylesheet" href="d2.css">'
EXTRA_JS = '<script src="d2.js"></script>'
