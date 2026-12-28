# -*- coding: utf-8 -*-
"""Standalone SVG export: lockup rendered by Chrome -> PDF -> SVG paths.

WARNING: this module alone does NOT produce a shippable SVG. pdftocairo emits a
full-page black element (a <rect> in some builds, a pure-black <path> in others)
that covers the artwork. Stripping it lives in svg_build.py (crop()). Re-export a
single file with only this module and you ship a black square. Use:
    python3 svg_build.py <brand> [brand ...]
"""
import os, re, subprocess, sys
from PIL import Image
import numpy as np
from gen_common import P, head, write
import gen_logos, render

W, H = 1400, 1000
MDX = {"bayad": 26.8}
OUT = "/downloads/seera-brand/svg"
os.makedirs(OUT, exist_ok=True)

def build_html(k):
    d = P[k]; ink = d["ink"]
    lock = gen_logos.lockup(k, ink, ink, ink, ar_size=230, lat_size=34, desc_size=24, with_mark=True,
                            mark_dx=MDX.get(k,0.0))
    css = f"@page{{size:{W}px {H}px;margin:0}}body{{margin:0;background:transparent}}" \
          f".wrap{{width:{W}px;height:{H}px;display:flex;align-items:center;justify-content:center}}"
    return head(css) + f'<div class="wrap">{lock}</div></body></html>'

def to_pdf(html_path, pdf_path):
    subprocess.run(["google-chrome","--headless=new","--disable-gpu","--no-sandbox",
        "--disable-dev-shm-usage","--user-data-dir=/tmp/exp%d"%os.getpid(),
        "--no-pdf-header-footer","--virtual-time-budget=8000",
        "--print-to-pdf=%s"%pdf_path,"file://"+os.path.abspath(html_path)],
        capture_output=True, text=True, check=False)

def to_svg(pdf_path, svg_path):
    subprocess.run(["pdftocairo","-svg",pdf_path,svg_path], capture_output=True, check=False)

def crop_svg(svg_path, pdf_path, pad=26):
    subprocess.run(["pdftoppm","-r","72","-png","-f","1","-l","1","-singlefile",
                    pdf_path, "/tmp/crop"], capture_output=True)
    im = np.array(Image.open("/tmp/crop.png").convert("L"))
    ys, xs = np.where(im < 250)
    if len(xs) == 0: return
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    s = open(svg_path, encoding="utf-8").read()
    m = re.search(r'viewBox="([\d.eE+-]+) ([\d.eE+-]+) ([\d.eE+-]+) ([\d.eE+-]+)"', s)
    if m:
        vx, vy, vw, vh = map(float, m.groups())
    else:
        vx, vy, vw, vh = 0.0, 0.0, float(W), float(H)
    nx, ny = vx + x0 - pad, vy + y0 - pad
    nw, nh = (x1 - x0) + 2*pad, (y1 - y0) + 2*pad
    s = re.sub(r'width="[^"]*"', f'width="{nw:.0f}"', s, count=1)
    s = re.sub(r'height="[^"]*"', f'height="{nh:.0f}"', s, count=1)
    s = re.sub(r'viewBox="[^"]*"', f'viewBox="{nx:.1f} {ny:.1f} {nw:.1f} {nh:.1f}"', s, count=1)
    open(svg_path, "w", encoding="utf-8").write(s)

if __name__ == "__main__":
    for k in sys.argv[1:] or ["mazag","bayad","kheet","zero"]:
        h = write(f"svg-{k}", build_html(k))
        pdf = f"/tmp/svg-{k}.pdf"; svg = f"{OUT}/{P[k]['num']}-{k}.svg"
        to_pdf(h, pdf); to_svg(pdf, svg)
        if os.path.exists(svg):
            crop_svg(svg, pdf)
            body = open(svg, encoding="utf-8").read()
            print(k, os.path.getsize(svg), "paths:", body.count("<path"), "use:", body.count("<use"),
                  "text:", body.count("<text"), "image:", body.count("<image"))
        else:
            print(k, "FAILED")
