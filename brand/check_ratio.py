# -*- coding: utf-8 -*-
"""Mark-to-wordmark ratio: the card against the horizontal, one rule on both sides.

The rule, and the only one this file implements: the mark's ink HEIGHT over the Arabic word's ink
BODY, with detached dots excluded. A dot sits above its letter with a gap, so a raw row-profile of
the wordmark counts it as extra height and the ratio drops - which is how خيط's horizontal came to
be reported 20% under its card when it was within 0.006. The body is the largest contiguous ink
row-block in the wordmark region; a dot is a smaller block separated from it. That is the whole
test, and it is here as code because a rule that needs the reader to know which letters carry a
detached dot gets applied two ways.

Both shipped forms are checked, the Arabic-only one and the one with the Latin subline: the Latin
sits below the wordmark and does not change the body, but nothing else looked at it, so it is here.

Usage: python3 check_ratio.py        exits 1 if any brand drifts more than TOL.
"""
import os
import subprocess
import sys

sys.path.insert(0, '/workspace/seera-brand')
os.chdir('/workspace/seera-brand')

import numpy as np
from PIL import Image

from gen_common import P, head, write
import gen_logos
from gen_logos import lockup, CREAM
from render import render

TOL = 0.03
AR = 230
RED = np.array([255, 0, 0])
BLK = np.array([0, 0, 0])
OUT = "/downloads/seera-brand/svg"


def row_blocks(mask, min_h=4):
    rows = mask.any(1)
    out, s = [], None
    for y, v in enumerate(rows):
        if v and s is None:
            s = y
        if not v and s is not None:
            out.append((s, y - 1))
            s = None
    if s is not None:
        out.append((s, len(rows) - 1))
    return [b for b in out if b[1] - b[0] >= min_h]


def body_of(mask):
    """The Arabic word's ink body: the largest contiguous row-block. Dots fall out as smaller ones.

    Two rules were tried here. Row density - a row counts when it carries a quarter of the densest
    row's ink - is stable but stops measuring the word's height and starts measuring its dense core,
    which is a different number from the one in the README. Blocks measure the height the README
    describes, but the dot/body boundary is a threshold decision and anti-aliasing can bridge it, so
    the same card renders 0.590 one run and 0.610 the next. That noise is why TOL is 0.03 and not
    0.005: a drift worth catching is 0.1 and up, and a check that fails on its own threshold gets
    switched off.
    """
    bl = row_blocks(mask)
    if not bl:
        return 0
    b = max(bl, key=lambda t: t[1] - t[0])
    return b[1] - b[0] + 1


def card_ratio(k):
    cream = CREAM[k]
    real = gen_logos.mark
    gen_logos.mark = lambda kk, fg, size=100: real(kk, "#FF0000", size)
    try:
        css = "html,body{margin:0;background:%s}" % cream
        h = write("ratio-card-%s" % k, head(css) +
                  '<div style="position:absolute;inset:0;background:%s;display:flex;align-items:center;'
                  'justify-content:center">%s</div></body></html>'
                  % (cream, lockup(k, "#000000", "#000000", "#000000", ar_size=AR,
                                   lat_size=34, desc_size=26, show_desc=False)))
    finally:
        gen_logos.mark = real
    png = "/tmp/aud/ratio-card-%s.png" % k
    render(h, png, w=1200, h=1200, final=(1200, 1200))
    a = np.array(Image.open(png).convert("RGB")).astype(int)
    bg = np.array([int(cream.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)])
    dr = np.abs(a - RED).sum(2)
    db = np.abs(a - BLK).sum(2)
    dg = np.abs(a - bg).sum(2)
    mk = (dr < dg) & (dr < db)
    wd = (db < dg) & (db < dr)
    ys = np.where(mk)[0]
    return (ys.max() - ys.min() + 1) / float(body_of(wd))


def svg_shot(svg, png, w=1600, h=800):
    subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                    "--hide-scrollbars", "--user-data-dir=/tmp/cprofratio",
                    "--default-background-color=00000000", "--window-size=%d,%d" % (w, h),
                    "--screenshot=" + png, "file://" + os.path.abspath(svg)],
                   capture_output=True)


