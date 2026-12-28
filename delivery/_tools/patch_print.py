#!/usr/bin/env python3
"""Prepare a designer print PDF for the pack without touching the artwork.

    python3 patch_print.py --in SRC.pdf --out DST.pdf --blank-name

Two edits, both additive and both verified:

  --blank-name   paint the page's own cream over the «الاسم» placeholder so the
                 name line is blank, leaving the rule under it untouched.

Nothing else is altered. The cream is measured from the file itself, not
assumed, so a corrected export with a different background still patches
cleanly. Every edit is checked by rendering the patched area and comparing it
to the background: if one pixel of the placeholder survives, the script exits
non-zero and writes no output.
"""
import argparse, os, re, sys
import pymupdf
from PIL import Image

MM = 72 / 25.4


def stream_text(doc):
    out = b""
    for x in doc[0].get_contents():
        out += doc.xref_stream(x) or b""
    return out.decode("latin-1")


def cmyk_fills(txt):
    """distinct 4-number CMYK fill values, in document order"""
    seen = []
    for m in re.finditer(r"([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+k(?![A-Za-z])", txt):
        v = tuple(float(x) for x in m.group(1, 2, 3, 4))
        if v not in seen:
            seen.append(v)
    return seen


def render_cmyk(values):
    """render each CMYK value through the same engine, return RGB list"""
    n = len(values)
    doc = pymupdf.open()
    page = doc.new_page(width=200, height=20 * n)
    for i, v in enumerate(values):
        page.draw_rect(pymupdf.Rect(0, 20 * i, 200, 20 * (i + 1)),
                       color=None, fill=v, fill_opacity=1)
    pix = page.get_pixmap(dpi=72)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    out = []
    for i in range(n):
        out.append(im.getpixel((im.width // 2, int((20 * i + 10)))))
    doc.close()
    return out


def background_rgb(page, txt):
    """the cream: the CMYK fill whose render covers most of the page"""
    d = page.parent
    pix = page.get_pixmap(dpi=40)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    from collections import Counter
    c = Counter(im.getdata())
    return c.most_common(1)[0][0]


def find_name_rule(page):
    """the long thin horizontal rule in the middle of the page"""
    h = page.rect.height / MM
    best = None
    for dr in page.get_drawings():
        r = dr["rect"]
        a, b, c, e = (r.x0 / MM - 3, r.y0 / MM - 3, r.x1 / MM - 3, r.y1 / MM - 3)
        w, ht = c - a, e - b
        if w > 100 and ht < 1.5 and h * 0.33 < b < h * 0.67:
            if best is None or w > best[0]:
                best = (w, a, b, c, e)
    return best


def find_placeholder(page, rule):
    """glyph paths sitting just above the rule, inside its span"""
    _, rx0, ry0, rx1, ry1 = rule
    hits = []
    for dr in page.get_drawings():
        r = dr["rect"]
        a, b, c, e = (r.x0 / MM - 3, r.y0 / MM - 3, r.x1 / MM - 3, r.y1 / MM - 3)
        if e <= ry0 + 0.05 and b >= ry0 - 18 and c > rx0 and a < rx1 and (c - a) < 45 and (e - b) < 14:
            hits.append((a, b, c, e))
    if not hits:
        return None
    return (min(h[0] for h in hits), min(h[1] for h in hits),
            max(h[2] for h in hits), max(h[3] for h in hits))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--in", dest="src", required=True)
    ap.add_argument("--out", dest="dst", required=True)
    ap.add_argument("--blank-name", action="store_true")
    ap.add_argument("--pad-x", type=float, default=7.0, help="mm of cream either side of the placeholder")
    ap.add_argument("--pad-top", type=float, default=1.5, help="mm of cream above it")
    ap.add_argument("--gap", type=float, default=0.7, help="mm of clearance above the rule")
    a = ap.parse_args()

    doc = pymupdf.open(a.src)
    page = doc[0]
    txt = stream_text(doc)
    fills = cmyk_fills(txt)
    rgbs = render_cmyk(fills)
    bg = background_rgb(page, txt)
    match = [f for f, r in zip(fills, rgbs) if r == bg]
    if not match:
        raise SystemExit("could not identify the page cream among %s" % (fills,))
    cream = match[0]
    print("cream fill      %s  renders %s" % (cream, bg))

    rect = None
    if a.blank_name:
        rule = find_name_rule(page)
        if rule is None:
            raise SystemExit("no name rule found - refusing to guess")
        print("name rule       trim x %.2f..%.2f  y %.2f..%.2f mm" % (rule[1], rule[3], rule[2], rule[4]))
        ph = find_placeholder(page, rule)
        if ph is None:
            raise SystemExit("no placeholder found above the rule")
        print("placeholder     trim x %.2f..%.2f  y %.2f..%.2f mm" % (ph[0], ph[2], ph[1], ph[3]))
        x0 = ph[0] - a.pad_x
        x1 = ph[2] + a.pad_x
        y0 = ph[1] - a.pad_top
        y1 = rule[2] - a.gap
        rect = (x0, y0, x1, y1)
        print("patch           trim x %.2f..%.2f  y %.2f..%.2f mm" % (rect[0], rect[2], rect[1], rect[3]))

    if rect is None:
        raise SystemExit("nothing to do")

    # page space, origin bottom-left
    H = page.rect.height
    px0 = (rect[0] + 3.0) * MM
    px1 = (rect[2] + 3.0) * MM
    py1 = H - (rect[1] + 3.0) * MM     # top edge in pdf coords
    py0 = H - (rect[3] + 3.0) * MM     # bottom edge
    op = ("\nq %s k %.4f %.4f %.4f %.4f re f Q\n" % (
        " ".join("%.6f" % v for v in cream), px0, py0, px1 - px0, py1 - py0))

    page.wrap_contents()
    xref = page.get_contents()[0]
    data = doc.xref_stream(xref)
    doc.update_stream(xref, data + op.encode("latin-1"))

    tmp = a.dst + ".tmp"
    doc.save(tmp, garbage=4, deflate=True, no_new_id=True)   # keep the source /ID: a rebuild must be byte-identical
    doc.close()

    # ---- verify on the saved file -------------------------------------
    chk = pymupdf.open(tmp)
    p = chk[0]
    pix = p.get_pixmap(dpi=300)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    s = 300 / 25.4
    bad = 0
    total = 0
    for yy in range(int((rect[1] + 3.0) * s), int((rect[3] + 3.0) * s)):
        for xx in range(int((rect[0] + 3.0) * s), int((rect[2] + 3.0) * s)):
            total += 1
            if im.getpixel((xx, yy)) != bg:
                bad += 1
    t2 = stream_text(chk)
    rgb_ops = len(re.findall(r"(?<![\d.])[\d.]+ [\d.]+ [\d.]+ (rg|RG)\b", t2))
    imgs = len(p.get_images(full=True))
    fonts = len(p.get_fonts(full=True))
    print("verify          patch pixels %d, not cream %d" % (total, bad))
    print("verify          RGB operators %d, images %d, fonts %d" % (rgb_ops, imgs, fonts))
    chk.close()
    if bad or rgb_ops or imgs or fonts:
        os.remove(tmp)
        raise SystemExit("FAILED verification - no output written")
    os.replace(tmp, a.dst)
    print("written         %s  (%d bytes)" % (a.dst, os.path.getsize(a.dst)))


if __name__ == "__main__":
    main()
