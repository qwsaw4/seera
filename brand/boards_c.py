# -*- coding: utf-8 -*-
from gen_common import P, head, write
from gen_logos import mark
from appkit import tpl, ar, lat, statusbar, notch, phone

def kheet_shop2():
    d=P["kheet"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    rail_y=600
    garm=[("470",96,"#D9A6A0",200),("560",86,"#EFE6DA",160),("650",104,"#4A2C42",250),
          ("740",88,"#E7C4BE",180),("830",96,"#B08D57",230)]
    gh=""
    for x,w,col,h in garm:
        gh += (f'<div style="position:absolute;left:{x}px;top:{rail_y-430}px;width:2px;height:26px;background:rgba(58,34,51,.35)"></div>'
               f'<div style="position:absolute;left:{int(x)-w//2+1}px;top:{rail_y-430+26}px;width:{w}px;height:{h}px;'
               f'background:{col};border-radius:6px 6px 3px 3px;box-shadow:0 8px 18px rgba(58,34,51,.16)"></div>')
    css = tpl("""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#EFE7DC,#E2D7C9)}
    .band{position:absolute;left:90px;right:90px;top:150px;height:240px;background:{{ink}};
      box-shadow:0 22px 50px rgba(58,34,51,.30)}
    .rule{position:absolute;left:90px;right:90px;height:1px;background:{{c2}};opacity:.5}
    .win{position:absolute;left:90px;top:430px;width:900px;height:540px;overflow:hidden;
      background:linear-gradient(180deg,#F4EDE3,#E3D6C6);box-shadow:inset 0 0 0 3px {{ink}},0 20px 44px rgba(58,34,51,.18)}
    .pool{position:absolute;left:-60px;top:-160px;width:900px;height:520px;border-radius:50%;
      background:radial-gradient(50% 50% at 50% 50%,rgba(255,246,228,.85),rgba(255,246,228,0) 70%)}
    .floor{position:absolute;left:0;right:0;bottom:0;height:110px;background:linear-gradient(180deg,#D8C8B6,#CBB9A4)}
    .poster{position:absolute;left:44px;top:60px;width:300px;height:400px;background:{{c1}};
      box-shadow:0 16px 34px rgba(58,34,51,.22);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
    .refl{position:absolute;inset:0;background:linear-gradient(102deg,rgba(255,255,255,.30) 0 9%,rgba(255,255,255,0) 9% 26%,rgba(255,255,255,.14) 26% 33%,rgba(255,255,255,0) 33% 100%)}
    .door{position:absolute;left:1030px;top:430px;width:480px;height:540px;background:linear-gradient(180deg,#F0E8DC,#DFD1BF);
      box-shadow:inset 0 0 0 6px {{ink}},0 20px 44px rgba(58,34,51,.18)}
    .pull{position:absolute;left:56px;top:250px;width:210px;height:16px;background:{{c2}};border-radius:8px;
      box-shadow:0 3px 8px rgba(0,0,0,.25)}
    .brk{position:absolute;top:238px;width:10px;height:40px;background:{{c2}};border-radius:4px}
    .walk{position:absolute;left:0;right:0;top:970px;height:230px;background:linear-gradient(180deg,#CDBFAD,#BBA995)}
    .joint{position:absolute;left:0;right:0;top:1042px;height:1px;background:rgba(90,70,55,.20)}
    """, ink=ink, c1=c1, c2=c2)
    body=f"""
<div class="board">
  <div class="wall"></div>
  <div class="band">
    <div class="rule" style="top:24px"></div><div class="rule" style="bottom:24px"></div>
    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:40px">
      {ar('kheet','خيط',142,'#F1EAE1','700','line-height:1')}
      <div style="width:1px;height:92px;background:rgba(176,141,87,.55)"></div>
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:12px">
        {lat('kheet','KHEET',25,c2,.44,600)}
        {ar('kheet','أزياء نسائية',21,'rgba(241,234,225,.75)',400)}
      </div>
    </div>
  </div>
  <div class="win">
    <div class="pool"></div>
    <div class="floor"></div>
    <div class="poster">
      {ar('kheet','المجموعة',28,'#3A2233','700','line-height:1.25')}
      {ar('kheet','الجديدة',28,'#3A2233','700','line-height:1.25')}
      <div style="width:56px;height:1px;background:rgba(58,34,51,.35);margin:10px 0"></div>
      {ar('kheet','شتاء ٢٠٢٦/٢٠٢٧',15,'rgba(58,34,51,.72)',400)}
    </div>
    <div style="position:absolute;left:390px;top:{rail_y-430}px;width:540px;height:4px;background:{c2};border-radius:2px"></div>
    {gh}
    <div style="position:absolute;left:470px;bottom:26px;width:470px;height:3px;background:rgba(58,34,51,.14)"></div>
    <div class="refl"></div>
  </div>
  <div class="door">
    <div class="pull"></div>
    <div class="brk" style="left:56px"></div><div class="brk" style="left:256px"></div>
    <div style="position:absolute;left:0;right:0;top:120px;display:flex;justify-content:center">
      {ar('kheet','خيط',54,ink,'700','line-height:1;opacity:.85')}</div>
  </div>
  <div class="walk"></div><div class="joint"></div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("03-kheet-shop", head(css)+body)

def zero_shop2():
    d=P["zero"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    pole=('<div style="position:absolute;left:132px;top:470px;width:46px;height:300px;border-radius:23px;overflow:hidden;'
          'box-shadow:0 10px 26px rgba(0,0,0,.35),inset 0 0 0 3px #C9C2B4">'
          f'<div style="position:absolute;inset:0;background:repeating-linear-gradient(38deg,{c1} 0 26px,#F6F2EA 26px 52px)"></div>'
          '<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.30),rgba(255,255,255,.18) 40%,rgba(0,0,0,.22))"></div>'
          '</div>'
          '<div style="position:absolute;left:126px;top:452px;width:58px;height:22px;background:#C9C2B4;border-radius:8px"></div>'
          '<div style="position:absolute;left:126px;top:766px;width:58px;height:22px;background:#C9C2B4;border-radius:8px"></div>')
    css = tpl("""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#DED7CB,#CFC6B8)}
    .band{position:absolute;left:90px;right:90px;top:180px;height:230px;background:#121110;
      box-shadow:0 24px 52px rgba(0,0,0,.34)}
    .red{position:absolute;left:90px;right:90px;height:7px;background:{{c1}}}
    .win{position:absolute;left:90px;top:410px;width:880px;height:540px;overflow:hidden;
      background:linear-gradient(180deg,#F2EBDF,#E2D8C8);box-shadow:inset 0 0 0 7px #121110,0 20px 44px rgba(0,0,0,.22)}
    .floor{position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(180deg,#CDBFA9,#BFB098)}
    .mirror{position:absolute;left:250px;top:60px;width:520px;height:250px;background:linear-gradient(160deg,#E9EEE9,#CFD8D3 60%,#BFC9C4);
      box-shadow:inset 0 0 0 5px #2A2622}
    .chair{position:absolute;left:330px;top:300px;width:200px;height:190px}
    .door{position:absolute;left:1010px;top:410px;width:500px;height:540px;background:linear-gradient(180deg,#EDE6DA,#DACFBD);
      box-shadow:inset 0 0 0 7px #121110,0 20px 44px rgba(0,0,0,.22)}
    .pull{position:absolute;left:60px;top:255px;width:200px;height:14px;background:#2A2622;border-radius:7px}
    .walk{position:absolute;left:0;right:0;top:950px;height:250px;background:linear-gradient(180deg,#C3B7A6,#AFA292)}
    .tile{position:absolute;left:0;right:0;height:1px;background:rgba(60,50,40,.18)}
    """, c1=c1)
    body=f"""
<div class="board">
  <div class="wall"></div>
  <div class="band">
    <div class="red" style="top:0"></div>
    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:34px">
      {mark('zero',c2,66)}
      {ar('zero','زيرو',138,c2,'900','line-height:1')}
      <div style="width:1px;height:86px;background:rgba(239,235,227,.22)"></div>
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:12px">
        {lat('zero','ZERO',30,c2,.30,400)}
        {ar('zero','حلاقة رجالي',19,'rgba(239,235,227,.65)',400)}
      </div>
    </div>
  </div>
  <div class="win">
    {pole}
    <div class="mirror"></div>
    <div class="chair">
      <div style="position:absolute;left:34px;top:0;width:132px;height:96px;background:#2A2622;border-radius:14px 14px 6px 6px"></div>
      <div style="position:absolute;left:20px;top:92px;width:160px;height:34px;background:#332E29;border-radius:8px"></div>
      <div style="position:absolute;left:88px;top:126px;width:24px;height:44px;background:#3A342E"></div>
      <div style="position:absolute;left:52px;top:168px;width:96px;height:12px;background:#2A2622;border-radius:6px"></div>
    </div>
    <div class="floor"></div>
    <div style="position:absolute;left:250px;bottom:26px;width:520px;height:4px;background:rgba(0,0,0,.10)"></div>
    <div style="position:absolute;inset:0;background:linear-gradient(102deg,rgba(255,255,255,.26) 0 8%,rgba(255,255,255,0) 8% 24%,rgba(255,255,255,.12) 24% 30%,rgba(255,255,255,0) 30% 100%)"></div>
  </div>
  <div class="door">
    <div class="pull"></div>
    <div style="position:absolute;left:0;right:0;top:110px;display:flex;flex-direction:column;align-items:center;gap:10px">
      {ar('zero','زيرو',52,ink,'900','line-height:1;opacity:.85')}
      {lat('zero','BARBERSHOP',11,'rgba(18,17,16,.5)',.34,400)}
    </div>
  </div>
  <div class="walk"></div>
  <div class="tile" style="top:1022px"></div><div class="tile" style="top:1094px"></div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("04-zero-shop", head(css)+body)

def zero_phone2():
    d=P["zero"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    days=[("الخميس","28",True),("الجمعة","29",False),("السبت","30",False),("الأحد","31",False)]
    chips=''.join(f'''<div style="flex:1;height:96px;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;
      background:{c1 if on else "rgba(255,255,255,.06)"};border:1px solid {c1 if on else "rgba(255,255,255,.10)"}">
      <div style="font-family:'Tajawal';font-size:14px;color:{'#EFEBE3' if on else 'rgba(239,235,227,.6)'}">{n}</div>
      <div style="font-family:'Tajawal';font-weight:700;font-size:24px;color:{'#EFEBE3' if on else 'rgba(239,235,227,.85)'}">{num}</div></div>''' for n,num,on in days)
    slots=["4:00","4:30","5:00","5:30","6:00","6:30","7:00","7:30"]
    grid=''.join(f'''<div style="height:56px;border-radius:15px;display:flex;align-items:center;justify-content:center;
      background:{c1 if s=="6:00" else "rgba(255,255,255,.06)"};border:1px solid {c1 if s=="6:00" else "rgba(255,255,255,.10)"};
      font-family:'Tajawal';font-weight:700;font-size:17px;color:{'#EFEBE3' if s=="6:00" else 'rgba(239,235,227,.8)'}">{s}</div>''' for s in slots)
    inner=f"""
{notch()}
{statusbar(c2)}
<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 28px 6px">
  <div style="display:flex;align-items:center;gap:12px">{mark('zero',c2,30)}{ar('zero','زيرو',32,c2,'900','line-height:1')}</div>
  {lat('zero','ZERO',13,'rgba(239,235,227,.5)',.3,400)}
</div>
<div style="padding:0 28px">
  {ar('zero','اختار ميعادك',21,'rgba(239,235,227,.55)',400,'margin:14px 0 16px')}
  <div style="display:flex;gap:10px">{chips}</div>
  <div style="margin-top:30px">{ar('zero','المواعيد المتاحة',18,'rgba(239,235,227,.55)',400)}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:9px;margin-top:14px">{grid}</div>
  <div style="margin-top:28px">{ar('zero','الحلاق',18,'rgba(239,235,227,.55)',400)}</div>
  <div style="margin-top:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:20px;padding:16px 18px;display:flex;align-items:center;gap:14px">
    <div style="width:48px;height:48px;border-radius:50%;background:rgba(181,52,42,.22);border:1px solid rgba(181,52,42,.5);display:flex;align-items:center;justify-content:center">
      <div style="font-family:'Tajawal';font-weight:700;font-size:17px;color:#EFEBE3">ك</div></div>
    <div>
      <div style="font-family:'Tajawal';font-weight:700;font-size:18px;color:#EFEBE3">كريم — حلاق أول</div>
      <div style="font-family:'Tajawal';font-size:14px;color:rgba(239,235,227,.5);margin-top:4px">متاح 6:00 م</div>
    </div>
  </div>
  <div style="margin-top:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:20px;padding:16px 18px;display:flex;align-items:center;justify-content:space-between">
    <div style="font-family:'Tajawal';font-weight:700;font-size:18px;color:#EFEBE3">قصة + دقن</div>
    <div style="font-family:'Tajawal';font-weight:700;font-size:18px;color:rgba(239,235,227,.75)">160 ج.م</div>
  </div>
  <div style="margin-top:16px;display:flex;align-items:center;justify-content:center;gap:10px">
    <div style="width:6px;height:6px;border-radius:50%;background:rgba(239,235,227,.35)"></div>
    <div style="font-family:'Tajawal';font-size:14px;color:rgba(239,235,227,.45)">المدة المتوقعة ٤٥ دقيقة · الدفع في الفرع</div></div>
  <div style="margin-top:26px;height:62px;border-radius:20px;background:{c1};display:flex;align-items:center;justify-content:center">
    <div style="font-family:'Tajawal';font-weight:700;font-size:20px;color:#EFEBE3">تأكيد الحجز</div></div>
  <div style="display:flex;justify-content:center;margin-top:22px">
    <div style="width:150px;height:5px;border-radius:3px;background:rgba(239,235,227,.28)"></div></div>
</div>"""
    css = """
    .pw{position:absolute;left:50%;top:120px;margin-left:-250px;transform:rotate(-1.2deg)}
    .glow{position:absolute;left:50%;top:50%;width:1300px;height:1300px;margin:-650px 0 0 -650px;border-radius:50%;
      background:radial-gradient(45% 45% at 50% 50%,rgba(181,52,42,.18),rgba(181,52,42,0) 70%)}
    """
    body=f"""
<div class="board" style="background:#0C0B0A">
  <div class="glow"></div>
  <div class="pw">{phone(inner, '#131110', 500, 1000, bezel='#2A2622')}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("04-zero-phone", head(css)+body)

if __name__=="__main__":
    for f in [kheet_shop2, zero_shop2, zero_phone2]:
        print(f())
