# -*- coding: utf-8 -*-
"""خيط social post, square variant, 1080x1080: the same two garment elevations
and the same caption as the 4:5 post, laid out square with the margins the
other sector posts in the grid have.

Built as a square post rather than a crop of the 4:5 one: the garments run
nearly the full width of the 4:5 board, so squaring it by cropping would cut
them. Same identity, same drawing, same words.
"""
import os, sys
sys.path.insert(0, '/workspace/seera-brand')
os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat, tpl
from flat_dress import flat

d = P["kheet"]
ink = d["ink"]
CREAM = "#F1EAE1"


def post():
    css = tpl("""
    .board{width:1080px;height:1080px;background:""" + CREAM + """}
    """, ink=ink)
    body = f"""
<div class="board">
  <div style="position:absolute;left:96px;right:96px;top:0;bottom:0;display:flex;flex-direction:column;
              justify-content:center;align-items:flex-start">
    <div style="width:100%;display:flex;justify-content:center">
      {flat(846, 668, 5.1)}
    </div>
    <div style="height:38px"></div>
    {ar('kheet','شتاء ٢٠٢٦/٢٠٢٧',34,'rgba(58,34,51,.86)',700,'line-height:1.35;text-align:right;width:100%')}
    <div style="height:16px"></div>
    {ar('kheet','فستان بقصة A، أكمام مفتوحة، طول متوسط',24,'rgba(58,34,51,.68)',700,'line-height:1.5;text-align:right;width:100%')}
    <div style="height:10px"></div>
    {ar('kheet','قطن مخلوط · بطانة خفيفة · فتحة خلفية ٣٫٥ سم بأربعة أزرار',19,'rgba(58,34,51,.48)',400,'line-height:1.5;text-align:right;width:100%')}
    <div style="height:34px"></div>
    <div dir="ltr" style="display:flex;align-items:center;gap:18px">
      {lat('kheet','KHEET',22,ink,.42,600)}
      <div style="width:54px;height:1.5px;background:rgba(58,34,51,.45)"></div>
    </div>
  </div>
  <div class="grain"></div>
</div>"""
    return write("03b-kheet-post-square", head(css) + body)


if __name__ == "__main__":
    from render import render
    p = post()
    print(render(p, "/downloads/seera-brand/03b-kheet-post-square.png", w=1080, h=1080, final=(1080, 1080)))
