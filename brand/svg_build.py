# -*- coding: utf-8 -*-
"""export -> flatten -> strip page rect -> crop viewBox to artwork. Usage: python3 svg_build.py mazag kheet"""
import re, sys, subprocess
import numpy as np
from PIL import Image
import export_svg


def crop(p, pad=20.0):
    """Rasterise the SVG itself (ImageMagick honours its width/height), then set the viewBox to the ink bbox."""
    s = open(p, encoding="utf-8").read()
    head = s[:s.find(">", s.find("<svg")) + 1]
    vbm = re.search(r'viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"', head)
    vx, vy, vw, vh = [float(x) for x in vbm.groups()]
    out = "/tmp/cropwork.png"
    subprocess.run(["convert", "-background", "white", "-density", "72", p, out], capture_output=True)
    im = Image.open(out).convert("L")
    sx, sy = vw / im.width, vh / im.height
    a = np.array(im)
    ys, xs = np.where(a < 250)
    nx, ny = vx + xs.min() * sx - pad, vy + ys.min() * sy - pad
    nw, nh = (xs.max() - xs.min() + 1) * sx + 2 * pad, (ys.max() - ys.min() + 1) * sy + 2 * pad
    s = re.sub(r'(<svg[^>]*?)\swidth="[^"]*"', r'\1', s, count=1)
    s = re.sub(r'(<svg[^>]*?)\sheight="[^"]*"', r'\1', s, count=1)
    s = re.sub(r'(<svg[^>]*?)viewBox="[^"]*"', r'\1', s, count=1)
    s = re.sub(r'<svg', '<svg width="%.0f" height="%.0f" viewBox="%.1f %.1f %.1f %.1f"'
               % (nw, nh, nx, ny, nw, nh), s, count=1)
    open(p, "w", encoding="utf-8").write(s)
    return int(nw), int(nh)


if __name__ == "__main__":
    for k in sys.argv[1:]:
        p = "/downloads/seera-brand/svg/%s-%s.svg" % (export_svg.P[k]["num"], k)
        html = export_svg.write("svg-%s" % k, export_svg.build_html(k))
        export_svg.to_pdf(html, "/tmp/svg-%s.pdf" % k)
        export_svg.to_svg("/tmp/svg-%s.pdf" % k, p)
        subprocess.run([sys.executable, "/workspace/seera-brand/flatten.py", p], capture_output=True)
        s = open(p, encoding="utf-8").read()
        s = re.sub(r'<rect[^>]*style="fill:rgb\(0%,0%,0%\)[^"]*"[^>]*/>', '', s)
        open(p, "w", encoding="utf-8").write(s)
        w, h = crop(p)
        s = open(p, encoding="utf-8").read()
        print(k, w, "x", h, "text:", s.count("<text"), "image:", s.count("<image"), "rects:", s.count("<rect"))