def horizontal_ratio(k, suffix="-ar"):
    svg = "%s/%s-%s-h%s.svg" % (OUT, P[k]["num"], k, suffix)
    png = "/tmp/aud/ratio-hz-%s%s.png" % (k, suffix)
    svg_shot(svg, png)
    a = np.array(Image.open(png).convert("RGBA"))
    ink = a[:, :, 3] > 40
    ys = np.where(ink.any(1))[0]
    xs = np.where(ink.any(0))[0]
    sub = ink[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    runs, s = [], None
    for x, v in enumerate(sub.any(0)):
        if v and s is None:
            s = x
        if not v and s is not None:
            runs.append((s, x - 1))
            s = None
    if s is not None:
        runs.append((s, sub.shape[1] - 1))
    gaps = [(runs[i + 1][0] - runs[i][1], i) for i in range(len(runs) - 1)]
    if not gaps:
        return 0.0
    _, i = max(gaps)
    mark = sub[:, runs[i + 1][0]:]
    word = sub[:, :runs[i][1] + 1]
    mh = np.where(mark.any(1))[0]
    return (mh.max() - mh.min() + 1) / float(body_of(word))


def fonts_loaded():
    """Refuse to report a ratio measured in a substitute face.

    The HTML asks for the brand fonts by name and loads them through fonts.css. If that file is
    missing beside the html directory - which it was in the first tarball that crossed to the
    delivery machine - every family silently falls back, and the check then measures the substitute
    and reports drift that is not in the artwork. Identical ink widths for a real family and a
    family that cannot exist is proof the browser resolved both to the same substitute.
    """
    probe = "\u062e\u064a\u0637"
    widths = []
    for fam in ("Amiri", "NoSuchFamily-9f3a"):
        css = "html,body{margin:0;background:#ffffff}"
        # 120px inside a 1400x300 board: a bigger probe overflows the board and both families then
        # measure the same clipped width, which reads exactly like a fallback and is not one.
        html = write("fontprobe", head(css) +
                     '<div style="position:absolute;top:40px;left:40px;font-family:%r;'
                     'font-size:120px;line-height:1;color:#000">%s</div></body></html>' % (fam, probe))
        png = "/tmp/aud/fontprobe-%s.png" % fam.replace("/", "_")
        render(html, png, w=1400, h=300, final=(1400, 300))
        a = np.array(Image.open(png).convert("RGB")).astype(int)
        ink = np.abs(a - 255).sum(2) > 60
        xs = np.where(ink.any(0))[0]
        widths.append(0 if not len(xs) else int(xs.max() - xs.min() + 1))
    return widths, abs(widths[0] - widths[1]) > 1


if __name__ == "__main__":
    # Two attempts: a cold Chrome start can screenshot before the face has loaded, which measures
    # the fallback in the first probe and the real face in the second, and the two then look
    # identical. The guard refuses only when both attempts agree that the widths match.
    for attempt in (1, 2):
        w, ok = fonts_loaded()
        if ok:
            break
        if attempt == 1:
            print("font probe inconclusive on the first attempt, retrying")
    if not ok:
        print("FONTS NOT LOADED: a real family and an impossible one render the same width (%d px "
              "both). fonts.css is missing beside the html directory or fonts/ is not beside it, so "
              "every measurement below would be about this machine's substitutes." % w[0])
        sys.exit(2)
    print("fonts loaded (probe widths %d / %d)" % (w[0], w[1]))
    bad = 0
    for k in ("mazag", "bayad", "kheet", "zero"):
        c = card_ratio(k)
        for suffix, name in (("-ar", "arabic"), ("", "latin")):
            h = horizontal_ratio(k, suffix)
            d = abs(c - h)
            flag = "ok" if d <= TOL else "DRIFT"
            if d > TOL:
                bad += 1
            print("%-6s %-6s card %.3f  horizontal %.3f  diff %.3f  %s"
                  % (k, name, c, h, d, flag))
    if bad:
        print("FAIL: %d brand(s) drift more than %.2f" % (bad, TOL))
        sys.exit(1)
    print("all four within %.2f" % TOL)
