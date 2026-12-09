"""Turns text set in the open-licence (SIL OFL) script fonts in fonts-src/ into SVG outlines.
Shaping goes through HarfBuzz so ligatures and connecting forms are right."""
import io, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))

def _load(fname):
    path = os.path.join(HERE, "fonts-src", fname)
    data = open(path, "rb").read()
    tt = TTFont(io.BytesIO(data)); tt.flavor = None
    buf = io.BytesIO(); tt.save(buf); raw = buf.getvalue()
    face = hb.Face(hb.Blob(raw)); font = hb.Font(face)
    return TTFont(io.BytesIO(raw)), font, tt["head"].unitsPerEm

def outline(fname, text, size=100.0, tracking=0.0):
    """Returns (path_d, width, ascent_top, descent_bottom, x_min) in px at `size`, baseline at y=0, y down."""
    tt, font, upm = _load(fname)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": True, "calt": True})
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder()
    s = size / upm; x = 0.0; d = []; ymin = 1e9; ymax = -1e9; xmin = 1e9; xmax = -1e9
    global LAST_TIP; LAST_TIP = None
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}")
        tp = TransformPen(pen, (s, 0, 0, -s, x + pos.x_offset * s, -pos.y_offset * s))
        gs[name].draw(tp)
        cmd = pen.getCommands()
        if cmd:
            d.append(cmd)
            bp = BoundsPen(gs); gs[name].draw(bp)
            if gs[name].width and True:
                from fontTools.pens.recordingPen import RecordingPen
                rp = RecordingPen(); gs[name].draw(rp)
                pts = [pt for _, args in rp.value for pt in args if isinstance(pt, tuple) and len(pt) == 2 and all(isinstance(c, (int, float)) for c in pt)]
                if pts:
                    tx, ty = max(pts, key=lambda p: p[0])
                    LAST_TIP = (x + pos.x_offset * s + tx * s, -(ty * s))
            if bp.bounds:
                x0, y0, x1, y1 = bp.bounds
                xmin = min(xmin, x + x0 * s); xmax = max(xmax, x + x1 * s)
                ymin = min(ymin, -y1 * s); ymax = max(ymax, -y0 * s)
        x += pos.x_advance * s + tracking
    return " ".join(d), xmax - xmin, ymin, ymax, xmin

if __name__ == "__main__":
    for f in ["mr-dafoe", "great-vibes", "berkshire-swash", "norican", "yellowtail"]:
        d, w, t, b, x0 = outline(f"{f}-latin-400-normal.woff2", "Nursery Panda", 100)
        print(f, round(w), round(t), round(b), round(x0), len(d))
