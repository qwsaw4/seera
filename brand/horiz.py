# -*- coding: utf-8 -*-
"""Horizontal lockups: symbol + Arabic wordmark + Latin, exported as standalone SVG.
Usage: python3 horiz.py build [k...]   |   python3 horiz.py proof"""
import os, re, sys, subprocess
sys.path.insert(0, '/workspace/seera-brand')
import numpy as np
from PIL import Image
from gen_common import P, head, write
import gen_logos, export_svg, svg_build
from gen_logos import mark, lat_style, MRATIO, CREAM

AR  = 230
LAT = 34
from gen_logos import HGAPR, MARKINK, MRATIO   # one rule, shared with hlockup()
DY   = {"mazag":0.124,"bayad":-0.0500,"kheet":0.220,"zero":0.278}  # lift for the full lockup (with the Latin subline), x AR
DY_AR= {"mazag":-0.1674,"bayad":-0.1065,"kheet":0.0435,"zero":0.0826}  # lift for the Arabic-only variant, x AR
OUT  = "/downloads/seera-brand/svg"
W, H = 1400, 700

def build_html(k, latin=True, outlines=False, bg=None, dy=None):
    d = P[k]; ink = d["ink"]; ms = AR*MRATIO.get(k, 0.50)
    css = (f"@page{{size:{W}px {H}px;margin:0}}body{{margin:0;background:transparent}}"
           f".wrap{{width:{W}px;height:{H}px;display:flex;align-items:center;justify-content:center}}"
           + (f"body{{background:{bg}}}" if bg else ""))
    # The mark leads the lockup, which in Arabic means it sits at the RIGHT: the row is rtl
    # so the mark comes first in visual order, matching the foot strips, the cards and the
    # portfolio. direction:ltr here put the mark on the left and made the horizontals the
    # one component that drew the relationship the other way round.
    inner = (f'<div style="display:flex;direction:rtl;align-items:center;gap:{HGAPR[k]*MARKINK[k]*AR*MRATIO.get(k,0.50):.0f}px">'
             f'<div style="display:flex;align-items:center;justify-content:center;height:{ms:.0f}px;'
             + ('outline:1px solid #FF00FF;' if outlines else '') +
             f'transform:translateY({-(dy if dy is not None else DY[k])*AR:.1f}px)">{mark(k, ink, ms)}</div>'
             f'<div style="display:flex;flex-direction:column;align-items:flex-start;direction:rtl">'
             f'<div style="font-family:\'{d["arfont"]}\';font-weight:{d["arw"]};font-size:{AR}px;'
             + ('outline:1px solid #00FF00;' if outlines else '') +
             f'line-height:1;color:{ink}">{d["ar"]}</div>'
             + (f'<div style="height:{AR*0.24:.0f}px"></div>'
                f'<div style="{lat_style(k, LAT, ink)}">{d["latin"]}</div>' if latin else '') +
             f'</div></div>')
    return head(css) + f'<div class="wrap">{inner}</div></body></html>'

def build(k, latin=True, suffix=""):
    dy = DY[k] if latin else DY_AR[k]
    html = write("hz-%s%s" % (k, suffix), build_html(k, latin=latin, dy=dy))
    pdf = "/tmp/hz-%s.pdf" % k
    svg = "%s/%s-%s-h%s.svg" % (OUT, P[k]["num"], k, suffix)
    export_svg.to_pdf(html, pdf)
    export_svg.to_svg(pdf, svg)
    if not os.path.exists(svg):
        return print(k, "FAILED")
    subprocess.run([sys.executable, "/workspace/seera-brand/flatten.py", svg], capture_output=True)
    s = open(svg, encoding="utf-8").read()
    # pdftocairo draws the page as a pure-black path (it used to be a rect): strip it.
    # Safe here: no brand ink in this pack is pure black.
    s = re.sub(r'<path[^>]*fill:rgb\(0%,0%,0%\)[^>]*/>', '', s, count=1)
    open(svg, "w", encoding="utf-8").write(s)
    w, h = svg_build.crop(svg)
    s = open(svg, encoding="utf-8").read()
    print(k, "%dx%d" % (w, h), "ratio %.2f" % (w/h), "text:", s.count("<text"),
          "image:", s.count("<image"), "size:", os.path.getsize(svg))

def raster(k, px):
    svg = "%s/%s-%s-h%s.svg" % (OUT, P[k]["num"], k, suffix)
    out = "/tmp/hz-%s-%d.png" % (k, px)
    subprocess.run(["convert", "-background", CREAM[k], "-density", "600", svg,
                    "-resize", "%dx" % px, out], capture_output=True)
    return out

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "build"
    ks = sys.argv[2:] or ["mazag", "bayad", "kheet", "zero"]
    for k in ks:
        build(k)
    if mode == "proof":
        # measure each lockup: mark ink box vs wordmark ink box, and report the centre offset
        for k in ks:
            p = raster(k, 1200)
            im = np.array(Image.open(p).convert("RGB")).astype(int)
            bg = np.array(Image.open(p).convert("RGB").getpixel((0, 0))).astype(int)
            d = np.abs(im-bg).sum(2) > 40
            cols = np.where(d.any(0))[0]
            rows = np.where(d.any(1))[0]
            # split mark from text at the widest vertical gap in the column profile
            prof = d.any(0)
            runs, cur = [], None
            for x, v in enumerate(prof):
                if v and cur is None: cur = [x, x]
                elif v: cur[1] = x
                elif cur: runs.append(tuple(cur)); cur = None
            if cur: runs.append(tuple(cur))
            print(k, "ink w=%d h=%d  col-runs=%d  first-run=%s" % (cols.max()-cols.min()+1,
                  rows.max()-rows.min()+1, len(runs), runs[0] if runs else None))

