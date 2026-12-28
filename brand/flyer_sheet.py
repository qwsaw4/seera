# -*- coding: utf-8 -*-
"""A single A5 flyer for the مازاج sample, at 300 dpi with 3 mm bleed, for the flyer card's top half.
It is a design sample, like the menu and the stationery: the copy is the sample brand's, not سيرة's."""
import os, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from appkit import ar, lat
from gen_logos import lockup

CREAM = "#F5ECDE"; C1 = "#C0562F"; INK = "#1C1A17"
DPI = 300
def mm(v): return int(round(v / 25.4 * DPI))
B = mm(3)
W, H = mm(148) + 2 * B, mm(210) + 2 * B

def sheet():
    css = ".sheet{width:%dpx;height:%dpx;background:%s;position:relative;overflow:hidden;font-family:'Cairo'}" % (W, H, CREAM)
    body = """
<div class="sheet">
  <div style="position:absolute;left:0;right:0;top:0;height:%dpx;background:%s;display:flex;align-items:center;justify-content:center">%s</div>
  <div style="position:absolute;left:%dpx;right:%dpx;top:%dpx;text-align:center">{h}</div>
  <div style="position:absolute;left:%dpx;right:%dpx;top:%dpx;text-align:center">{s}</div>
  <div style="position:absolute;left:%dpx;right:%dpx;top:%dpx;height:2px;background:rgba(28,26,23,.16)"></div>
  <div style="position:absolute;left:%dpx;right:%dpx;top:%dpx;text-align:center">{l1}{l2}</div>
  <div style="position:absolute;left:%dpx;right:%dpx;bottom:%dpx;height:%dpx;background:%s;display:flex;align-items:center;justify-content:space-between;padding:0 %dpx">{place}{tag}</div>
</div>""" % (
        mm(78), C1,
        lockup('mazag', CREAM, CREAM, 'rgba(245,236,222,.68)', ar_size=mm(26), lat_size=mm(4.2), desc_size=mm(3.4)),
        B + mm(14), B + mm(14), mm(96),
        B + mm(14), B + mm(14), mm(124),
        B + mm(14), B + mm(14), mm(140),
        B + mm(14), B + mm(14), mm(150),
        B + mm(14), B + mm(14), mm(9), mm(22), INK, mm(14),
    )
    body = body.format(
        h=ar('mazag', 'قهوة مختصة', mm(15), INK, 900, 'line-height:1.1'),
        s=ar('mazag', 'عصير طازة · حلويات · ساندويتشات', mm(4.4), 'rgba(28,26,23,.62)', 400),
        l1=ar('mazag', 'كل يوم من ٨ الصبح', mm(5.4), INK, 700, 'line-height:1.5'),
        l2=ar('mazag', 'المعادي، القاهرة', mm(4.4), 'rgba(28,26,23,.55)', 400, 'margin-top:' + str(mm(1.6)) + 'px'),
        place=ar('mazag', 'المعادي، القاهرة', mm(4.0), CREAM, 700),
        tag=ar('mazag', 'مزاج · عصير طازة', mm(3.6), 'rgba(245,236,222,.72)', 400),
    )
    return write("flyer-sheet", head(css) + body)

if __name__ == "__main__":
    from render import render
    p = sheet()
    print(render(p, "/downloads/seera-brand/flyer-sheet-300.png", scale=1, w=W, h=H, final=(W, H)))
