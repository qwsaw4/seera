# -*- coding: utf-8 -*-
"""سيرة profile picture: 640x640, «سيرة» in the site's own type on the site's own ground.

The site is qwsaw4/seera: Cairo for type, --bg #f4f6f8, --text #0f172a, --accent #0f766e.
WhatsApp renders a profile picture at 40px in a chat list and crops to a circle in some
views, so the word is set large, kept inside a safe circle, and tested at 40 and 96.
"""
import sys
sys.path.insert(0, '/workspace/seera-brand')
import numpy as np
from PIL import Image
from gen_common import head, write
from render import render

BG, INK, ACCENT = "#f4f6f8", "#0f172a", "#0f766e"
WORD = "سيرة"

def page(colour, size=232, bg=BG):
    css = (f"@page{{size:640px 640px;margin:0}}html,body{{margin:0;background:{bg}}}"
           ".w{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}")
    return write("sira-%s" % colour.strip("#"),
                 head(css) + f'<div class="w"><div style="font-family:Cairo;font-weight:700;'
                 f'font-size:{size}px;line-height:1;color:{colour}">{WORD}</div></div></body></html>')

def build(out, colour, size=232, bg=BG):
    render(page(colour, size, bg), out, w=640, h=640, final=(640, 640))
    return out

if __name__ == "__main__":
    for name, colour, bg in (("ink", INK, BG), ("accent", ACCENT, BG), ("reverse", "#ffffff", ACCENT)):
        p = build("/tmp/aud/sira-%s.png" % name, colour, bg=bg)
        im = Image.open(p).convert("RGB")
        a = np.array(im).astype(int)
        m = (np.abs(a - a[0, 0]).sum(2) > 60)
        xs = np.where(m.any(0))[0]; ys = np.where(m.any(1))[0]
        print(name, "word ink %dx%d in 640 (%.0f%% wide)" % (xs.max()-xs.min()+1, ys.max()-ys.min()+1,
              100.0*(xs.max()-xs.min()+1)/640))
