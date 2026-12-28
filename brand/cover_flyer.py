# -*- coding: utf-8 -*-
"""Dubizzle flyer card at 450. Every line on the band comes from the slot body, word for word."""
import os, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat

CREAM = "#F5F1E8"
BAND  = "#11100E"
GOLD  = "#C4A261"
IMG   = "/downloads/seera-brand/flyer-flat.png"
NUM   = "01030162567"

def card():
    css = ".board{width:1200px;height:1200px;background:%s;position:relative;overflow:hidden}.top{position:absolute;left:0;right:0;top:0;height:560px}.band{position:absolute;left:0;right:0;top:560px;bottom:0;background:%s}" % (CREAM, BAND)
    body = """
<div class="board">
  <img class="top" src="%s">
  <div class="band"></div>
  <div style="position:absolute;right:78px;top:606px">{kicker}</div>
  <div style="position:absolute;right:78px;top:664px;text-align:right">{h1}</div>
  <div style="position:absolute;left:78px;top:700px">{num}</div>
  <div style="position:absolute;right:78px;left:78px;top:906px;height:1px;background:rgba(245,241,232,.20)"></div>
  <div style="position:absolute;right:78px;top:928px;text-align:right">{sub}</div>
  <div style="position:absolute;left:78px;top:986px;display:flex;align-items:flex-end;gap:14px;direction:ltr">
    <div style="font-family:'Cairo';font-weight:400;font-size:34px;color:{gold};line-height:1;padding-bottom:10px">ج.م</div>
    <div style="font-family:Inter;font-weight:700;font-size:150px;line-height:.82;color:{gold};letter-spacing:-2px">450</div>
  </div>
  <div style="position:absolute;right:78px;top:1024px;display:flex;gap:12px;direction:rtl">
    <div style="border:1.5px solid rgba(196,162,97,.55);border-radius:999px;padding:13px 26px">{p1}</div>
    <div style="border:1.5px solid rgba(196,162,97,.55);border-radius:999px;padding:13px 26px">{p2}</div>
  </div>
  <div style="position:absolute;left:78px;bottom:38px">{lat_s}</div>
  <div style="position:absolute;right:78px;bottom:38px">{note}</div>
</div>""" % IMG
    body = body.format(
        kicker=ar('mazag', 'سيرة · فلاير', 25, 'rgba(245,241,232,.52)', 400),
        h1=ar('mazag', 'تصميم فلاير', 96, CREAM, 700, 'line-height:1.08'),
        num='<div style="font-family:Inter;font-weight:500;font-size:40px;letter-spacing:.5px;color:rgba(245,241,232,.78);direction:ltr">%s</div>' % NUM,
        sub=ar('mazag', 'ورقة واحدة · بهويتك · ملف جاهز للطباعة', 24, 'rgba(245,241,232,.50)', 400),
        gold=GOLD,
        p1='<div>%s</div>' % ar('mazag', 'تسليم 48 ساعة', 26, GOLD, 400, 'line-height:1'),
        p2='<div>%s</div>' % ar('mazag', 'ملف PDF جاهز للطباعة', 26, GOLD, 400, 'line-height:1'),
        lat_s=lat('mazag', 'SEERA', 20, 'rgba(245,241,232,.42)', .34, 500),
        note=ar('mazag', 'الصورة نموذج تصميم من شغلنا', 22, 'rgba(245,241,232,.42)', 400),
    )
    return write("cover-flyer-450", head(css) + body)

if __name__ == "__main__":
    from render import render
    p = card()
    print(render(p, "/downloads/seera-brand/cover-flyer-450.png", w=1200, h=1200, final=(1200, 1200)))
