# -*- coding: utf-8 -*-
"""بياض dental post, 9:16 story, 1080x1920: the same mark, ground and words as
the square bayad post, laid out for the vertical rather than stretched or barred.

Mark high, the two lines centred in the middle of the board, the wordmark on its
rule at the bottom with air under it.
"""
import os, sys
sys.path.insert(0, '/workspace/seera-brand')
os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat, tpl
from marks import bayad as bayad_mark

GROUND = "#0F3B3F"
INK = "#F6F2EA"


def post():
    d = P["bayad"]
    css = tpl("""
    .board{width:1080px;height:1920px;background:""" + GROUND + """}
    """)
    body = f"""
<div class="board">
  <div style="position:absolute;left:96px;right:96px;top:250px;bottom:270px;display:flex;
              flex-direction:column;justify-content:space-between;align-items:center">
    <div style="display:flex;justify-content:center;width:100%">{bayad_mark(INK, None, 300)}</div>
    <div style="display:flex;flex-direction:column;align-items:center;width:100%">
      {ar('bayad','ابتسامتك',122,INK,'900','line-height:1.24;text-align:center')}
      {ar('bayad','تبدأ بالفحص',122,INK,'900','line-height:1.24;text-align:center')}
    </div>
    <div dir="ltr" style="display:flex;align-items:center;gap:22px">
      {lat('bayad',d['latin'],28,INK,.42,600)}
      <div style="width:70px;height:1.6px;background:{INK};opacity:.55"></div>
    </div>
  </div>
  <div class="grain"></div>
</div>"""
    return write("02b-bayad-story-9x16", head(css) + body)


if __name__ == "__main__":
    from render import render
    p = post()
    print(render(p, "/downloads/seera-brand/02b-bayad-story-9x16.png", w=1080, h=1920, final=(1080, 1920)))
