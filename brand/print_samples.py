# -*- coding: utf-8 -*-
"""Print samples for the مازاج identity: A4 letterhead, DL envelope with a window, A4 landscape certificate.
Every piece is built at 3 mm bleed, rendered at 300 dpi and written as a PDF with a TrimBox and crop marks."""
import os, sys
sys.path.insert(0, '/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from gen_logos import mark, lockup
from appkit import ar, lat

d = P["mazag"]
INK, C1, C2, BG = d["ink"], d["c1"], d["c2"], d["bg"]
DPI, MM, BLEED = 300, 25.4, 3.0          # design units are 300 dpi px
def mm(v): return v / MM * DPI
def half(v): return mm(v) / 2.0           # design is written at 150 dpi, rendered with zoom 2

TRIM = {"letterhead": (210, 297), "envelope": (220, 110), "certificate": (297, 210)}

def design_size(k):
    w, h = TRIM[k]
    return mm(w + 2*BLEED), mm(h + 2*BLEED)

def H(v):   # 150 dpi px for a 300 dpi design value
    return v/2.0

LOCKUP = "/downloads/seera-brand/svg/01-mazag-h.svg"

def letterhead():
    W, Ht = [H(x) for x in design_size("letterhead")]
    m = H(mm(BLEED + 12))          # 12 mm margin inside the trim
    css = f"@page{{size:{W}px {Ht}px;margin:0}}body{{margin:0}}"
    body = f"""
<div style="zoom:2;position:relative;width:{W}px;height:{Ht}px;background:{BG};overflow:hidden">
  <div style="position:absolute;left:0;top:0;bottom:0;width:{H(mm(BLEED+2.6))}px;background:{C1}"></div>
  <div style="position:absolute;right:{m}px;top:{H(mm(BLEED+16))}px"><img src="{LOCKUP}" style="width:{H(mm(58))}px;display:block"></div>
  <div style="position:absolute;left:{m}px;right:{m}px;top:{H(mm(BLEED+84))}px;height:{H(mm(0.6))}px;background:{C1}"></div>
  <div style="position:absolute;right:{m}px;top:{H(mm(BLEED+88))}px;text-align:right">
    {ar('mazag','عصير طازة · قهوة مختصة',H(mm(3.4)),'rgba(28,26,23,.45)',400)}
  </div>
  <div style="position:absolute;left:{H(mm(BLEED+18))}px;top:{H(mm(BLEED+45))}px;width:{H(mm(80))}px;text-align:right">
    {ar('mazag','السيد / السيدة',H(mm(3.0)),'rgba(28,26,23,.62)',400,'line-height:1.8')}
    {ar('mazag','العنوان، المدينة',H(mm(2.8)),'rgba(28,26,23,.45)',400,'line-height:1.8')}
    {ar('mazag','الرمز البريدي',H(mm(2.8)),'rgba(28,26,23,.45)',400,'line-height:1.8')}
  </div>
  <div style="position:absolute;left:{m}px;right:{m}px;bottom:{H(mm(BLEED+26))}px;height:{H(mm(0.3))}px;background:rgba(28,26,23,.22)"></div>
  <div style="position:absolute;right:{m}px;bottom:{H(mm(BLEED+13))}px;text-align:right">
    {ar('mazag','المعادي، القاهرة',H(mm(3.2)),'rgba(28,26,23,.55)',400,'line-height:1.8')}
    {ar('mazag','mazag.eg',H(mm(3.0)),'rgba(28,26,23,.40)',400,'line-height:1.8')}
  </div>
  <div style="position:absolute;left:{m}px;bottom:{H(mm(BLEED+13))}px">{mark('mazag', C1, H(mm(7))) }</div>
</div>"""
    return write("ps-letterhead", head(css) + body)

def envelope():
    W, Ht = [H(x) for x in design_size("envelope")]
    m = H(mm(BLEED + 10))
    css = f"@page{{size:{W}px {Ht}px;margin:0}}body{{margin:0}}"
    win_l, win_b, win_w, win_h = mm(BLEED+20), mm(BLEED+30), mm(90), mm(45)
    body = f"""
<div style="zoom:2;position:relative;width:{W}px;height:{Ht}px;background:{BG};overflow:hidden">
  <div style="position:absolute;left:0;right:0;top:0;height:{H(mm(BLEED+2.6))}px;background:{C1}"></div>
  <div style="position:absolute;left:{m}px;top:{H(mm(BLEED+13))}px"><img src="{LOCKUP}" style="width:{H(mm(50))}px;display:block"></div>
  <div style="position:absolute;right:{H(win_l)}px;bottom:{H(win_b)}px;width:{H(win_w)}px;height:{H(win_h)}px;
              border:{H(mm(0.4))}px solid rgba(28,26,23,.18);border-radius:{H(mm(2))}px;background:rgba(255,255,255,.28)"></div>
  <div style="position:absolute;right:{H(mm(BLEED+28))}px;top:{H(mm(BLEED+50.5))}px;width:{H(mm(74))}px;text-align:right">
    {ar('mazag','السيد / السيدة',H(mm(3.0)),'rgba(28,26,23,.62)',400,'line-height:1.8')}
    {ar('mazag','العنوان، المدينة',H(mm(2.8)),'rgba(28,26,23,.45)',400,'line-height:1.8')}
    {ar('mazag','الرمز البريدي',H(mm(2.8)),'rgba(28,26,23,.45)',400,'line-height:1.8')}
  </div>
  <div style="position:absolute;right:{m}px;bottom:{H(mm(BLEED+7))}px;width:{H(mm(120))}px;text-align:right">
    {ar('mazag','مزاج · عصير طازة · قهوة مختصة',H(mm(2.8)),'rgba(28,26,23,.55)',400,'line-height:1.8')}
    {ar('mazag','شارع ٩، المعادي، القاهرة',H(mm(2.6)),'rgba(28,26,23,.42)',400,'line-height:1.8')}
  </div>
  <div style="position:absolute;left:{m}px;bottom:{H(mm(BLEED+7))}px">{mark('mazag', C1, H(mm(6))) }</div>
</div>"""
    return write("ps-envelope", head(css) + body)

def certificate():
    W, Ht = [H(x) for x in design_size("certificate")]
    m = H(mm(BLEED + 14))
    css = f"@page{{size:{W}px {Ht}px;margin:0}}body{{margin:0}}"
    body = f"""
<div style="zoom:2;position:relative;width:{W}px;height:{Ht}px;background:{BG};overflow:hidden">
  <div style="position:absolute;left:{m}px;right:{m}px;top:{H(mm(BLEED+14))}px;bottom:{H(mm(BLEED+14))}px;
              border:{H(mm(0.7))}px solid {C1}"></div>
  <div style="position:absolute;left:{m+H(mm(3))}px;right:{m+H(mm(3))}px;top:{H(mm(BLEED+17))}px;bottom:{H(mm(BLEED+17))}px;
              border:{H(mm(0.25))}px solid rgba(28,26,23,.35)"></div>
  <div style="position:absolute;left:0;right:0;top:{H(mm(BLEED+30))}px;text-align:center">
    {ar('mazag','شهادة شكر وتقدير',H(mm(13)),INK,900,'line-height:1')}
  </div>
  <div style="position:absolute;left:0;right:0;top:{H(mm(BLEED+52))}px;text-align:center">
    {ar('mazag','تُمنح هذه الشهادة إلى',H(mm(3.6)),'rgba(28,26,23,.55)',400)}
  </div>
  <div style="position:absolute;left:{H(mm(60))}px;right:{H(mm(60))}px;top:{H(mm(BLEED+72))}px;text-align:center">
    {ar('mazag','الاسم',H(mm(9)),'rgba(28,26,23,.25)',700)}
    <div style="height:{H(mm(1))}px;background:rgba(28,26,23,.30);margin-top:{H(mm(2))}px"></div>
  </div>
  <div style="position:absolute;left:{H(mm(40))}px;right:{H(mm(40))}px;top:{H(mm(BLEED+96))}px;text-align:center">
    {ar('mazag','تقديراً لجهودكم المتميزة وحسن الأداء خلال العام',H(mm(3.6)),'rgba(28,26,23,.62)',400)}
  </div>
  <div style="position:absolute;left:{H(mm(40))}px;bottom:{H(mm(BLEED+34))}px;width:{H(mm(60))}px;text-align:center">
    <div style="height:{H(mm(0.3))}px;background:rgba(28,26,23,.35)"></div>
    {ar('mazag','التوقيع',H(mm(3.0)),'rgba(28,26,23,.50)',400,'margin-top:'+str(H(mm(2)))+'px')}
  </div>
  <div style="position:absolute;right:{H(mm(40))}px;bottom:{H(mm(BLEED+30))}px;text-align:center">
    {lockup('mazag', C1, C1, C1, ar_size=H(mm(9.5)), lat_size=H(mm(2.2)), show_desc=False)}
  </div>
  <div style="position:absolute;left:{H(mm(115))}px;bottom:{H(mm(BLEED+34))}px;width:{H(mm(60))}px;text-align:center">
    <div style="height:{H(mm(0.3))}px;background:rgba(28,26,23,.35)"></div>
    {ar('mazag','التاريخ',H(mm(3.0)),'rgba(28,26,23,.50)',400,'margin-top:'+str(H(mm(2)))+'px')}
  </div>
</div>"""
    return write("ps-certificate", head(css) + body)

if __name__ == "__main__":
    from render import render
    import pymupdf
    for k, fn in (("letterhead", letterhead), ("envelope", envelope), ("certificate", certificate)):
        html = fn()
        W, Ht = design_size(k)
        png = "/downloads/seera-brand/sample-%s-300.png" % k
        render(html, png, w=int(W), h=int(Ht), final=(int(W), int(Ht)))
        # PDF: page = trim + bleed, image full page, TrimBox on the trim, crop marks in the bleed
        doc = pymupdf.open()
        tw, th = TRIM[k]
        pw, ph = tw + 2*BLEED, th + 2*BLEED
        page = doc.new_page(width=pw*72/25.4, height=ph*72/25.4)  # points = mm*72/25.4
        page = doc[0]
        page.insert_image(page.rect, filename=png)
        b = BLEED*72/25.4
        page.set_trimbox(pymupdf.Rect(b, b, page.rect.width-b, page.rect.height-b))
        L = 3.0*72/25.4
        for (x, y, dx, dy) in ((b,b,-1,-1),(page.rect.width-b,b,1,-1),(b,page.rect.height-b,-1,1),(page.rect.width-b,page.rect.height-b,1,1)):
            page.draw_line((x, y), (x+dx*L, y), color=(0,0,0), width=0.25)
            page.draw_line((x, y), (x, y+dy*L), color=(0,0,0), width=0.25)
        out = "/downloads/seera-brand/print-%s.pdf" % k
        doc.save(out, garbage=4, deflate=True)
        print(out, "%.1f x %.1f mm + %.0f mm bleed" % (tw, th, BLEED),
              "trimbox", page.trimbox, "size", os.path.getsize(out))