def bands(mask):
    """Row bands of ink: [(y0,y1)] in a boolean 2-D mask."""
    rows = mask.any(1); out=[]; cur=None
    for y,v in enumerate(rows):
        if v and cur is None: cur=[y,y]
        elif v: cur[1]=y
        elif cur: out.append(tuple(cur)); cur=None
    if cur: out.append(tuple(cur))
    return out

def measure(k, px=1400):
    """Report the mark's ink centre against the Arabic wordmark's ink centre."""
    p = raster(k, px)
    im = Image.open(p).convert("RGB"); a = np.array(im).astype(int)
    bg = np.array(im.getpixel((0,0))).astype(int)
    d = np.abs(a-bg).sum(2) > 40
    cols = d.any(0); xs = np.where(cols)[0]
    # split mark from text at the widest empty column gap in the left half
    gaps=[]; run=None
    for x,v in enumerate(cols):
        if not v and run is None: run=[x,x]
        elif not v: run[1]=x
        elif run: gaps.append(tuple(run)); run=None
    gaps=[g for g in gaps if g[1]-g[0] > px*0.004]
    cut = max(gaps, key=lambda g: g[1]-g[0])[1] if gaps else xs.min()
    mark_m = d[:, :cut]; word_m = d[:, cut+1:]
    mb = bands(mark_m); wb = bands(word_m)
    mb = (mb[0][0], mb[-1][1]) if mb else (0,0)
    # the Arabic block is the tallest band in the wordmark region; Latin sits below it
    tall = max(wb, key=lambda b: b[1]-b[0]) if wb else (0,0)
    mc = (mb[0]+mb[1])/2.0; wc = (tall[0]+tall[1])/2.0
    print("%-6s px=%d  mark ink y %d..%d (h %d, centre %.1f)   arabic y %d..%d (h %d, centre %.1f)   offset %+.1f px"
          % (k, px, mb[0], mb[1], mb[1]-mb[0], mc, tall[0], tall[1], tall[1]-tall[0], wc, mc-wc))
    return mc-wc, px

def measure_direct(k, px=1400, latin=False):
    """Render mark + Arabic only (no Latin, so bands never merge) and compare ink centres."""
    from render import render
    html = write("hz-m-%s" % k, build_html(k, latin=latin))
    png = "/tmp/hz-m-%s.png" % k
    render(html, png, w=px, h=700, final=(px, 700))
    im = Image.open(png).convert("RGB"); a = np.array(im).astype(int)
    bg = np.array(im.getpixel((0, 0))).astype(int)
    d = np.abs(a-bg).sum(2) > 40
    cols = d.any(0)
    gaps=[]; run=None
    for x, v in enumerate(cols):
        if not v and run is None: run=[x, x]
        elif not v: run[1]=x
        elif run: gaps.append(tuple(run)); run=None
    gaps = [g for g in gaps if g[1]-g[0] > 8]
    cut = max(gaps, key=lambda g: g[1]-g[0])[1]
    def box(m):
        ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]
        return (ys.min(), ys.max(), xs.min(), xs.max()) if len(ys) else (0,0,0,0)
    mb = box(d[:, :cut]); wb = box(d[:, cut+1:])
    mc = (mb[0]+mb[1])/2.0; wc = (wb[0]+wb[1])/2.0
    print("%-6s mark y %d..%d (h %d) centre %.1f | arabic y %d..%d (h %d) centre %.1f | offset %+.1f px = %+.4f AR"
          % (k, mb[0], mb[1], mb[1]-mb[0], mc, wb[0], wb[1], wb[1]-wb[0], wc, mc-wc, (mc-wc)/AR))
    return (mc-wc)/AR

def measure_boxes(k, px=1400):
    """Debug render with coloured outlines on the mark box and the Arabic box; compare ink centres."""
    from render import render
    html = write("hz-o-%s" % k, build_html(k, latin=True, outlines=True, bg=CREAM[k]))
    png = "/tmp/hz-o-%s.png" % k
    render(html, png, w=px, h=700, final=(px, 700))
    im = Image.open(png).convert("RGB"); a = np.array(im).astype(int)
    bg = np.array(im.getpixel((0, 0))).astype(int)
    def near(col, tol=70):
        c = np.array(col); m = (np.abs(a-c).sum(2) < tol)
        return m
    mag, grn = near((255, 0, 255)), near((0, 255, 0))
    def bb(m):
        ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]
        return (ys.min(), ys.max(), xs.min(), xs.max())
    mbb, gbb = bb(mag), bb(grn)
    ink = (np.abs(a-bg).sum(2) > 40) & ~mag & ~grn
    def icentre(bx):
        y0, y1, x0, x1 = bx
        sub = ink[y0+2:y1-1, x0+2:x1-1]
        ys = np.where(sub.any(1))[0]
        return y0+2+ys.min(), y0+2+ys.max()
    my0, my1 = icentre(mbb); gy0, gy1 = icentre(gbb)
    mc = (my0+my1)/2.0; gc = (gy0+gy1)/2.0
    print("%-6s mark ink %d..%d (h %d) centre %.1f | arabic ink %d..%d (h %d) centre %.1f | mark is %+.1f px = %+.4f AR"
          % (k, my0, my1, my1-my0, mc, gy0, gy1, gy1-gy0, gc, mc-gc, (mc-gc)/AR))
    return (mc-gc)/AR
