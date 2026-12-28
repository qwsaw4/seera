# -*- coding: utf-8 -*-
"""Flat Mazag coffee post, 1080x1080: the post artwork alone.

Same composition as the post in the pack's phone mockup - cup at the top right,
headline right-aligned in three lines, MAZAG on its rule - with the orange arc
removed and nothing else changed. Drawn from the vector assets at full size, so
it is flat artwork rather than a screenshot of a phone.
"""
import os, sys
sys.path.insert(0, '/workspace/seera-brand')
os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat, tpl
from marks import mazag as cup

d = P["mazag"]
CREAM = "#F5ECDE"
c1 = d["c1"]


def post():
    css = tpl("""
    .board{width:1080px;height:1080px;background:""" + c1 + """}
    """)
    body = f"""
<div class="board">
  <div style="position:absolute;left:96px;right:96px;top:0;bottom:0;display:flex;flex-direction:column;
              justify-content:center;align-items:flex-start;gap:0">
    <div style="display:flex;flex-direction:column;align-items:flex-start;width:100%">
      <div style="margin-right:-28px">
      {cup(CREAM, None, 184, 'A')}
      </div>
      <div style="height:40px"></div>
      {ar('mazag','قهوة الصبح',94,CREAM,'900','line-height:1.26;text-align:right')}
      {ar('mazag','مش عادة، دي',94,CREAM,'900','line-height:1.26;text-align:right')}
      {ar('mazag','مزاج',94,CREAM,'900','line-height:1.26;text-align:right')}
      <div dir="ltr" style="display:flex;align-items:center;gap:18px;margin-top:38px">
        {lat('mazag','MAZAG',22,'rgba(245,236,222,.92)',.42,600)}
        <div style="width:54px;height:1.5px;background:rgba(245,236,222,.62)"></div>
      </div>
    </div>
  </div>
  <div class="grain"></div>
</div>"""
    return write("01-mazag-post-flat", head(css) + body)


if __name__ == "__main__":
    from render import render
    p = post()
    print(render(p, "/downloads/seera-brand/01-mazag-post-flat.png", w=1080, h=1080, final=(1080, 1080)))
