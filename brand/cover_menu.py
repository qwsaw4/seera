# -*- coding: utf-8 -*-
"""Dubizzle menu card, same split as the live logo card: cream top with the menu sample, black band with the offer and the price."""
import os, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat

CREAM = "#F5F1E8"
BAND  = "#11100E"
GOLD  = "#C4A261"
INK   = "#1C1A17"
IMG   = "/downloads/seera-brand/menu-crop-sandwiches.png"

def card():
    css = f"""
    .board{{width:1200px;height:1200px;background:{CREAM};position:relative;overflow:hidden}}
    .top{{position:absolute;left:0;right:0;top:0;height:560px;display:flex;align-items:center;justify-content:center}}
    .sheet{{width:600px;border-radius:2px;box-shadow:0 26px 48px rgba(28,26,23,.22),0 3px 8px rgba(28,26,23,.10);
            display:block}}
    .band{{position:absolute;left:0;right:0;top:560px;bottom:0;background:{BAND}}}
    """
    body = f"""
<div class="board">
  <div class="top"><img class="sheet" src="{IMG}"></div>
  <div class="band"></div>

  <div style="position:absolute;right:78px;top:606px">{ar('mazag','سيرة · تصميم وهوية',25,'rgba(245,241,232,.52)',400)}</div>

  <div style="position:absolute;right:78px;top:664px;text-align:right">
    {ar('mazag','منيو جاهز',104,CREAM,700,'line-height:1.06')}
    {ar('mazag','للطباعة',104,CREAM,700,'line-height:1.06;margin-top:0px')}
  </div>

  <div style="position:absolute;right:78px;left:78px;top:906px;height:1px;background:rgba(245,241,232,.20)"></div>
  <div style="position:absolute;right:78px;top:928px;text-align:right">
    {ar('mazag','قائمة أسعار كاملة · تصميم صفحتين · ملفات جاهزة للمطبعة',24,'rgba(245,241,232,.50)',400)}
  </div>

  <div style="position:absolute;left:78px;top:986px;display:flex;align-items:flex-end;gap:14px;direction:ltr">
    <div style="font-family:'Cairo';font-weight:400;font-size:34px;color:{GOLD};line-height:1;padding-bottom:10px">ج.م</div>
    <div style="font-family:Inter;font-weight:700;font-size:150px;line-height:.82;color:{GOLD};letter-spacing:-2px">450</div>
  </div>

  <div style="position:absolute;right:78px;top:1024px;display:flex;gap:12px;direction:rtl">
    <div style="border:1.5px solid rgba(196,162,97,.55);border-radius:999px;padding:13px 26px">
      {ar('mazag','تسليم ٤٨ ساعة',26,GOLD,400,'line-height:1')}
    </div>
  </div>

  <div style="position:absolute;left:78px;bottom:38px">
    {lat('mazag','SEERA',20,'rgba(245,241,232,.42)',.34,500)}
  </div>
  <div style="position:absolute;right:78px;bottom:38px">
    {ar('mazag','الصور نماذج تصميم خاصة بنا',22,'rgba(245,241,232,.42)',400)}
  </div>
</div>"""
    return write("cover-menu", head(css) + body)

if __name__ == "__main__":
    from render import render
    p = card()
    print(render(p, "/downloads/seera-brand/cover-menu-450.png", w=1200, h=1200, final=(1200,1200)))
