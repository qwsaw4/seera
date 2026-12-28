# -*- coding: utf-8 -*-
"""Build horizontals.png and horizontals-ar.png from the 600px rasters.

Each brand's horizontal lockup large, then the same lockup at the two sizes a horizontal
actually gets used at (110 and 60), so the sheet answers "does this hold at size" rather
than only showing the big version. Regenerate after any change to the marks or to horiz.py:

    python3 horizontals_sheet.py
"""
import sys
sys.path.insert(0, '/workspace/seera-brand')
from PIL import Image

SQ = "/downloads/seera-brand"
CREAM = {"mazag": "#F5ECDE", "bayad": "#F6F2EA", "kheet": "#F1EAE1", "zero": "#EFEBE3"}
ORDER = ["mazag", "bayad", "kheet", "zero"]
ROW = 300
W = 1200


def row(brand, ar):
    suf = "-ar" if ar else ""
    big = Image.open("%s/%s-%s-600.png" % (SQ, "hza" if ar else "hz", brand)).convert("RGB")
    h = 230
    big = big.resize((int(big.width * h / big.height), h), Image.LANCZOS)
    band = Image.new("RGB", (W, ROW), CREAM[brand])
    band.paste(big, (48, (ROW - h) // 2))
    x = W - 48
    for target in (60, 110):
        im = Image.open("%s/%s-%s-600.png" % (SQ, "hza" if ar else "hz", brand)).convert("RGB")
        im = im.resize((int(im.width * target / im.height), target), Image.LANCZOS)
        x -= im.width
        band.paste(im, (x, (ROW - target) // 2))
        x -= 56
    return band


def sheet(ar):
    out = Image.new("RGB", (W, ROW * len(ORDER)), "#FFFFFF")
    for i, b in enumerate(ORDER):
        out.paste(row(b, ar), (0, i * ROW))
    name = "horizontals-ar.png" if ar else "horizontals.png"
    out.save("%s/%s" % (SQ, name))
    print(name, out.size)


if __name__ == "__main__":
    sheet(False)
    sheet(True)
