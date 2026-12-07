# Lilita One'da eksik Türkçe harfleri (Ş ş Ğ ğ İ) fonttaki parçalardan üretir
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen
import sys
src, out = sys.argv[1], sys.argv[2]
f = TTFont(src)
gs = f.getGlyphSet()
def bounds(name):
    bp = BoundsPen(gs); gs[name].draw(bp); return bp.bounds
def center(name):
    b = bounds(name); return (b[0] + b[2]) / 2

def contours(name):
    rp = RecordingPen(); gs[name].draw(rp)
    cs, cur = [], []
    for op in rp.value:
        cur.append(op)
        if op[0] in ("closePath", "endPath"):
            cs.append(cur); cur = []
    return cs

def replay(ops, pen):
    for op, args in ops:
        getattr(pen, op)(*args)

def cbounds(ops):
    xs = [p[0] for op, a in ops for p in a]; ys = [p[1] for op, a in ops for p in a]
    return min(xs), min(ys), max(xs), max(ys)

# i'nin noktası
dot = [c for c in contours("i") if cbounds(c)[1] > 520]
dx0, dy0, dx1, dy1 = cbounds([op for c in dot for op in c])
dotc = (dx0 + dx1) / 2

def breve(pen, cx, y0):
    W, H, T = 250, 132, 74
    x = cx - W / 2
    p = lambda a, b: (x + a, y0 + b)
    pen.moveTo(p(0, H))
    pen.qCurveTo(p(0, 0), p(W / 2, 0))
    pen.qCurveTo(p(W, 0), p(W, H))
    pen.lineTo(p(W - T, H))
    pen.qCurveTo(p(W - T, T), p(W / 2, T))
    pen.qCurveTo(p(T, T), p(T, H))
    pen.closePath()

def make(base, extra):
    pen = TTGlyphPen(gs)
    gs[base].draw(pen)
    extra(pen)
    return pen.glyph()

new = {}
cx = center("cedilla")
new["Scedilla"] = ("S", 0x015E, lambda pen: gs["cedilla"].draw(TransformPen(pen, (1, 0, 0, 1, center("S") - cx, -10))))
new["scedilla"] = ("s", 0x015F, lambda pen: gs["cedilla"].draw(TransformPen(pen, (1, 0, 0, 1, center("s") - cx, -10))))
new["Gbreve"] = ("G", 0x011E, lambda pen: breve(pen, center("G"), 760))
new["gbreve"] = ("g", 0x011F, lambda pen: breve(pen, center("g"), 565))
def idot(pen):
    tp = TransformPen(pen, (1, 0, 0, 1, center("I") - dotc, 755 - dy0))
    for c in dot: replay(c, tp)
new["Idotaccent"] = ("I", 0x0130, idot)

order = f.getGlyphOrder()
for name, (base, cp, extra) in new.items():
    g = make(base, extra)
    f["glyf"][name] = g
    f["hmtx"][name] = f["hmtx"][base]
    if name not in order: order.append(name)
    for t in f["cmap"].tables:
        if t.isUnicode(): t.cmap[cp] = name
f.setGlyphOrder(order)
f["maxp"].numGlyphs = len(order)
if "post" in f and hasattr(f["post"], "extraNames"):
    f["post"].formatType = 3.0
f.flavor = "woff2"
f.save(out)
print("ok", out)
