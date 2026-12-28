# -*- coding: utf-8 -*-
"""The gallery slide behind the logo card: what the 900 buys, eight lines, every one of them the
900 product. Dark, in the band's colours, so it reads as the card continued."""
import os, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat

CREAM = "#F5F1E8"
BAND  = "#11100E"
GOLD  = "#C4A261"

LINES = [
    '3 مقترحات مختلفة تختار منهم واحد',
    'جولة تعديلات واحدة على المقترح اللي تختاره',
    'الاسم بالعربي والإنجليزي',
    'نسخة أفقية ونسخة مربعة',
    'PNG بخلفية شفافة',
    'PDF للطباعة',
    'صورة بروفايل',
    'التسليم في يومين من يوم ما تختار',
]

def slide():
    css = ".board{width:1200px;height:1200px;background:%s;position:relative;overflow:hidden}" % BAND
    rows = ""
    y = 286
    for i, t in enumerate(LINES, 1):
        rows += ('<div style="position:absolute;right:78px;left:78px;top:%dpx;height:90px;'
                 'display:flex;align-items:center;justify-content:flex-start;gap:26px;direction:rtl;'
                 'border-bottom:1px solid rgba(245,241,232,.12)">'
                 '<div style="font-family:Inter;font-weight:700;font-size:26px;color:%s;'
                 'min-width:34px;text-align:left;direction:ltr">%d</div>'
                 '<div style="flex:1;text-align:right">%s</div>'
                 '</div>') % (y, GOLD, i, ar('mazag', t, 31, 'rgba(245,241,232,.88)', 500, 'line-height:1.2'))
        y += 90
    body = """
<div class="board">
  <div style="position:absolute;right:78px;top:74px">%s</div>
  <div style="position:absolute;right:78px;top:140px;text-align:right">%s</div>
  %s
  <div style="position:absolute;left:78px;bottom:56px;display:flex;align-items:flex-end;gap:12px;direction:ltr">
    <div style="font-family:'Cairo';font-weight:400;font-size:26px;color:%s;line-height:1;padding-bottom:8px">ج.م</div>
    <div style="font-family:Inter;font-weight:700;font-size:96px;line-height:.82;color:%s;letter-spacing:-2px">900</div>
  </div>
  <div style="position:absolute;right:78px;bottom:62px">%s</div>
</div>""" % (
        ar('mazag', 'سيرة · لوجو', 25, 'rgba(245,241,232,.52)', 400),
        ar('mazag', 'ايه اللي بتاخده؟', 82, CREAM, 900, 'line-height:1.1'),
        rows, GOLD, GOLD,
        lat('mazag', 'SEERA', 20, 'rgba(245,241,232,.42)', .34, 500),
    )
    return write("slide-logo-900", head(css) + body)

if __name__ == "__main__":
    from render import render
    p = slide()
    print(render(p, "/downloads/seera-brand/slide-logo-900.png", w=1200, h=1200, final=(1200, 1200)))
