# -*- coding: utf-8 -*-
"""Dubizzle logo card at 900: the 900 product only - a logo, its versions, its print-ready files.
The old card sold the identity ("لوجو وهوية بصرية كاملة", colours and fonts in the subline) at the
logo's price, which quoted a buyer half of what the described product costs."""
import os, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat
from gen_logos import lockup

CREAM = "#F5F1E8"
BAND  = "#11100E"
GOLD  = "#C4A261"
INK   = "#1C1A17"
NUM   = "01030162567"

def card():
    css = """
    .board{width:1200px;height:1200px;background:%s;position:relative;overflow:hidden}
    .top{position:absolute;left:0;right:0;top:0;height:560px;display:flex;align-items:center;justify-content:center;padding-bottom:34px}
    .band{position:absolute;left:0;right:0;top:560px;bottom:0;background:%s}
    """ % (CREAM, BAND)
    body = """
<div class="board">
  <div class="top">%s</div>
  <div class="band"></div>

  <div style="position:absolute;right:78px;top:606px">{kicker}</div>

  <div style="position:absolute;right:78px;top:664px;text-align:right">
    {h1}
    {h2}
  </div>

  <div style="position:absolute;left:78px;top:700px">{num}</div>

  <div style="position:absolute;right:78px;left:78px;top:906px;height:1px;background:rgba(245,241,232,.20)"></div>
  <div style="position:absolute;right:78px;top:928px;text-align:right">{sub}</div>

  <div style="position:absolute;left:78px;top:986px;display:flex;align-items:flex-end;gap:14px;direction:ltr">
    <div style="font-family:'Cairo';font-weight:400;font-size:34px;color:{gold};line-height:1;padding-bottom:10px">ج.م</div>
    <div style="font-family:Inter;font-weight:700;font-size:150px;line-height:.82;color:{gold};letter-spacing:-2px">900</div>
  </div>

  <div style="position:absolute;right:78px;top:1024px;display:flex;gap:12px;direction:rtl">
    <div style="border:1.5px solid rgba(196,162,97,.55);border-radius:999px;padding:13px 26px">{p1}</div>
    <div style="border:1.5px solid rgba(196,162,97,.55);border-radius:999px;padding:13px 26px">{p2}</div>
  </div>

  <div style="position:absolute;left:78px;bottom:38px">{lat_s}</div>
  <div style="position:absolute;right:78px;bottom:38px">{note}</div>
</div>""" % lockup('mazag', INK, INK, 'rgba(28,26,23,.55)', ar_size=196, lat_size=27, desc_size=24)
    body = body.format(
        kicker=ar('mazag', 'سيرة · لوجو', 25, 'rgba(245,241,232,.52)', 400),
        h1=ar('mazag', 'لوجو', 102, CREAM, 700, 'line-height:1.14'),
        h2=ar('mazag', 'مشروعك', 102, CREAM, 700, 'line-height:1.14'),
        num='<div style="font-family:Inter;font-weight:500;font-size:40px;letter-spacing:.5px;color:rgba(245,241,232,.78);direction:ltr">%s</div>' % NUM,
        sub=ar('mazag', 'شعار بكل نسخة · ملفات جاهزة للطباعة', 24, 'rgba(245,241,232,.50)', 400),
        gold=GOLD,
        p1='<div>%s</div>' % ar('mazag', 'تسليم 48 ساعة', 26, GOLD, 400, 'line-height:1'),
        p2='<div>%s</div>' % ar('mazag', '3 مقترحات تختار منها', 26, GOLD, 400, 'line-height:1'),
        lat_s=lat('mazag', 'SEERA', 20, 'rgba(245,241,232,.42)', .34, 500),
        note=ar('mazag', 'الصور نماذج تصميم خاصة بنا', 22, 'rgba(245,241,232,.42)', 400),
    )
    return write("cover-logo-900", head(css) + body)

if __name__ == "__main__":
    from render import render
    p = card()
    print(render(p, "/downloads/seera-brand/cover-logo-900.png", w=1200, h=1200, final=(1200, 1200)))
