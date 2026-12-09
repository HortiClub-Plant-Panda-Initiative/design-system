"""Decisions 3: three follow-ups raised by the answers to batch 2 (9 Dec 2026)."""
import gen_marks2 as m2
from d2 import I, grp, stage, esc, variant_card, vc_stage

CHOSEN3 = {"F1A": "Size chips.", "F2A": "City button beside the logo.", "F3A": "Full-colour marks. Third-party brand artwork keeps its own colours, as a documented exception to the colour rule, and is listed in the style guide."}

def fopt(label, title, desc, body, rec=False, note=""):
    ch = label in CHOSEN3
    tag = '<span class="tag pick">Chosen</span>' if ch else ('<span class="tag was">My pick</span>' if rec else "")
    n = f'<p class="desc onote">{esc(note)}</p>' if note else ""
    return f'<div class="optcard{" chosen" if ch else ""}"><h3>{label}. {esc(title)} {tag}</h3><p class="desc">{esc(desc)}</p>{body}{n}</div>'

# ---------- F1: plant card with size picker ----------
def f1():
    a = vc_stage("chips")
    b = vc_stage("select")
    return grp("F1", "Plant card with the size picker built in", "2.11",
               "You asked for the card to carry the size picker and Add to cart, like the Nurseries store. Both options show the discount badge, care tags, struck-through old price and the Add button that turns into Added (24A). Pick a size to see the price change.",
               fopt("F1A", "Size chips", "Each size is a chip under the price. One tap picks it.", a, rec=True,
                    note="Every size visible at once, one tap. With more than five sizes the card switches to a dropdown by itself.")
               + fopt("F1B", "Dropdown", "A compact select under the price.", b,
                      note="Handles any number of sizes in the same height. One extra tap to see the sizes."), 2)

# ---------- F2: city picker ----------
CITIES = ["Faisalabad", "Lahore", "Islamabad", "Karachi"]

def city_panel(right=False):
    mi = "".join(f'<button class="mi" role="menuitemradio" aria-checked="{"true" if i == 0 else "false"}" data-v="{c}"><span>{c}</span>{I("check", 18, 2.6)}</button>' for i, c in enumerate(CITIES))
    return (f'<div class="menu cityp{" right" if right else ""}" role="menu"><p class="cp-h">Where should we deliver?</p>'
            f'<button class="mi use plain" type="button">{I("locate-fixed", 18)}<span>Use my current location</span></button><p class="cp-or">Or choose a city</p>{mi}</div>')

def city_btn(cls="loc", right=False):
    return (f'<div class="menu-wrap" data-menu><button class="{cls}" type="button" data-menu-btn aria-haspopup="true" aria-expanded="false">{I("map-pin", 16)}<span data-menu-label>Faisalabad</span>{I("chevron-down", 16)}</button>'
            f'{city_panel(right)}</div>')

def f2():
    logo = f'<span class="lg">{m2.seal(False, simple=True)}Nursery Panda</span>'
    cart = f'<span class="cartbtn" style="width:40px;height:40px;border-radius:8px">{I("shopping-cart", 20)}</span>'
    srch = f'<span class="srch">{I("search", 18)}Search plants and nurseries</span>'
    signin = '<a class="link" href="#dF2" onclick="return false">Sign in</a>'
    cats = lambda extra="": ('<div class="hdr2 vis"><div class="cats"><a class="on" href="#dF2" onclick="return false">All</a><a href="#dF2" onclick="return false">Indoor</a><a href="#dF2" onclick="return false">Outdoor</a>'
                              '<a href="#dF2" onclick="return false">Flowering</a><a href="#dF2" onclick="return false">Herbs</a><a href="#dF2" onclick="return false">Pots</a><a href="#dF2" onclick="return false">Soil</a></div>' + extra + '</div>')
    hint = '<div class="lbl">Click the city.</div>'
    ex = ' style="min-height:340px"'
    a = stage(f'<div class="hdrwrap vis"><div class="hdr">{logo}{city_btn()}{srch}<span class="rt">{signin}{cart}</span></div>{cats()}</div>{hint}', "pg", extra=ex)
    b = stage(f'<div class="hdrwrap vis"><div class="locbar"><span>Delivering to {city_btn("lnk")}</span><span class="sm">Plants from nurseries in your city</span></div><div class="hdr">{logo}{srch}<span class="rt">{signin}{cart}</span></div>{cats()}</div>{hint}', "pg", extra=ex)
    c = stage(f'<div class="hdrwrap vis"><div class="hdr">{logo}{srch}<span class="rt">{signin}{cart}</span></div>{cats(f"<span class=cityend>{city_btn(chr(108)+chr(111)+chr(99), True)}</span>")}</div>{hint}', "pg", extra=ex)
    phone = stage(f'<div class="phh"><div class="r1">{logo}{cart}</div><div class="phloc">{I("map-pin", 18)}<b>Faisalabad</b>{I("chevron-down", 18)}</div><div class="srch">{I("search", 18)}Search plants and nurseries</div>'
                  f'<div class="cats"><span class="on">All</span><span>Indoor</span><span>Outdoor</span><span>Flowering</span></div></div><div class="lbl">On phones, whichever option you choose: a full-width city row above the search. Tapping it opens the list as a sheet (decision 20B).</div>', "pg")
    return grp("F2", "City picker in the header", "2.14",
               "The header must let people change city, as Foodpanda keeps the delivery address in its bar. These are three places for it, built on the two-row header you chose (35B). The list is a sample; the real one is the cities Nursery Panda serves. The panel also offers Use my current location, as the site does today.",
               fopt("F2A", "City button beside the logo", "The city sits in the top row between the logo and the search, on every page.", a, rec=True,
                    note="Always in the same place, and it matches how the site works today. The top row is busier.")
               + fopt("F2B", "Delivering to bar above the header", "A slim bar above the header says Delivering to, then the city. Closest to Foodpanda's address line.", b,
                      note="Very clear on the first visit. Adds a row of height on every page.")
               + fopt("F2C", "City at the end of the category row", "The city button sits at the right end of the category row.", c,
                      note="Keeps the top row clean. Easiest to miss.")
               + fopt("F2P", "On phones (all options)", "One city row, full width, above the search.", phone, note="Same on every option, so phones do not depend on this choice."), 1)

