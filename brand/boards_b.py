# -*- coding: utf-8 -*-
from gen_common import P, head, write
from gen_logos import mark
from appkit import tpl, ar, lat, statusbar, notch, phone

# ======================================================= KHEET : boutique front
def kheet_shop():
    d=P["kheet"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    css = tpl("""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#3E2437,#331E2E)}
    .band{position:absolute;left:90px;right:90px;top:150px;height:250px;background:{{ink}};
      box-shadow:0 26px 60px rgba(0,0,0,.45)}
    .rule{position:absolute;left:90px;right:90px;height:1px;background:{{c2}};opacity:.55}
    .glass{position:absolute;left:90px;right:90px;top:400px;height:580px;background:#2A1726;overflow:hidden}
    .interior{position:absolute;inset:0;background:
      radial-gradient(62% 50% at 34% 34%, rgba(217,166,160,.30), rgba(217,166,160,0) 72%),
      linear-gradient(180deg,#3B2233,#26141F)}
    .poster{position:absolute;left:70px;top:70px;width:330px;height:440px;background:{{c1}};
      box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
    .refl{position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,255,255,.09) 0 12%,rgba(255,255,255,0) 12% 30%,rgba(255,255,255,.045) 30% 38%,rgba(255,255,255,0) 38%)}
    .door{position:absolute;right:250px;top:400px;width:300px;height:580px;background:#2C1927;
      border-left:8px solid {{c2}};border-top:8px solid {{c2}}}
    .handle{position:absolute;right:40px;top:260px;width:6px;height:200px;background:{{c2}};border-radius:6px}
    .walk{position:absolute;left:0;right:0;top:980px;height:220px;background:linear-gradient(180deg,#2B1A27,#1E121A)}
    .glowline{position:absolute;left:90px;right:90px;top:980px;height:40px;
      background:linear-gradient(180deg,rgba(217,166,160,.18),rgba(217,166,160,0))}
    """, ink=ink, c1=c1, c2=c2)
    body=f"""
<div class="board" style="background:{ink}">
  <div class="wall"></div>
  <div class="band">
    <div class="rule" style="top:22px"></div><div class="rule" style="bottom:22px"></div>
    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:44px">
      {ar('kheet','خيط',148,'#F1EAE1','700','line-height:1')}
      <div style="width:1px;height:96px;background:rgba(176,141,87,.55)"></div>
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:12px">
        {lat('kheet','KHEET',26,c2,.44,600)}
        {ar('kheet','أزياء نسائية',22,'rgba(241,234,225,.72)',400)}
      </div>
    </div>
  </div>
  <div class="glass">
    <div class="interior"></div>
    <div class="poster">
      {ar('kheet','المجموعة',30,'#3A2233','700','line-height:1.2')}
      {ar('kheet','الجديدة',30,'#3A2233','700','line-height:1.2')}
      <div style="width:60px;height:1px;background:rgba(58,34,51,.35);margin:10px 0"></div>
      {ar('kheet','شتاء ٢٠٢٦/٢٠٢٧',16,'rgba(58,34,51,.7)',400)}
    </div>
    <div class="refl"></div>
    <div style="position:absolute;left:470px;top:120px;width:1px;height:360px;background:rgba(217,166,160,.35)"></div>
    <div style="position:absolute;left:430px;top:150px;width:120px;height:300px;border:1px solid rgba(217,166,160,.28);border-radius:60px 60px 8px 8px"></div>
  </div>
  <div class="door"><div class="handle"></div></div>
  <div class="walk"></div><div class="glowline"></div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("03-kheet-shop", head(css)+body)

# ======================================================= KHEET : bag
def kheet_bag():
    d=P["kheet"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    def handle(x):
        return (f'<div style="position:absolute;left:{x}px;top:-150px;width:210px;height:190px;'
                f'border:9px solid {c2};border-bottom:none;border-radius:110px 110px 0 0;opacity:.9"></div>')
    css = tpl("""
    .bgc{position:absolute;inset:0;background:linear-gradient(160deg,#F3EDE4,#E4D9CC)}
    .circ{position:absolute;left:50%;top:50%;width:900px;height:900px;margin:-470px 0 0 -450px;border-radius:50%;
      background:{{ink}};opacity:.92}
    .bagwrap{position:absolute;left:50%;top:330px;width:540px;height:640px;margin-left:-270px}
    .bag{position:absolute;inset:0;background:#F6EFE5;box-shadow:0 50px 90px rgba(0,0,0,.35),0 10px 24px rgba(0,0,0,.2)}
    .fold{position:absolute;left:0;right:0;top:0;height:64px;background:#EFE6D9;box-shadow:inset 0 -1px 0 rgba(58,34,51,.10)}
    .tissue{position:absolute;left:60px;top:-58px;width:200px;height:120px;background:{{c1}};
      transform:rotate(-6deg);border-radius:6px 40px 4px 30px}
    .tissue2{position:absolute;right:60px;top:-40px;width:170px;height:110px;background:#E7C4BE;
      transform:rotate(8deg);border-radius:30px 6px 26px 4px}
    .sh{position:absolute;left:50%;top:990px;width:640px;height:60px;margin-left:-320px;border-radius:50%;
      background:radial-gradient(50% 50% at 50% 50%,rgba(58,34,51,.35),rgba(58,34,51,0) 72%)}
    """, ink=ink, c1=c1)
    body=f"""
<div class="board"><div class="bgc"></div>
  <div class="circ"></div>
  <div class="sh"></div>
  <div class="bagwrap">
    {handle(24)}{handle(306)}
    <div class="tissue"></div><div class="tissue2"></div>
    <div class="bag">
      <div class="fold"></div>
      <div style="position:absolute;left:0;right:0;top:190px;display:flex;flex-direction:column;align-items:center;gap:14px">
        {ar('kheet','خيط',132,ink,'700','line-height:1')}
        {lat('kheet','KHEET',22,ink,.46,600)}
      </div>
      <div style="position:absolute;left:0;right:0;bottom:70px;display:flex;flex-direction:column;align-items:center;gap:8px">
        <div style="width:70px;height:1px;background:rgba(58,34,51,.25)"></div>
        {ar('kheet','أزياء نسائية',18,'rgba(58,34,51,.72)',400)}
      </div>
    </div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("03-kheet-bag", head(css)+body)

# ======================================================= KHEET : social post
def kheet_post():
    d=P["kheet"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    css = tpl("""
    .bgc{position:absolute;inset:0;background:linear-gradient(160deg,#EFE8DE,#DFD4C7)}
    .post{position:absolute;left:50%;top:50%;width:940px;height:940px;margin:-470px 0 0 -470px;background:{{ink}};
      box-shadow:0 60px 110px rgba(0,0,0,.32),0 12px 30px rgba(0,0,0,.18)}
    .frame{position:absolute;inset:34px;border:1px solid rgba(176,141,87,.45)}
    """, ink=ink)
    body=f"""
<div class="board"><div class="bgc"></div>
  <div class="post">
    <div class="frame"></div>
    <div style="position:absolute;left:0;right:0;top:78px;display:flex;justify-content:center">
      {ar('kheet','خيط',64,'#F1EAE1','700','line-height:1')}</div>
    <div style="position:absolute;left:0;right:0;top:170px;display:flex;justify-content:center">
      {lat('kheet','KHEET',16,c2,.5,600)}</div>
    <div style="position:absolute;left:110px;right:110px;top:330px;display:flex;flex-direction:column;align-items:center;text-align:center">
      {ar('kheet','قطع قليلة','84','#F1EAE1','700','line-height:1.4')}
      {ar('kheet','تلبس كتير','84','#F1EAE1','700','line-height:1.4')}
    </div>
    <div style="position:absolute;left:50%;top:672px;margin-left:-70px;display:flex;align-items:center;gap:14px">
      <div style="width:56px;height:1px;background:rgba(176,141,87,.6)"></div>
      <div style="width:7px;height:7px;border-radius:50%;background:{c1}"></div>
      <div style="width:56px;height:1px;background:rgba(176,141,87,.6)"></div>
    </div>
    <div style="position:absolute;left:0;right:0;top:730px;display:flex;flex-direction:column;align-items:center;gap:14px">
      {ar('kheet','المجموعة الجديدة · شتاء 2027',28,'rgba(241,234,225,.8)',400)}
      {lat('kheet','KHEET · ZAMALEK',12,'rgba(217,166,160,.85)',.4,600)}
    </div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("03-kheet-post", head(css)+body)

# ======================================================= ZERO : night shopfront
def zero_shop():
    d=P["zero"]; ink,c1=d["ink"],d["c1"]
    css = tpl("""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#191817,#0E0D0C)}
    .band{position:absolute;left:90px;right:90px;top:170px;height:250px;background:#0B0A09;
      box-shadow:0 0 90px rgba(181,52,42,.16),0 30px 60px rgba(0,0,0,.6)}
    .edge{position:absolute;left:90px;right:90px;height:6px;background:{{c1}}}
    .glass{position:absolute;left:90px;right:90px;top:426px;height:560px;background:#0A0908;overflow:hidden}
    .interior{position:absolute;inset:0;background:
      radial-gradient(55% 44% at 30% 30%, rgba(200,150,80,.30), rgba(200,150,80,0) 72%),
      radial-gradient(40% 36% at 76% 60%, rgba(181,52,42,.18), rgba(181,52,42,0) 72%),
      linear-gradient(180deg,#141312,#0A0908)}
    .refl{position:absolute;inset:0;background:linear-gradient(102deg,rgba(255,255,255,.07) 0 12%,rgba(255,255,255,0) 12% 32%,rgba(255,255,255,.035) 32% 40%,rgba(255,255,255,0) 40%)}
    .mull{position:absolute;top:0;bottom:0;width:8px;background:#191716}
    .walk{position:absolute;left:0;right:0;top:986px;height:214px;background:linear-gradient(180deg,#141312,#0B0A0A)}
    .lamp{position:absolute;width:22px;height:22px;border-radius:50%;background:rgba(226,180,110,.9);
      box-shadow:0 0 40px 14px rgba(226,180,110,.22)}
    """, c1=c1)
    body=f"""
<div class="board" style="background:{ink}">
  <div class="wall"></div>
  <div class="band">
    <div class="edge" style="top:0"></div>
    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:40px">
      {mark('zero','#EFEBE3',74)}
      {ar('zero','زيرو',148,'#EFEBE3','900','line-height:1')}
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:14px">
        {lat('zero','ZERO',34,'#EFEBE3',.30,400)}
        {ar('zero','حلاقة رجالي',20,'rgba(239,235,227,.6)',400)}
      </div>
    </div>
  </div>
  <div class="glass">
    <div class="interior"></div>
    <div class="lamp" style="left:18%;top:120px"></div>
    <div class="lamp" style="left:52%;top:150px"></div>
    <div class="refl"></div>
    <div class="mull" style="left:38%"></div><div class="mull" style="left:72%"></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:120px;background:#080807;box-shadow:inset 0 1px 0 rgba(181,52,42,.35)"></div>
  </div>
  <div class="walk"></div>
  <div style="position:absolute;left:0;right:0;top:986px;height:44px;background:linear-gradient(180deg,rgba(181,52,42,.16),rgba(181,52,42,0))"></div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("04-zero-shop", head(css)+body)

# ======================================================= ZERO : price card + receipt
def zero_receipt():
    d=P["zero"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    rows=[("قصة شعر","120"),("قصة + دقن","160"),("حلاقة موس","100"),("تنظيف دقن","70"),("صبغة","220")]
    rowsh=''.join(f'''<div style="display:flex;justify-content:space-between;align-items:baseline;padding:14px 0;border-bottom:1px solid rgba(18,17,16,.08)">
      <div style="font-family:'Tajawal';font-weight:500;font-size:25px;color:{ink}">{n}</div>
      <div style="font-family:'Tajawal';font-weight:700;font-size:25px;color:{ink}">{p} <span style="font-size:16px;color:rgba(18,17,16,.45)">ج.م</span></div></div>''' for n,p in rows)
    css = tpl("""
    .bgc{position:absolute;inset:0;background:radial-gradient(80% 70% at 30% 25%,#262320,#100F0E 72%)}
    .card{position:absolute;width:700px;height:880px;background:{{c2}};left:230px;top:160px;transform:rotate(-3deg);
      box-shadow:0 60px 100px rgba(0,0,0,.6),0 10px 26px rgba(0,0,0,.4);padding:54px 58px}
    .rec{position:absolute;width:390px;height:740px;background:#FBF8F2;left:940px;top:300px;transform:rotate(4deg);
      box-shadow:0 50px 90px rgba(0,0,0,.55),0 8px 20px rgba(0,0,0,.35);padding:40px 34px}
    """, c2=c2)
    body=f"""
<div class="board"><div class="bgc"></div>
  <div class="card">
    <div style="display:flex;align-items:center;justify-content:space-between">
      <div style="display:flex;align-items:center;gap:16px">{mark('zero',ink,40)}{ar('zero','زيرو',44,ink,'900','line-height:1')}</div>
      {lat('zero','ZERO',16,ink,.34,400)}
    </div>
    <div style="height:4px;background:{c1};margin:24px 0 6px"></div>
    {ar('zero','قائمة الأسعار',28,ink,'700','margin:18px 0 4px')}
    {rowsh}
    <div style="margin-top:22px;display:flex;align-items:center;gap:12px">
      <div style="width:8px;height:8px;border-radius:50%;background:{c1}"></div>
      {ar('zero','الأسعار شاملة الضريبة · بدون حجز مسبق',16,'rgba(18,17,16,.55)',400)}
    </div>
  </div>
  <div class="rec">
    <div style="text-align:center">{ar('zero','زيرو',34,ink,'900','line-height:1')}</div>
    <div style="display:flex;justify-content:center;margin-top:8px">{lat('zero','BARBERSHOP',10,'rgba(18,17,16,.5)',.34,400)}</div>
    <div style="height:1px;background:rgba(18,17,16,.15);margin:22px 0"></div>
    <div style="font-family:'Tajawal';font-size:15px;color:rgba(18,17,16,.55)">الفاتورة رقم 1042</div>
    <div style="font-family:'Tajawal';font-size:15px;color:rgba(18,17,16,.55);margin-top:6px">وسط البلد · القاهرة</div>
    <div style="height:1px;background:rgba(18,17,16,.15);margin:18px 0"></div>
    <div style="display:flex;justify-content:space-between;font-family:'Tajawal';font-size:19px;color:{ink}">
      <div>قصة + دقن</div><div>160</div></div>
    <div style="display:flex;justify-content:space-between;font-family:'Tajawal';font-size:19px;color:{ink};margin-top:10px">
      <div>تنظيف دقن</div><div>70</div></div>
    <div style="height:1px;background:rgba(18,17,16,.15);margin:18px 0"></div>
    <div style="display:flex;justify-content:space-between;font-family:'Tajawal';font-weight:700;font-size:23px;color:{ink}">
      <div>الإجمالي</div><div>230</div></div>
    <div style="margin-top:30px;display:flex;justify-content:center">
      <div style="width:110px;height:110px;background:
        repeating-linear-gradient(90deg,{ink} 0 5px,transparent 5px 10px),
        repeating-linear-gradient(0deg,{ink} 0 5px,transparent 5px 10px);
        opacity:.8"></div>
    </div>
    <div style="text-align:center;margin-top:22px">{ar('zero','شكراً — نورتنا',16,'rgba(18,17,16,.6)',400)}</div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("04-zero-receipt", head(css)+body)

# ======================================================= ZERO : booking app
def zero_phone():
    d=P["zero"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    days=[("الخميس","28",True),("الجمعة","29",False),("السبت","30",False),("الأحد","31",False)]
    chips=''.join(f'''<div style="flex:1;height:86px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;
      background:{c1 if on else "rgba(255,255,255,.06)"};border:1px solid {c1 if on else "rgba(255,255,255,.10)"}">
      <div style="font-family:'Tajawal';font-size:13px;color:{'#EFEBE3' if on else 'rgba(239,235,227,.6)'}">{n}</div>
      <div style="font-family:'Tajawal';font-weight:700;font-size:22px;color:{'#EFEBE3' if on else 'rgba(239,235,227,.85)'}">{num}</div></div>''' for n,num,on in days)
    slots=["4:00","4:30","5:00","5:30","6:00","6:30","7:00","7:30"]
    grid=''.join(f'''<div style="height:50px;border-radius:14px;display:flex;align-items:center;justify-content:center;
      background:{c1 if s=="6:00" else "rgba(255,255,255,.06)"};border:1px solid {c1 if s=="6:00" else "rgba(255,255,255,.10)"};
      font-family:'Tajawal';font-weight:700;font-size:16px;color:{'#EFEBE3' if s=="6:00" else 'rgba(239,235,227,.8)'}">{s}</div>''' for s in slots)
    inner=f"""
{notch()}
{statusbar(c2)}
<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 24px 8px">
  <div style="display:flex;align-items:center;gap:12px">{mark('zero',c2,26)}{ar('zero','زيرو',28,c2,'900','line-height:1')}</div>
  {lat('zero','ZERO',12,'rgba(239,235,227,.5)',.3,400)}
</div>
<div style="padding:0 24px">
  {ar('zero','اختار ميعادك',20,'rgba(239,235,227,.55)',400,'margin:10px 0 14px')}
  <div style="display:flex;gap:9px">{chips}</div>
  <div style="margin-top:24px">{ar('zero','المواعيد المتاحة',17,'rgba(239,235,227,.55)',400)}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-top:12px">{grid}</div>
  <div style="margin-top:24px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:14px 16px;display:flex;align-items:center;gap:14px">
    <div style="width:44px;height:44px;border-radius:50%;background:rgba(181,52,42,.22);border:1px solid rgba(181,52,42,.5);display:flex;align-items:center;justify-content:center">
      <div style="font-family:'Tajawal';font-weight:700;font-size:16px;color:#EFEBE3">ك</div></div>
    <div>
      <div style="font-family:'Tajawal';font-weight:700;font-size:17px;color:#EFEBE3">كريم — حلاق أول</div>
      <div style="font-family:'Tajawal';font-size:13px;color:rgba(239,235,227,.5);margin-top:3px">متاح 6:00 م</div>
    </div>
  </div>
  <div style="margin-top:16px;height:56px;border-radius:18px;background:{c1};display:flex;align-items:center;justify-content:center">
    <div style="font-family:'Tajawal';font-weight:700;font-size:19px;color:#EFEBE3">تأكيد الحجز</div></div>
</div>"""
    css = """
    .pw{position:absolute;left:50%;top:140px;margin-left:-200px;transform:rotate(-1.5deg)}
    .glow{position:absolute;left:50%;top:50%;width:1200px;height:1200px;margin:-600px 0 0 -600px;border-radius:50%;
      background:radial-gradient(45% 45% at 50% 50%,rgba(181,52,42,.16),rgba(181,52,42,0) 70%)}
    """
    body=f"""
<div class="board" style="background:#0C0B0A">
  <div class="glow"></div>
  <div class="pw">{phone(inner, '#131110', 400, 830, bezel='#26221F')}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("04-zero-phone", head(css)+body)

if __name__=="__main__":
    for f in [kheet_shop, kheet_bag, kheet_post, zero_shop, zero_receipt, zero_phone]:
        print(f())
