# -*- coding: utf-8 -*-
"""Posts cover, version B: a 2x2 grid of four post designs instead of the phone.

The top half is rebuilt (walnut ground, four tiles from four sectors); the band
below is copied pixel for pixel out of the live card, so the headline, the spec
line, the price, the pills and the honesty line cannot have moved.
"""
import os, sys
sys.path.insert(0, '/workspace/seera-brand')
os.chdir('/workspace/seera-brand')
from gen_common import head, write
from render import render
from PIL import Image

LIVE = '/downloads/cover-600-posts-8b648b14.jpg'
BAND_Y = 565
IMGS = '/downloads/seera-brand'
CREAM = "#F5ECDE"

TILES = [
    ("01-mazag-post-flat.png", "50% 50%"),   # café    - terracotta
    ("03b-kheet-post-square.png", "50% 50%"),  # clothing- cream, square post
    ("02-bayad-post-flat.png", "50% 50%"),   # dental  - deep teal
    ("04-zero-post-flat.png",  "50% 50%"),   # barber  - near black
]

# the kheet tile is a square post of its own (03b), not a crop of the 4:5 one:
# its garments run nearly the full width of the 4:5 board, so squaring it by
# cropping would cut them. Built by post_kheet_sq.py from the same drawing.


def card():
    css = """
    .board{width:1200px;height:565px;position:relative;overflow:hidden;background:#3B2F24}
    .warm{position:absolute;inset:0;background:linear-gradient(180deg,rgba(96,74,52,.15),rgba(96,74,52,0) 100%)}
    .grid{position:absolute;left:0;right:0;top:29px;display:grid;grid-template-columns:240px 240px;
          grid-auto-rows:240px;gap:26px;justify-content:center;direction:rtl}
    .tile{width:240px;height:240px;overflow:hidden;border-radius:2px;background:#111;
          box-shadow:0 18px 34px rgba(20,16,12,.46),0 4px 10px rgba(20,16,12,.28)}
    .tile img{width:100%;height:100%;object-fit:cover;display:block}
    """
    tiles = "".join(
        f'<div class="tile"><img src="{(IMGS + "/" + f) if not f.startswith("/") else f}" style="object-position:{pos}"></div>'
        for f, pos in TILES)
    body = f"""
<div class="board">
  <div class="warm"></div>
  <div class="grid">{tiles}</div>
</div>"""
    return write("cover-posts-grid", head(css) + body)


if __name__ == "__main__":
    p = card()
    out = '/tmp/cover-posts-top.png'
    render(p, out, w=1200, h=565, final=(1200, 565))

    top = Image.open(out).convert('RGB')
    live = Image.open(LIVE).convert('RGB')
    canvas = Image.new('RGB', (1200, 1200))
    canvas.paste(top, (0, 0))
    canvas.paste(live.crop((0, BAND_Y, 1200, 1200)), (0, BAND_Y))
    dst = sys.argv[1] if len(sys.argv) > 1 else '/downloads/seera-brand/cover-posts-600-grid.jpg'
    canvas.save(dst, quality=93, subsampling=0, optimize=True)
    print(dst, os.path.getsize(dst))
