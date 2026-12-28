# -*- coding: utf-8 -*-
"""Dubizzle print-service card: same split as the menu card, flat-lay on top, no price (the service has none yet)."""
import os, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat

CREAM = "#F5F1E8"
BAND  = "#11100E"
GOLD  = "#C4A261"
INK   = "#1C1A17"
IMG   = "/downloads/seera-brand/print-flat.png"

def card():
    css = f"""
    .board{{width:1200px;height:1200px;background:{CREAM};position:relative;overflow:hidden}}
    .top{{position:absolute;left:0;right:0;top:0;height:560px;display:flex;align-items:center;justify-content:center}}
    .sheet{{width:1200px;border-radius:2px;box-shadow:0 26px 48px rgba(28,26,23,.22),0 3px 8px rgba(28,26,23,.10);
            display:block}}
    .band{{position:absolute;left:0;right:0;top:560px;bottom:0;background:{BAND}}}
    """
    body = f"""
<div class="board">
  <div class="top"><img class="sheet" src="{IMG}"></div>
  <div class="band"></div>

  <div style="position:absolute;right:78px;top:606px">{ar('mazag','سيرة · تصميم وهوية',25,'rgba(245,241,232,.52)',400)}</div>

  <div style="position:absolute;right:78px;top:664px;text-align:right">
    {ar('mazag','مطبوعات',96,CREAM,700,'line-height:1.08')}
    {ar('mazag','بهوية واحدة',96,CREAM,700,'line-height:1.08;margin-top:0px')}
  </div>

  <div style="position:absolute;right:78px;left:78px;top:906px;height:1px;background:rgba(245,241,232,.20)"></div>
  <div style="position:absolute;right:78px;top:928px;text-align:right">
    {ar('mazag','ورق مراسلات A4 · مظروف DL · شهادة شكر',24,'rgba(245,241,232,.50)',400)}
  </div>

  <div style="position:absolute;left:78px;top:1000px;text-align:left">
    {ar('mazag','جاهزة للمطبعة',52,GOLD,700,'line-height:1')}
  </div>

  <div style="position:absolute;right:78px;top:1024px;display:flex;gap:12px;direction:rtl">
    <div style="border:1.5px solid rgba(196,162,97,.55);border-radius:999px;padding:13px 26px">
      {ar('mazag','تسليم 48 ساعة',26,GOLD,400,'line-height:1')}
    </div>
  </div>

  <div style="position:absolute;left:78px;bottom:38px">
    {lat('mazag','SEERA',20,'rgba(245,241,232,.42)',.34,500)}
  </div>
  <div style="position:absolute;right:78px;bottom:38px">
    {ar('mazag','الصور نماذج تصميم خاصة بنا',22,'rgba(245,241,232,.42)',400)}
  </div>
</div>"""
    return write("cover-print", head(css) + body)

if __name__ == "__main__":
    from render import render
    p = card()
    print(render(p, "/downloads/seera-brand/cover-print-450.png", w=1200, h=1200, final=(1200,1200)))
