# -*- coding: utf-8 -*-
"""مزاج print samples: A4 letterhead, DL envelope, and a flat presentation of the pair."""
import os, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from gen_logos import mark
from appkit import ar, lat

d = P["mazag"]
INK, C1, C2, BG, C3 = d["ink"], d["c1"], d["c2"], d["bg"], d["c3"]

def letterhead():
    W, H = 1240, 1754
    css = f"@page{{size:{W}px {H}px;margin:0}}body{{margin:0}}"
    body = f"""
<div style="position:relative;width:{W}px;height:{H}px;background:{BG};overflow:hidden">
  <div style="position:absolute;left:0;top:0;bottom:0;width:9px;background:{C1}"></div>
  <div style="position:absolute;right:96px;top:104px"><img src="/downloads/seera-brand/svg/01-mazag-h.svg" style="width:300px;display:block"></div>
  <div style="position:absolute;left:96px;right:96px;top:352px;height:2px;background:{C2};opacity:.75"></div>
  <div style="position:absolute;right:96px;top:378px;text-align:right">{ar('mazag','عصير طازة · قهوة مختصة',26,'rgba(28,26,23,.45)',400)}</div>

  <div style="position:absolute;left:96px;right:96px;bottom:150px;height:1px;background:rgba(28,26,23,.22)"></div>
  <div style="position:absolute;right:96px;bottom:86px;text-align:right">
    {ar('mazag','المعادي، القاهرة',24,'rgba(28,26,23,.55)',400,'line-height:1.7')}
    {ar('mazag','mazag.eg',22,'rgba(28,26,23,.40)',400,'line-height:1.7')}
  </div>
  <div style="position:absolute;left:96px;bottom:86px">{mark('mazag', C2, 34)}</div>
</div>"""
    return write("st-letterhead", head(css) + body)

def envelope():
    W, H = 1300, 650
    css = f"@page{{size:{W}px {H}px;margin:0}}body{{margin:0}}"
    body = f"""
<div style="position:relative;width:{W}px;height:{H}px;background:{BG};overflow:hidden">
  <div style="position:absolute;left:0;right:0;top:0;height:9px;background:{C1}"></div>
  <div style="position:absolute;right:84px;top:92px"><img src="/downloads/seera-brand/svg/01-mazag-h.svg" style="width:212px;display:block"></div>
  <div style="position:absolute;right:84px;bottom:70px;width:520px;text-align:right">
    {ar('mazag','مزاج · عصير طازة · قهوة مختصة',23,'rgba(28,26,23,.55)',400,'line-height:1.8')}
    {ar('mazag','شارع ٩، المعادي، القاهرة',22,'rgba(28,26,23,.42)',400,'line-height:1.8')}
  </div>
  <div style="position:absolute;left:84px;bottom:70px">{mark('mazag', C2, 30)}</div>
</div>"""
    return write("st-envelope", head(css) + body)


def spread():
    """Flat presentation of the pair for the print-service ad."""
    W, H = 1600, 1200
    css = f"@page{{size:{W}px {H}px;margin:0}}body{{margin:0}}"
    body = f"""
<div style="position:relative;width:{W}px;height:{H}px;background:#EFE7DA;overflow:hidden">
  <div style="position:absolute;left:120px;top:110px;box-shadow:0 40px 70px rgba(28,26,23,.20),0 6px 14px rgba(28,26,23,.10)">
    <img src="/downloads/seera-brand/sample-letterhead.png" style="width:600px;display:block">
  </div>
  <div style="position:absolute;left:600px;top:760px;box-shadow:0 34px 60px rgba(28,26,23,.22),0 5px 12px rgba(28,26,23,.10)">
    <img src="/downloads/seera-brand/sample-envelope.png" style="width:840px;display:block">
  </div>
</div>"""
    return write("st-spread", head(css) + body)


if __name__ == "__main__":
    from render import render
    print(render(letterhead(), "/downloads/seera-brand/sample-letterhead.png", w=1240, h=1754, final=(1240,1754)))
    print(render(envelope(), "/downloads/seera-brand/sample-envelope.png", w=1300, h=650, final=(1300,650)))
    print(render(spread(), "/downloads/seera-brand/sample-stationery.png", w=1600, h=1200, final=(1600,1200)))
