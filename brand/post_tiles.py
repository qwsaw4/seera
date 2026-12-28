# -*- coding: utf-8 -*-
"""Two more flat posts for the 2x2 grid cover: dental (bayad) and barber (zero).

Same skeleton as the Mazag coffee post - mark at the top right, headline
right-aligned, latin wordmark on its rule - so the four tiles read as one set
from four sectors. Colour does the separating at thumbnail size.
"""
import os, sys
sys.path.insert(0, '/workspace/seera-brand')
os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat, tpl
from marks import bayad as bayad_mark, zero as zero_mark


def make(name, key, ground, ink, mark_fn, mark_size, lines, size=94):
    d = P[key]
    css = tpl("""
    .board{width:1080px;height:1080px;background:""" + ground + """}
    """)
    rows = "".join(
        ar(key, t, size, ink, '900', 'line-height:1.26;text-align:right') for t in lines)
    body = f"""
<div class="board">
  <div style="position:absolute;left:96px;right:96px;top:0;bottom:0;display:flex;flex-direction:column;
              justify-content:center;align-items:flex-start">
    <div style="display:flex;flex-direction:column;align-items:flex-start;width:100%">
      <div style="margin-right:-22px">{mark_fn(ink, None, mark_size)}</div>
      <div style="height:44px"></div>
      {rows}
      <div dir="ltr" style="display:flex;align-items:center;gap:18px;margin-top:38px">
        {lat(key, d['latin'], 22, ink, .42, 600)}
        <div style="width:54px;height:1.5px;background:{ink};opacity:.55"></div>
      </div>
    </div>
  </div>
  <div class="grain"></div>
</div>"""
    return write(name, head(css) + body)


def bayad():
    return make("02-bayad-post-flat", "bayad", "#0F3B3F", "#F6F2EA",
                bayad_mark, 168, ["ابتسامتك", "تبدأ بالفحص"])


def zero():
    return make("04-zero-post-flat", "zero", "#121110", "#EFEBE3",
                lambda ink, acc, s: zero_mark("#B5342A", None, s), 168,
                ["قص ودقن", "على أصوله"])


if __name__ == "__main__":
    from render import render
    for fn, name in ((bayad, "02-bayad-post-flat"), (zero, "04-zero-post-flat")):
        p = fn()
        print(render(p, f"/downloads/seera-brand/{name}.png", w=1080, h=1080, final=(1080, 1080)))
