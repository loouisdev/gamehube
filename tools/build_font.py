#!/usr/bin/env python3
"""Build the self-made 5x7 pixel font "Gamehube Pixel" as WOFF2.

Usage: PYTHONPATH=<dir with fonttools+brotli> python3 tools/build_font.py assets/fonts
"""
import sys, os

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

PX = 100
COLS = 5
CAP_TOP = 3          # rows 0..2 are for accents
CAP_BOTTOM = 9       # baseline sits under row 9

G = {}

def g(ch, art):
    """art: 7 rows of 5 chars, or a full 12-row grid when prefixed with 'full:'."""
    if art.startswith("full:"):
        rows = art[5:].strip("\n").split("\n")
    else:
        rows = art.strip("\n").split("\n")
        rows = ["00000"] * CAP_TOP + rows + ["00000"] * 2
    rows = [r.strip() for r in rows if r.strip() != ""]
    assert len(rows) == 12, (ch, len(rows), rows)
    for r in rows:
        assert len(r) == 5, (ch, r)
    G[ch] = rows

g("A", """
01110
10001
10001
11111
10001
10001
10001""")
g("B", """
11110
10001
10001
11110
10001
10001
11110""")
g("C", """
01110
10001
10000
10000
10000
10001
01110""")
g("D", """
11110
10001
10001
10001
10001
10001
11110""")
g("E", """
11111
10000
10000
11110
10000
10000
11111""")
g("F", """
11111
10000
10000
11110
10000
10000
10000""")
g("G", """
01110
10001
10000
10111
10001
10001
01111""")
g("H", """
10001
10001
10001
11111
10001
10001
10001""")
g("I", """
11111
00100
00100
00100
00100
00100
11111""")
g("J", """
00111
00010
00010
00010
00010
10010
01100""")
g("K", """
10001
10010
10100
11000
10100
10010
10001""")
g("L", """
10000
10000
10000
10000
10000
10000
11111""")
g("M", """
10001
11011
10101
10101
10001
10001
10001""")
g("N", """
10001
11001
10101
10011
10001
10001
10001""")
g("O", """
01110
10001
10001
10001
10001
10001
01110""")
g("P", """
11110
10001
10001
11110
10000
10000
10000""")
g("Q", """
01110
10001
10001
10001
10101
10010
01101""")
g("R", """
11110
10001
10001
11110
10100
10010
10001""")
g("S", """
01111
10000
10000
01110
00001
00001
11110""")
g("T", """
11111
00100
00100
00100
00100
00100
00100""")
g("U", """
10001
10001
10001
10001
10001
10001
01110""")
g("V", """
10001
10001
10001
10001
10001
01010
00100""")
g("W", """
10001
10001
10001
10101
10101
11011
10001""")
g("X", """
10001
10001
01010
00100
01010
10001
10001""")
g("Y", """
10001
10001
01010
00100
00100
00100
00100""")
g("Z", """
11111
00001
00010
00100
01000
10000
11111""")
g("0", """
01110
10001
10011
10101
11001
10001
01110""")
g("1", """
00100
01100
00100
00100
00100
00100
01110""")
g("2", """
01110
10001
00001
00110
01000
10000
11111""")
g("3", """
11111
00010
00100
00110
00001
10001
01110""")
g("4", """
00010
00110
01010
10010
11111
00010
00010""")
g("5", """
11111
10000
11110
00001
00001
10001
01110""")
g("6", """
00110
01000
10000
11110
10001
10001
01110""")
g("7", """
11111
00001
00010
00100
01000
01000
01000""")
g("8", """
01110
10001
10001
01110
10001
10001
01110""")
g("9", """
01110
10001
10001
01111
00001
00010
01100""")

# accents (rows 0..2)
ACUTE = ["00100", "00010", "00000"]
GRAVE = ["00010", "00100", "00000"]
CIRC = ["00100", "01010", "00000"]

def full(top12):
    while len(top12) < 12:
        top12 = top12 + ["00000"]
    return "full:\n" + "\n".join(top12)

g("Eacute", full(ACUTE + """
11111
10000
10000
11110
10000
10000
11111""".strip("\n").split("\n")))
g("Egrave", full(GRAVE + """
11111
10000
10000
11110
10000
10000
11111""".strip("\n").split("\n")))
g("Agrave", full(GRAVE + """
01110
10001
10001
11111
10001
10001
10001""".strip("\n").split("\n")))
g("Ccedilla", full(["00000"] * 3 + """
01110
10001
10000
10000
10000
10001
01110""".strip("\n").split("\n") + ["00110", "01100"]))
g("Ecircumflex", full(CIRC + """
11111
10000
10000
11110
10000
10000
11111""".strip("\n").split("\n")))
g("Ocircumflex", full(CIRC + """
01110
10001
10001
10001
10001
10001
01110""".strip("\n").split("\n")))

