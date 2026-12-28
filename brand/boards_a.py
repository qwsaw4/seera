# -*- coding: utf-8 -*-
from gen_common import P, head, write
from gen_logos import mark, CREAM
from appkit import tpl, ar, lat, statusbar, notch, phone

# ======================================================= MAZAG : storefront
def mazag_sign():
    d=P["mazag"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    css = tpl("""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#F2E9DA,#E7DBC8)}
    .band{position:absolute;left:80px;right:80px;top:176px;height:214px;background:{{c1}};
      box-shadow:0 24px 50px rgba(70,35,18,.26)}
    .band .in{position:absolute;inset:13px;border:1.5px solid rgba(245,236,222,.38)}
    .reveal{position:absolute;left:80px;right:80px;top:390px;height:20px;
      background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,0))}
    .glass{position:absolute;left:80px;right:80px;top:410px;height:566px;overflow:hidden;background:#15171a}
    .interior{position:absolute;inset:0;background:
        radial-gradient(58% 44% at 30% 26%, rgba(233,161,59,.38), rgba(233,161,59,0) 72%),
        radial-gradient(42% 34% at 72% 52%, rgba(233,161,59,.20), rgba(233,161,59,0) 72%),
        linear-gradient(180deg,#1d1e22,#101113)}
    .counter{position:absolute;left:0;right:0;bottom:0;height:132px;background:#0c0d0f;
      box-shadow:inset 0 1px 0 rgba(233,161,59,.22)}
    .refl{position:absolute;inset:0;background:linear-gradient(104deg,rgba(255,255,255,.11) 0 13%,rgba(255,255,255,0) 13% 33%,rgba(255,255,255,.05) 33% 42%,rgba(255,255,255,0) 42%)}
    .mull{position:absolute;top:0;bottom:0;width:9px;background:#24272c}
    .door{position:absolute;right:190px;top:410px;width:300px;height:566px;background:#1a1c20;
      border-left:9px solid #24272c;border-right:9px solid #24272c;border-top:9px solid #24272c}
    .door .g{position:absolute;inset:0;background:linear-gradient(155deg,rgba(255,255,255,.12),rgba(255,255,255,0) 58%)}
    .handle{position:absolute;right:36px;top:250px;width:7px;height:180px;background:#C7B496;border-radius:6px;
      box-shadow:0 4px 10px rgba(0,0,0,.4)}
    .kick{position:absolute;left:80px;right:80px;top:976px;height:34px;background:#292b2f}
    .walk{position:absolute;left:0;right:0;top:1010px;height:190px;background:linear-gradient(180deg,#D6CEBF,#C7BEAD)}
    .wallshadow{position:absolute;left:80px;right:80px;top:1010px;height:30px;
      background:linear-gradient(180deg,rgba(50,30,15,.38),rgba(50,30,15,0))}
    .pave{position:absolute;left:0;right:0;height:1.5px;background:rgba(0,0,0,.06)}
    .chalk{position:absolute;left:132px;top:96px;width:158px;height:230px;background:#1e2024;
      border:4px solid #C7B496;box-shadow:0 18px 34px rgba(0,0,0,.45)}
    """, c1=c1)
    rows=''.join('<div style="display:flex;justify-content:space-between"><div style="font-family:Cairo;font-size:12px;color:rgba(245,236,222,.8)">%s</div><div style="font-family:Cairo;font-size:12px;color:rgba(245,236,222,.55)">%s</div></div>'%(n,p) for n,p in [('برتقال','35'),('مانجو','40'),('قهوة','30'),('لاتيه','45')])
    body = f"""
<div class="board" style="background:{bg}">
  <div class="wall"></div>
  <div class="band"><div class="in"></div>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
      {ar('mazag','مزاج',96,'#F5ECDE','900','line-height:1')}
      <div style="display:flex;align-items:center;gap:16px;margin-top:14px">
        {ar('mazag','عصير وقهوة',21,'rgba(245,236,222,.92)',400)}
        <div style="width:52px;height:1.5px;background:rgba(245,236,222,.5)"></div>
        {lat('mazag','MAZAG',15,'rgba(245,236,222,.92)',.40,600)}
      </div>
    </div>
  </div>
  <div class="reveal"></div>
  <div class="glass">
    <div class="interior"></div>
    <div style="position:absolute;left:24%;top:0;width:2px;height:150px;background:rgba(255,255,255,.14)"></div>
    <div style="position:absolute;left:calc(24% - 12px);top:146px;width:26px;height:26px;border-radius:50%;background:rgba(233,161,59,.9);box-shadow:0 0 40px 14px rgba(233,161,59,.30)"></div>
    <div style="position:absolute;left:58%;top:0;width:2px;height:120px;background:rgba(255,255,255,.12)"></div>
    <div style="position:absolute;left:calc(58% - 10px);top:116px;width:22px;height:22px;border-radius:50%;background:rgba(233,161,59,.8);box-shadow:0 0 34px 12px rgba(233,161,59,.24)"></div>
    <div class="counter"></div>
    <div class="refl"></div>
    <div class="mull" style="left:31%"></div>
    <div class="mull" style="left:64%"></div>
    <div class="chalk">
      <div style="padding:14px 12px;display:flex;flex-direction:column;gap:9px">
        <div style="font-family:'Cairo';font-weight:700;font-size:15px;color:#E9A13B;text-align:center">النهاردة</div>
        <div style="height:1px;background:rgba(199,180,150,.35)"></div>
        {rows}
      </div>
    </div>
  </div>
  <div class="door"><div class="g"></div><div class="handle"></div></div>
  <div class="kick"></div>
  <div class="walk">
    <div class="pave" style="top:52px"></div><div class="pave" style="top:112px"></div>
  </div>
  <div class="wallshadow"></div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("01-mazag-sign", head(css)+body)

# ======================================================= MAZAG : cup
def mazag_cup():
    d=P["mazag"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    cup=f"""
<svg width="470" height="720" viewBox="0 0 470 720">
  <defs>
    <clipPath id="bd"><path d="M26 84 H444 L404 622 a42 42 0 0 1 -42 38 H108 a42 42 0 0 1 -42 -38 Z"/></clipPath>
    <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".12"/>
      <stop offset=".18" stop-color="#000" stop-opacity="0"/>
      <stop offset=".58" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".20"/>
    </linearGradient>
  </defs>
  <path d="M26 84 H444 L404 622 a42 42 0 0 1 -42 38 H108 a42 42 0 0 1 -42 -38 Z" fill="#FBF5EA"/>
  <g clip-path="url(#bd)">
    <rect x="0" y="268" width="470" height="196" fill="{c1}"/>
    <rect x="0" y="0" width="470" height="720" fill="url(#sh)"/>
  </g>
  <rect x="8" y="58" width="454" height="30" rx="9" fill="#EFE5D3"/>
  <path d="M34 60 L44 20 a16 16 0 0 1 16 -14 H410 a16 16 0 0 1 16 14 L436 60 Z" fill="#F7EFE1"/>
  <rect x="34" y="42" width="402" height="6" fill="#E2D5BF"/>
</svg>"""
    css = tpl("""
    .glow{position:absolute;left:50%;top:50%;width:1150px;height:1150px;margin:-575px 0 0 -575px;border-radius:50%;
      background:radial-gradient(50% 50% at 50% 50%, rgba(255,255,255,.16), rgba(255,255,255,0) 70%)}
    .cupwrap{position:absolute;left:50%;top:150px;width:470px;height:720px;margin-left:-235px}
    .sh{position:absolute;left:50%;top:872px;width:430px;height:54px;margin-left:-215px;border-radius:50%;
      background:radial-gradient(50% 50% at 50% 50%, rgba(40,15,5,.45), rgba(40,15,5,0) 72%)}
    """)
    body=f"""
<div class="board" style="background:{c1}">
  <div class="glow"></div>
  <div class="sh"></div>
  <div class="cupwrap">
    {cup}
    <div style="position:absolute;left:0;right:0;top:150px;display:flex;justify-content:center">
      {ar('mazag','مزاج',92,'#C0562F','900','line-height:1')}</div>
    <div style="position:absolute;left:0;right:0;top:310px;display:flex;flex-direction:column;align-items:center;gap:10px">
      {lat('mazag','MAZAG',17,'#F5ECDE',.40,600)}
      {ar('mazag','عصير طازة · قهوة مختصة',18,'rgba(245,236,222,.9)',400)}
    </div>
    <div style="position:absolute;left:0;right:0;top:520px;text-align:center">
      {ar('mazag','المعادي · القاهرة',17,'rgba(28,26,23,.45)',400)}
    </div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("01-mazag-cup", head(css)+body)

# ======================================================= MAZAG : instagram post
def mazag_post():
    d=P["mazag"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    I=lambda p,sw=1.6: f'<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="{ink}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{p}</svg>'
    inner=f"""
{notch()}
{statusbar(ink)}
<div style="display:flex;align-items:center;gap:13px;padding:6px 22px 12px">
  <div style="width:46px;height:46px;border-radius:50%;background:{c1};display:flex;align-items:center;justify-content:center;flex:0 0 auto">
    <div style="font-family:'Cairo';font-weight:900;font-size:17px;color:#F5ECDE">مزاج</div></div>
  <div style="flex:1;min-width:0">
    <div style="font-family:Inter;font-weight:600;font-size:16px;color:{ink}">mazag.cafe</div>
    <div style="font-family:'Cairo';font-weight:400;font-size:13px;color:rgba(28,26,23,.5)">المعادي، القاهرة</div>
  </div>
  <div style="font-family:Inter;font-size:20px;color:{ink};letter-spacing:2px;padding-bottom:10px">···</div>
</div>
<div style="position:relative;width:378px;height:378px;background:{c1};overflow:hidden">
  <div style="position:absolute;width:300px;height:300px;border-radius:50%;background:{c2};opacity:.22;left:-110px;bottom:-120px"></div>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 30px">
    {ar('mazag','قهوة الصبح','38','#F5ECDE','900','line-height:1.25')}
    {ar('mazag','مش عادة، دي مزاج','38','#F5ECDE','900','line-height:1.25')}
    <div style="display:flex;align-items:center;gap:11px;margin-top:18px">
      <div style="width:30px;height:1.5px;background:rgba(245,236,222,.65)"></div>
      {lat('mazag','MAZAG',11,'rgba(245,236,222,.92)',.36,600)}
    </div>
  </div>
</div>
<div style="display:flex;align-items:center;gap:16px;padding:12px 20px 4px">
  {I('<path d="M12 20s-7-4.6-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.4 12 20 12 20z"/>')}
  {I('<path d="M21 11.5a8.4 8.4 0 0 1-8.4 8.4 8.5 8.5 0 0 1-4-1L3 20l1.2-5.3a8.4 8.4 0 1 1 16.8-3.2z"/>')}
  {I('<path d="M22 3 2 10.5l7 2.5 2.5 7L22 3z"/>')}
  <div style="flex:1"></div>
  {I('<path d="M6 3h12v18l-6-4.5L6 21V3z"/>')}
</div>
<div style="padding:2px 22px 0">
  <div style="font-family:'Cairo';font-weight:700;font-size:14px;color:{ink}">124 إعجاب</div>
  <div style="font-family:'Cairo';font-weight:400;font-size:14px;color:{ink};margin-top:7px;line-height:1.6">عصير طازة كل يوم من 7 الصبح</div>
  <div style="font-family:'Cairo';font-weight:400;font-size:13px;color:rgba(28,26,23,.42);margin-top:5px">#مزاج #المعادي</div>
</div>"""
    css = tpl("""
    .pw{position:absolute;left:50%;top:140px;margin-left:-200px;transform:rotate(-2deg)}
    .back{position:absolute;left:50%;top:120px;width:400px;height:830px;margin-left:-186px;border-radius:58px;
      background:{{c1}};opacity:.22;transform:rotate(4deg)}
    """, c1=c1)
    body=f"""
<div class="board" style="background:{bg}">
  <div style="position:absolute;inset:0;background:radial-gradient(72% 62% at 50% 38%,#FCF6EC,#EDE1CF)"></div>
  <div class="back"></div>
  <div class="pw">{phone(inner, bg, 400, 700)}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("01-mazag-post", head(css)+body)

# ======================================================= BAYAD : entrance
def bayad_door():
    d=P["bayad"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    css = tpl("""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#F0EEE8,#E5E2DA)}
    .frame{position:absolute;left:420px;top:96px;width:760px;height:918px;background:{{ink}};
      box-shadow:0 34px 80px rgba(15,59,63,.22)}
    .glass{position:absolute;inset:14px;background:linear-gradient(150deg,#EFF4F1,#DDE8E3 60%,#E9F0EC);overflow:hidden}
    .glow{position:absolute;inset:0;background:
      radial-gradient(60% 50% at 30% 30%, rgba(255,255,255,.85), rgba(255,255,255,0) 70%),
      linear-gradient(100deg,rgba(255,255,255,.5) 0 12%,rgba(255,255,255,0) 12% 26%,rgba(255,255,255,.25) 26% 34%,rgba(255,255,255,0) 34%)}
    .divider{position:absolute;top:0;bottom:0;left:470px;width:12px;background:{{ink}}}
    .leaf{position:absolute;top:0;bottom:0;left:482px;right:0;background:linear-gradient(150deg,#E9F1ED,#D7E4DF);overflow:hidden}
    .bar{position:absolute;left:34px;right:34px;top:398px;height:13px;background:linear-gradient(180deg,#D8B26C,#B98F45);
      border-radius:6px;box-shadow:0 6px 14px rgba(0,0,0,.16)}
    .threshold{position:absolute;left:420px;width:760px;top:1006px;height:12px;background:#0c2c30}
    .floor{position:absolute;left:0;right:0;top:1014px;height:186px;background:linear-gradient(180deg,#DCD9D1,#CECBC3)}
    .plate{position:absolute;left:120px;top:300px;width:352px;height:132px;background:{{ink}};border-radius:10px;
      box-shadow:0 16px 32px rgba(15,59,63,.20);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
    .wallshadow{position:absolute;left:420px;width:760px;top:1014px;height:26px;
      background:linear-gradient(180deg,rgba(15,59,63,.30),rgba(15,59,63,0))}
    """, ink=ink)
    body=f"""
<div class="board" style="background:{bg}">
  <div class="wall"></div>
  <div class="frame">
    <div class="glass">
      <div class="glow"></div>
      <div style="position:absolute;left:0;top:0;width:470px;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center">
        {mark('bayad',ink,104)}
        <div style="height:26px"></div>
        {ar('bayad','بياض',118,ink,'800','line-height:1')}
        <div style="height:20px"></div>
        {lat('bayad','BAYAD',21,ink,.42,600)}
        <div style="width:132px;height:1px;background:rgba(15,59,63,.30);margin:22px 0"></div>
        {ar('bayad','عيادة أسنان',27,'rgba(15,59,63,.72)',400)}
      </div>
      <div class="divider"></div>
      <div class="leaf"><div class="glow"></div><div class="bar"></div></div>
    </div>
  </div>
  <div class="threshold"></div>
  <div class="floor"></div>
  <div class="wallshadow"></div>
  <div class="plate">
    {ar('bayad','مواعيد العمل',20,'rgba(246,242,234,.65)',400)}
    {ar('bayad','١٠ ص — ١٠ م',22,'#F6F2EA',700,'margin-top:8px')}
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("02-bayad-door", head(css)+body)

# ======================================================= BAYAD : appointment card
def bayad_card():
    d=P["bayad"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    css = tpl("""
    .bgc{position:absolute;inset:0;background:radial-gradient(85% 80% at 28% 26%,#134a4f,#0A2A2E 70%)}
    .card{position:absolute;width:920px;height:404px;border-radius:20px;background:{{bg}};
      box-shadow:0 46px 90px rgba(0,0,0,.46),0 8px 20px rgba(0,0,0,.3);overflow:hidden}
    .back{left:290px;top:196px;transform:rotate(-5deg);background:{{ink}}}
    .front{left:520px;top:330px;transform:rotate(3deg);display:flex}
    """, bg=bg, ink=ink)
    back=f"""
<div class="card back">
  <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:.09">
    <div style="transform:rotate(-90deg)">{ar('bayad','بياض',300,'#F6F2EA','800','line-height:1')}</div>
  </div>
  <div style="position:absolute;right:56px;top:30px">{ar('bayad','بياض',58,'#F6F2EA','800','line-height:1')}</div>
  <div style="position:absolute;right:56px;bottom:52px">{lat('bayad','BAYAD DENTAL',15,'rgba(246,242,234,.7)',.34,600)}</div>
</div>"""
    front=f"""
<div style="flex:1;padding:40px 40px 34px;display:flex;flex-direction:column">
  <div style="display:flex;align-items:flex-start;justify-content:space-between">
    <div>
      {ar('bayad','بطاقة موعد',28,ink,'800','line-height:1.1')}
      {lat('bayad','APPOINTMENT CARD',10,'rgba(15,59,63,.5)',.32,600,'margin-top:9px')}
    </div>
    <div style="font-family:'Almarai';font-size:15px;color:rgba(15,59,63,.55)">بطاقة متابعة</div>
  </div>
  <div style="height:1px;background:rgba(15,59,63,.13);margin:20px 0 18px"></div>
  <div style="display:flex;gap:54px">
    <div>
      <div style="font-family:'Almarai';font-size:14px;color:rgba(15,59,63,.5);font-weight:400">التاريخ</div>
      <div style="font-family:'Almarai';font-weight:800;font-size:31px;color:{ink};margin-top:7px">الاثنين ٤ يناير</div>
    </div>
    <div>
      <div style="font-family:'Almarai';font-size:14px;color:rgba(15,59,63,.5);font-weight:400">الساعة</div>
      <div style="font-family:'Almarai';font-weight:800;font-size:31px;color:{ink};margin-top:7px">6:30 م</div>
    </div>
  </div>
  <div style="display:flex;gap:54px;margin-top:22px">
    <div>
      <div style="font-family:'Almarai';font-size:14px;color:rgba(15,59,63,.5);font-weight:400">الطبيب</div>
      <div style="font-family:'Almarai';font-weight:700;font-size:22px;color:{ink};margin-top:5px">د. نور حسن</div>
    </div>
    <div>
      <div style="font-family:'Almarai';font-size:14px;color:rgba(15,59,63,.5);font-weight:400">الخدمة</div>
      <div style="font-family:'Almarai';font-weight:700;font-size:22px;color:{ink};margin-top:5px">تنظيف وتلميع</div>
    </div>
  </div>
  <div style="margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between">
    <div style="display:flex;align-items:center;gap:10px">
      <div style="width:7px;height:7px;border-radius:50%;background:{c1}"></div>
      <div style="font-family:'Almarai';font-size:14px;color:rgba(15,59,63,.6)">برجاء الحضور قبل الموعد بـ 10 دقائق</div>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center">
      <div style="margin-left:5px">{mark('bayad',ink,55)}</div>
      <div style="height:5px"></div>
      {ar('bayad','بياض',56,ink,'800','line-height:1')}
      <div style="height:6px"></div>
      {lat('bayad','BAYAD',9,'rgba(15,59,63,.55)',.34,600)}
    </div>
  </div>
</div>
<div style="width:216px;background:{c2};padding:34px 26px;display:flex;flex-direction:column;justify-content:space-between">
  <div>
    {ar('bayad','التجمع الخامس',20,ink,'700','line-height:1.2')}
    <div style="font-family:'Almarai';font-size:14px;color:rgba(15,59,63,.6);margin-top:8px;line-height:1.6">شارع التسعين<br>مبنى 4 — الدور الثاني</div>
  </div>
  <div>
    <div style="font-family:'Almarai';font-weight:700;font-size:18px;color:{ink};direction:ltr;text-align:right">010 2233 4455</div>
    <div style="font-family:'Almarai';font-size:13px;color:rgba(15,59,63,.6);margin-top:5px;direction:ltr;text-align:right">bayad.clinic</div>
  </div>
</div>"""
    body=f"""
<div class="board"><div class="bgc"></div>
  {back}
  <div class="card front">{front}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("02-bayad-card", head(css)+body)

# ======================================================= BAYAD : booking app
def bayad_phone():
    d=P["bayad"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    check=f'<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#F6F2EA" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
    pin=f'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="{ink}" stroke-width="1.7"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>'
    inner=f"""
{notch()}
{statusbar(ink)}
<div style="display:flex;align-items:center;justify-content:space-between;padding:6px 24px 4px">
  <div style="font-family:'Almarai';font-weight:800;font-size:23px;color:{ink}">بياض</div>
  <div style="width:38px;height:38px;border-radius:13px;background:{c2};display:flex;align-items:center;justify-content:center">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="{ink}" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
  </div>
</div>
<div style="padding:18px 24px 0;display:flex;flex-direction:column;align-items:center;text-align:center">
  <div style="width:86px;height:86px;border-radius:50%;background:{c1};display:flex;align-items:center;justify-content:center;box-shadow:0 14px 30px rgba(44,122,115,.32)">{check}</div>
  <div style="font-family:'Almarai';font-weight:800;font-size:26px;color:{ink};margin-top:20px">تم تأكيد موعدك</div>
  <div style="font-family:'Almarai';font-weight:400;font-size:15px;color:rgba(15,59,63,.6);margin-top:9px;line-height:1.7">هنبعتلك تذكير قبل الموعد بيوم<br>وممكن تغيّر الميعاد في أي وقت</div>
</div>
<div style="margin:22px 22px 0;background:#fff;border:1px solid rgba(15,59,63,.09);border-radius:20px;padding:20px 22px">
  <div style="display:flex;justify-content:space-between;align-items:center">
    <div style="font-family:'Almarai';font-weight:700;font-size:18px;color:{ink}">الاثنين ٤ يناير</div>
    <div style="font-family:'Almarai';font-weight:800;font-size:18px;color:{c1}">6:30 م</div>
  </div>
  <div style="height:1px;background:rgba(15,59,63,.09);margin:15px 0"></div>
  <div style="display:flex;justify-content:space-between">
    <div style="font-family:'Almarai';font-size:15px;color:rgba(15,59,63,.65)">د. نور حسن</div>
    <div style="font-family:'Almarai';font-size:15px;color:rgba(15,59,63,.65)">تنظيف وتلميع</div>
  </div>
</div>
<div style="margin:14px 22px 0;background:{c2};border-radius:20px;padding:18px 22px;display:flex;align-items:center;gap:12px">
  {pin}
  <div>
    <div style="font-family:'Almarai';font-weight:700;font-size:15px;color:{ink}">التجمع الخامس — شارع التسعين</div>
    <div style="font-family:'Almarai';font-size:13px;color:rgba(15,59,63,.6);margin-top:3px">مبنى 4 · الدور الثاني</div>
  </div>
</div>
<div style="margin:16px 22px 0;display:flex;gap:11px">
  <div style="flex:1;height:54px;border-radius:16px;background:{ink};display:flex;align-items:center;justify-content:center">
    <div style="font-family:'Almarai';font-weight:700;font-size:16px;color:#F6F2EA">إضافة للتقويم</div></div>
  <div style="width:54px;height:54px;border-radius:16px;background:#fff;border:1px solid rgba(15,59,63,.12);display:flex;align-items:center;justify-content:center">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="{ink}" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg></div>
</div>
"""
    css = tpl("""
    .pw{position:absolute;left:50%;top:230px;margin-left:-200px;transform:rotate(1.5deg)}
    """)
    body=f"""
<div class="board" style="background:{c2}">
  <div style="position:absolute;left:-190px;top:-190px;width:760px;height:760px;border-radius:50%;background:rgba(255,255,255,.5)"></div>
  <div style="position:absolute;right:-140px;bottom:-200px;width:660px;height:660px;border-radius:50%;background:rgba(44,122,115,.10)"></div>
  <div class="pw">{phone(inner, bg, 400, 700)}</div>
  <div class="grain"></div><div class="vig"></div>


</div></div>"""
    return write("02-bayad-phone", head(css)+body)

if __name__=="__main__":
    for f in [mazag_sign, mazag_cup, mazag_post, bayad_door, bayad_card, bayad_phone]:
        print(f())