# ---------- F3: payment marks ----------
def visa(mono=False):
    fill = "currentColor" if mono else "#1A1F71"
    return (f'<span class="pmk{" mono" if mono else ""}"><svg width="40" height="20" viewBox="0 0 40 20" role="img" aria-label="Visa">'
            f'<text x="20" y="15.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-style="italic" font-size="16" letter-spacing="-.6" fill="{fill}">VISA</text></svg></span>')

def mastercard(mono=False):
    if mono:
        inner = '<circle cx="15" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="25" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/>'
    else:
        inner = ('<circle cx="15" cy="10" r="8" fill="#EB001B"/><circle cx="25" cy="10" r="8" fill="#F79E1B"/>'
                 '<path d="M20 3.07A8 8 0 0 0 20 16.93A8 8 0 0 0 20 3.07Z" fill="#FF5F00"/>')
    return f'<span class="pmk{" mono" if mono else ""}"><svg width="40" height="20" viewBox="0 0 40 20" role="img" aria-label="Mastercard">{inner}</svg></span>'

def pay_stage(mono):
    tiles = (f'<div class="tiles2"><label class="tile2"><input type="radio" name="pay{int(mono)}" checked><span class="paytile"><span class="ic">{I("banknote", 22)}<b>Cash on delivery</b></span><small>Pay the rider</small></span><span class="tick">{I("check", 16, 3)}</span></label>'
             f'<label class="tile2"><input type="radio" name="pay{int(mono)}"><span class="paytile"><span class="pmrow">{visa(mono)}{mastercard(mono)}</span><small>Debit or credit card</small></span><span class="tick">{I("check", 16, 3)}</span></label></div>')
    saved = f'<div class="savedcard">{visa(mono)}<span><b>Visa ending 4242</b><br><span class="sm">Expires 08/28</span></span></div>'
    return stage(f'{tiles}{saved}<div class="lbl">Sample screens. Cards are drawn as a payment option; Cash on delivery is the launch method.</div>', "pg")

def f3():
    return grp("F3", "Card payment marks", "2.7",
               "You asked for an obvious Visa icon, like other stores show. These are two ways to draw the Visa and Mastercard marks next to the card option. The marks here are simplified drawings; the real build uses the official artwork from Visa and Mastercard.",
               fopt("F3A", "Full-colour marks", "The marks keep their own colours, on a white chip.", pay_stage(False), rec=True,
                    note="Recognised at a glance, which is the point of showing them. It is the one place outside our palette, so the design system lists payment marks as third-party artwork.")
               + fopt("F3B", "One-colour marks", "The same marks drawn in the text colour, in an outlined chip.", pay_stage(True),
                      note="Matches the palette exactly. Slightly slower to recognise."), 2)

def page():
    h = '<main id="main"><div class="wrap"><div class="head"><h1>Decisions 3: follow-ups</h1>'
    h += ('<p class="lede">Answered on 9 Dec 2026, 2:39 pm PKT: F1A, F2A and F3A, all three of my picks. Nothing is open on the design side now. '
          'The token file (step 2.8) and the mascot poses (step 2.3) are next.</p></div>')
    h += ('<div class="replybox"><h2>Recorded answers</h2><p><b>F1</b> size chips in the plant card. <b>F2</b> city button beside the logo. <b>F3</b> full-colour Visa and Mastercard marks on a white chip. '
          'F3A is the one exception to the rule that every colour comes from the design system, because the card brands own their colours. It gets listed in the style guide.</p></div></div>')
    h += f1() + f2() + f3()
    return h + '</main>'