# punctuation
g("period", full(["00000"] * 8 + ["01100", "01100", "00000", "00000"]))
g("comma", full(["00000"] * 8 + ["00110", "00110", "01100", "00000"]))
g("colon", full(["00000"] * 5 + ["00110", "00110", "00000", "00110", "00110", "00000", "00000"]))
g("exclam", """
00100
00100
00100
00100
00100
00000
00100""")
g("question", """
01110
10001
00001
00010
00100
00000
00100""")
g("hyphen", """
00000
00000
00000
11111
00000
00000
00000""")
g("plus", """
00000
00100
00100
11111
00100
00100
00000""")
g("slash", """
00001
00001
00010
00100
01000
10000
10000""")
g("apostrophe", full(["00000", "00000", "00000", "00100", "00100", "01000"] + ["00000"] * 6))
g("quotedbl", full(["00000", "00000", "00000", "01010", "01010"] + ["00000"] * 7))
g("underscore", full(["00000"] * 9 + ["11111", "00000", "00000"]))
g("parenleft", """
00010
00100
01000
01000
01000
00100
00010""")
g("parenright", """
01000
00100
00010
00010
00010
00100
01000""")
g("ampersand", """
01100
10010
10100
01000
10101
10010
01101""")
g("numbersign", """
01010
01010
11111
01010
11111
01010
01010""")
g("percent", """
11001
11010
00010
00100
01000
01011
10011""")
g("asterisk", """
00000
10101
01110
11111
01110
10101
00000""")
g("equal", """
00000
00000
11111
00000
11111
00000
00000""")
g("less", """
00010
00100
01000
10000
01000
00100
00010""")
g("greater", """
01000
00100
00010
00001
00010
00100
01000""")
g("bullet", full(["00000"] * 5 + ["00100", "01110", "00100"] + ["00000"] * 4))
g("bar", """
00100
00100
00100
00100
00100
00100
00100""")

ADVANCE = {
    "period": 500, "comma": 500, "colon": 500, "apostrophe": 450, "exclam": 600,
    "hyphen": 600, "bullet": 600, "space": 450, "bar": 500, "quotedbl": 500,
}

CMAP = {" ": "space"}
for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
    CMAP[c] = c
    CMAP[c.lower()] = c
for c in "0123456789":
    CMAP[c] = c
punct = {
    ".": "period", ",": "comma", ":": "colon", "!": "exclam", "?": "question",
    "-": "hyphen", "+": "plus", "/": "slash", "'": "apostrophe", '"': "quotedbl",
    "_": "underscore", "(": "parenleft", ")": "parenright", "&": "ampersand",
    "#": "numbersign", "%": "percent", "*": "asterisk", "=": "equal",
    "<": "less", ">": "greater", "\u2022": "bullet", "\u00b7": "bullet",
    "\u2019": "apostrophe", "\u00ab": "less", "\u00bb": "greater", "|": "bar",
}
for k, v in punct.items():
    CMAP[k] = v
for k, v in {"\u00c9": "Eacute", "\u00c8": "Egrave", "\u00c0": "Agrave",
             "\u00c7": "Ccedilla", "\u00ca": "Ecircumflex", "\u00d4": "Ocircumflex"}.items():
    CMAP[k] = v


def glyph_from_rows(rows):
    pen = TTGlyphPen(None)
    for r, row in enumerate(rows):
        y0 = (CAP_BOTTOM - r) * PX
        c = 0
        while c < COLS:
            if row[c] == "1":
                start = c
                while c < COLS and row[c] == "1":
                    c += 1
                x0, x1 = start * PX, c * PX
                pen.moveTo((x0, y0))
                pen.lineTo((x0, y0 + PX))
                pen.lineTo((x1, y0 + PX))
                pen.lineTo((x1, y0))
                pen.closePath()
            else:
                c += 1
    return pen.glyph()


order = [".notdef", "space"] + list(G)
fb = FontBuilder(1200, isTTF=True)
fb.setupGlyphOrder(order)
fb.setupCharacterMap({ord(k): v for k, v in CMAP.items()})

EMPTY = ["00000"] * 12
glyphs = {".notdef": glyph_from_rows(EMPTY), "space": glyph_from_rows(EMPTY)}
metrics = {".notdef": (600, 0), "space": (ADVANCE["space"], 0)}
for name, rows in G.items():
    glyphs[name] = glyph_from_rows(rows)
    metrics[name] = (ADVANCE.get(name, 600), 0)

fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=1000, descent=-300)
fb.setupNameTable({
    "familyName": "Gamehube Pixel",
    "styleName": "Regular",
    "uniqueFontIdentifier": "GamehubePixel-Regular-1.0",
    "fullName": "Gamehube Pixel Regular",
    "version": "Version 1.0",
    "psName": "GamehubePixel-Regular",
    "manufacturer": "Louis (gamehube)",
    "designer": "Louis (gamehube)",
    "licenseDescription": "Self-made pixel font for gamehube. Free to use.",
})
fb.setupOS2(sTypoAscender=1000, sTypoDescender=-300, sTypoLineGap=0,
            usWinAscent=1000, usWinDescent=400, sxHeight=500, sCapHeight=700,
            usWeightClass=500, usWidthClass=5, achVendID="GHUB",
            fsType=0, fsSelection=0x40)
fb.setupPost()
fb.setupMaxp()

out_dir = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(out_dir, exist_ok=True)
ttf_path = os.path.join(out_dir, "gamehube-pixel.ttf")
fb.save(ttf_path)
f = TTFont(ttf_path)
f.flavor = "woff2"
woff2_path = os.path.join(out_dir, "gamehube-pixel.woff2")
f.save(woff2_path)
os.remove(ttf_path)
print("glyphs:", len(order), "woff2 bytes:", os.path.getsize(woff2_path))
