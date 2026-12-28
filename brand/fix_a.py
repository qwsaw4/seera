# -*- coding: utf-8 -*-
from gen_common import P, head, write
from appkit import tpl, ar, lat, phone, statusbar, notch
from gen_logos import mark
from render import render
import segno

SQ = "/downloads/seera-brand"

# ---------------- real QR (generated, not drawn) ----------------
def qr_uri(text, dark="#121110"):
    q = segno.make(text, error="m")
    return q.svg_data_uri(dark=dark, light=None, scale=1, border=0)

# ======================================================= ZERO : price card + receipt
def zero_receipt2():
    d = P["zero"]; ink, c1, c2 = d["ink"], d["c1"], d["c2"]
    rows = [("قصة شعر","120"),("قصة + دقن","160"),("حلاقة موس","100"),("تنظيف دقن","70"),("صبغة","220")]
    rowsh = ''.join(f'''<div style="display:flex;justify-content:space-between;align-items:baseline;padding:19px 0;border-bottom:1px solid rgba(18,17,16,.08)">
      <div style="font-family:'Tajawal';font-weight:500;font-size:26px;color:{ink}">{n}</div>
      <div style="font-family:'Tajawal';font-weight:700;font-size:26px;color:{ink}">{p} <span style="font-size:19px;color:rgba(18,17,16,.5)">ج.م</span></div></div>''' for n,p in rows)
    css = tpl("""
    .bgc{position:absolute;inset:0;background:radial-gradient(80% 70% at 30% 25%,#262320,#100F0E 72%)}
    .card{position:absolute;width:700px;height:700px;display:flex;flex-direction:column;background:{{c2}};left:210px;top:250px;
      box-shadow:0 50px 90px rgba(0,0,0,.5),0 10px 24px rgba(0,0,0,.35);padding:54px 58px}
    .rec{position:absolute;width:420px;height:700px;background:#FBF8F2;left:970px;top:250px;
      box-shadow:0 50px 90px rgba(0,0,0,.5),0 10px 24px rgba(0,0,0,.35);padding:44px 38px}
    """, c2=c2)
    body = f"""
<div class="board"><div class="bgc"></div>
  <div class="card">
    <div style="display:flex;align-items:center;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:16px">{mark('zero',ink,40)}{ar('zero','زيرو',44,ink,'900','line-height:1')}</div>
      {lat('zero','ZERO',18,ink,.34,400)}
    </div>
    <div style="height:4px;background:{c1};margin:24px 0 6px"></div>
    {ar('zero','قائمة الأسعار',30,ink,'700','margin:20px 0 6px')}
    {rowsh}
    <div style="margin-top:auto;display:flex;align-items:center;gap:12px">
      <div style="width:9px;height:9px;border-radius:50%;background:{c1}"></div>
      {ar('zero','الأسعار شاملة الضريبة · بدون حجز مسبق',24,'rgba(18,17,16,.62)',400)}
    </div>
  </div>
  <div class="rec">
    <div style="text-align:center">{ar('zero','زيرو',38,ink,'900','line-height:1')}</div>
    <div style="display:flex;justify-content:center;margin-top:10px">{lat('zero','BARBERSHOP',12,'rgba(18,17,16,.55)',.34,400)}</div>
    <div style="height:1px;background:rgba(18,17,16,.15);margin:24px 0"></div>
    <div style="font-family:'Tajawal';font-size:19px;color:rgba(18,17,16,.6)">الفاتورة رقم 1042</div>
    <div style="font-family:'Tajawal';font-size:19px;color:rgba(18,17,16,.6);margin-top:7px">وسط البلد · القاهرة</div>
    <div style="height:1px;background:rgba(18,17,16,.15);margin:20px 0"></div>
    <div style="display:flex;justify-content:space-between;font-family:'Tajawal';font-size:26px;color:{ink}">
      <div>قصة + دقن</div><div>160</div></div>
    <div style="display:flex;justify-content:space-between;font-family:'Tajawal';font-size:26px;color:{ink};margin-top:12px">
      <div>تنظيف دقن</div><div>70</div></div>
    <div style="height:1px;background:rgba(18,17,16,.15);margin:20px 0"></div>
    <div style="display:flex;justify-content:space-between;font-family:'Tajawal';font-weight:700;font-size:26px;color:{ink}">
      <div>الإجمالي</div><div>230</div></div>
    <div style="margin-top:34px;display:flex;justify-content:center">
      <img src="{qr_uri('ZERO BARBERSHOP - DOWNTOWN CAIRO - PRICE LIST', ink)}" style="width:170px;height:170px;display:block">
    </div>
    <div style="text-align:center;margin-top:18px">{ar('zero','امسح للأسعار · نورتنا',22,'rgba(18,17,16,.62)',400)}</div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("04-zero-receipt", head(css) + body)

# ======================================================= KHEET : social post 4:5
def kheet_post2():
    d = P["kheet"]; ink, c1, c2 = d["ink"], d["c1"], d["c2"]
    cream = "#F1EAE1"
    css = tpl("""
    .board{width:1080px;height:1350px}
    .bgc{position:absolute;inset:0;background:linear-gradient(160deg,#EFE8DE,#DFD4C7)}
    .post{position:absolute;left:100px;top:85px;width:880px;height:1180px;background:{{ink}};
      box-shadow:0 60px 110px rgba(0,0,0,.32),0 12px 30px rgba(0,0,0,.18)}
    .frame{position:absolute;inset:30px;border:1px solid rgba(176,141,87,.45)}
    """, ink=ink)
    tag = f"""
    <div style="position:absolute;left:0;right:0;top:545px;display:flex;justify-content:center">
      <div style="position:relative;width:250px;height:320px">
        <div style="position:absolute;left:50%;top:-40px;width:2px;height:50px;background:rgba(176,141,87,.75);margin-left:-1px"></div>
        <div style="position:absolute;left:0;top:0;width:250px;height:320px;background:{cream};border-radius:14px;transform:rotate(-6deg);
          box-shadow:0 20px 44px rgba(0,0,0,.38);display:flex;flex-direction:column;align-items:center;justify-content:center">
          <div style="position:absolute;top:24px;left:50%;margin-left:-8px;width:16px;height:16px;border-radius:50%;background:{ink}"></div>
          <div style="font-family:Amiri;font-weight:700;font-size:66px;color:{ink};line-height:1;margin-top:22px">خيط</div>
          <div style="font-family:'Cormorant Garamond';font-weight:600;font-size:15px;letter-spacing:6px;color:{c2};margin-top:8px">KHEET</div>
          <div style="width:64px;height:1px;background:rgba(58,34,51,.22);margin-top:16px"></div>
          <div style="font-family:Amiri;font-size:16px;color:rgba(58,34,51,.6);margin-top:14px">قطن ١٠٠٪</div>
        </div>
      </div>
    </div>"""
    body = f"""
<div class="board"><div class="bgc"></div>
  <div class="post">
    <div class="frame"></div>
    <div style="position:absolute;left:0;right:0;top:72px;display:flex;justify-content:center">
      {ar('kheet','خيط',62,cream,'700','line-height:1')}</div>
    <div style="position:absolute;left:0;right:0;top:158px;display:flex;justify-content:center">
      {lat('kheet','KHEET',16,c2,.5,600)}</div>
    <div style="position:absolute;left:80px;right:80px;top:250px;display:flex;flex-direction:column;align-items:center;text-align:center">
      {ar('kheet','قطع قليلة',78,cream,'700','line-height:1.4')}
      {ar('kheet','تلبس كتير',78,cream,'700','line-height:1.4')}
    </div>
    {tag}
    <div style="position:absolute;left:50%;top:900px;margin-left:-72px;display:flex;align-items:center;gap:14px">
      <div style="width:58px;height:1px;background:rgba(176,141,87,.6)"></div>
      <div style="width:7px;height:7px;border-radius:50%;background:{c1}"></div>
      <div style="width:58px;height:1px;background:rgba(176,141,87,.6)"></div>
    </div>
    <div style="position:absolute;left:0;right:0;top:960px;display:flex;flex-direction:column;align-items:center;gap:14px">
      {ar('kheet','المجموعة الجديدة · شتاء ٢٠٢٦/٢٠٢٧',30,'rgba(241,234,225,.85)',400)}
      {lat('kheet','KHEET',13,c2,.5,600)}
    </div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("03-kheet-post", head(css) + body)

if __name__ == "__main__":
    print(render(zero_receipt2(), f"{SQ}/04-zero-receipt.png", w=1600, h=1200, final=(1800, 1350)))
    print(render(kheet_post2(), f"{SQ}/03-kheet-post.png", w=1080, h=1350, final=(1080, 1350)))
