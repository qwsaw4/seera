# -*- coding: utf-8 -*-
from gen_common import P, head, write
from gen_logos import mark, lockup, hlockup, CREAM

W, H = 1600, 1200

def ar(k, txt, size, color, weight=None, extra=""):
    d=P[k]
    w = weight or d["arw"]
    return (f'<div style="font-family:\'{d["arfont"]}\';font-weight:{w};font-size:{size}px;color:{color};'
            f'line-height:1.25;{extra}">{txt}</div>')

def lat(k, txt, size, color, ls=0.3, weight=None, extra=""):
    d=P[k]
    w = weight or d["latw"]
    return (f'<div dir="ltr" style="font-family:\'{d["latfont"]}\';font-weight:{w};font-size:{size}px;'
            f'letter-spacing:{ls*size:.1f}px;color:{color};margin-right:-{ls*size:.1f}px;line-height:1;{extra}">{txt}</div>')

def phone(inner, bg, w=400, h=830, bezel="#15120F"):
    return (f'<div style="position:relative;width:{w}px;height:{h}px;border-radius:56px;background:{bezel};'
            f'padding:12px;box-shadow:0 40px 90px rgba(0,0,0,.35),0 8px 22px rgba(0,0,0,.22),'
            f'inset 0 0 0 2px rgba(255,255,255,.10)">'
            f'<div style="position:relative;width:100%;height:100%;border-radius:45px;overflow:hidden;background:{bg}">'
            f'{inner}</div></div>')

def statusbar(color, tcolor):
    return (f'<div style="display:flex;justify-content:space-between;align-items:center;padding:18px 30px 6px;direction:ltr">'
            f'<div style="font-family:Inter;font-weight:600;font-size:17px;color:{tcolor}">9:41</div>'
            f'<div style="display:flex;gap:6px;align-items:center">'
            f'<div style="display:flex;gap:2.5px;align-items:flex-end">'
            + "".join(f'<i style="display:block;width:4px;height:{6+i*3}px;background:{tcolor};border-radius:1px"></i>' for i in range(4))
            + f'</div><div style="width:22px;height:11px;border:1.6px solid {tcolor};border-radius:3px;opacity:.85"></div></div></div>')

# ---------------------------------------------------------------- MAZAG
def mazag_sign():
    d=P["mazag"]; ink,c1,c2,bg,c3 = d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    css="""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#F0E7D8,#E7DCCB)}
    .fascia{position:absolute;left:90px;right:90px;top:200px;height:230px;background:%(c1)s;
      box-shadow:0 18px 40px rgba(60,30,15,.22)}
    .fascia .in{position:absolute;inset:14px;border:1.5px solid rgba(245,236,222,.45)}
    .glass{position:absolute;left:90px;right:90px;top:430px;height:570px;background:#191A1B;
      box-shadow:inset 0 30px 60px rgba(0,0,0,.55)}
    .refl{position:absolute;inset:0;background:linear-gradient(112deg,rgba(255,255,255,.13) 0 16%%,rgba(255,255,255,0) 16%% 40%%,rgba(255,255,255,.06) 40%% 52%%,rgba(255,255,255,0) 52%%)}
    .inner{position:absolute;inset:0;background:radial-gradient(80%% 60%% at 40%% 45%%,rgba(233,161,59,.30),rgba(233,161,59,0) 70%%)}
    .mull{position:absolute;top:0;bottom:0;width:10px;background:#22252a;box-shadow:0 0 0 1px rgba(255,255,255,.05)}
    .door{position:absolute;top:430px;right:250px;width:290px;height:570px;background:#1b1d1f;
      border-right:10px solid #22252a;border-left:10px solid #22252a;border-top:10px solid #22252a}
    .handle{position:absolute;right:40px;top:250px;width:8px;height:150px;background:#B9A98E;border-radius:6px;opacity:.85}
    .walk{position:absolute;left:0;right:0;top:1000px;height:200px;background:linear-gradient(180deg,#CFC7B9,#DDD6C9)}
    .shadowline{position:absolute;left:90px;right:90px;top:1000px;height:34px;
      background:linear-gradient(180deg,rgba(60,40,25,.35),rgba(60,40,25,0))}
    .plate{position:absolute;left:150px;top:470px;width:150px;height:150px;border-radius:50%%;background:%(c1)s;
      display:flex;align-items:center;justify-content:center;box-shadow:0 14px 26px rgba(0,0,0,.35)}
    """ % {"c1":c1}
    body=f"""
<div class="board" style="background:{bg}">
  <div class="wall"></div>
  <div class="fascia"><div class="in"></div>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px">
      {ar('mazag','مزاج',132,'#F5ECDE','900')}
      <div style="display:flex;align-items:center;gap:18px;margin-top:2px">
        {lat('mazag','MAZAG',20,'#F5ECDE',.34,600,'opacity:.95')}
        <div style="width:44px;height:1.5px;background:rgba(245,236,222,.55)"></div>
        {ar('mazag','عصير وقهوة',24,'rgba(245,236,222,.9)',400)}
      </div>
    </div>
  </div>
  <div class="glass"><div class="inner"></div><div class="refl"></div>
    <div class="mull" style="left:33%"></div><div class="mull" style="left:66%"></div>
  </div>
  <div class="door"><div class="handle"></div></div>
  <div class="walk"></div><div class="shadowline"></div>
  <div class="plate">{mark('mazag','#F5ECDE',86)}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("01-mazag-sign", head(css)+body)

def mazag_cup():
    d=P["mazag"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    css="""
    .disc{position:absolute;left:50%%;top:44%%;width:1040px;height:1040px;margin-left:-520px;margin-top:-520px;
      border-radius:50%%;background:%(c2)s;opacity:.16}
    .cup{position:absolute;left:50%%;top:180px;width:400px;height:600px;margin-left:-200px}
    .body{position:absolute;inset:0;background:#F8F2E7;clip-path:polygon(0 0,100%% 0,88.5%% 100%%,11.5%% 100%%);
      overflow:hidden}
    .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.10),rgba(0,0,0,0) 22%%,rgba(0,0,0,0) 62%%,rgba(0,0,0,.16))}
    .sleeve{position:absolute;left:0;right:0;top:210px;height:180px;background:%(c1)s;display:flex;
      align-items:center;justify-content:center;flex-direction:column;gap:4px}
    .lid{position:absolute;left:-22px;right:-22px;top:-72px;height:86px;background:#EDE4D4;border-radius:16px 16px 10px 10px;
      box-shadow:inset 0 -10px 0 rgba(0,0,0,.06),0 6px 16px rgba(0,0,0,.12)}
    .lidt{position:absolute;left:26px;right:26px;top:-84px;height:26px;background:#F5EEE1;border-radius:14px 14px 6px 6px}
    .sh{position:absolute;left:50%%;bottom:60px;width:640px;height:90px;margin-left:-320px;border-radius:50%%;
      background:radial-gradient(50%% 50%% at 50%% 50%%,rgba(60,25,10,.38),rgba(60,25,10,0) 70%%)}
    """ % {"c1":c1,"c2":c2}
    body=f"""
<div class="board" style="background:{c1}">
  <div class="disc"></div>
  <div class="sh"></div>
  <div class="cup">
    <div class="lidt"></div>
    <div class="lid"></div>
    <div class="body">
      <div class="shade"></div>
      <div style="position:absolute;top:64px;left:0;right:0;display:flex;justify-content:center">{ar('mazag','مزاج',86,'#C0562F','900')}</div>
      <div class="sleeve">
        <div style="display:flex;align-items:center;gap:14px">
          {mark('mazag','#F5ECDE',44)}
          {lat('mazag','MAZAG',17,'#F5ECDE',.36,600)}
        </div>
        <div style="font-family:'Cairo';font-weight:400;font-size:19px;color:rgba(245,236,222,.85)">عصير طازة · قهوة مختصة</div>
      </div>
      <div style="position:absolute;bottom:60px;left:0;right:0;text-align:center;font-family:'Cairo';font-weight:400;font-size:18px;color:rgba(28,26,23,.5)">المعادي · القاهرة</div>
    </div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("01-mazag-cup", head(css)+body)

def mazag_post():
    d=P["mazag"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    heart=('<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="1.7"><path d="M12 20s-7-4.6-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.4 12 20 12 20z"/></svg>'%ink)
    comment=('<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="1.7"><path d="M21 12a8 8 0 1 1-3.2-6.4"/><path d="M21 4v5h-5"/><path d="M20.5 11.6A8 8 0 0 1 5 17l-2 3 1-4.4"/></svg>'%ink)
    send=('<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="1.7"><path d="M22 3 2 10.5l7 2.5 2.5 7L22 3z"/></svg>'%ink)
    save=('<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="1.7"><path d="M6 3h12v18l-6-4.5L6 21V3z"/></svg>'%ink)
    inner=f"""
<div style="position:absolute;left:50%;top:44px;transform:translateX(-50%);width:110px;height:26px;background:#000;border-radius:14px;z-index:5"></div>
{statusbar(c1, ink)}
<div style="display:flex;align-items:center;gap:14px;padding:14px 22px 12px">
  <div style="width:52px;height:52px;border-radius:50%;background:{c1};display:flex;align-items:center;justify-content:center">{mark('mazag','#F5ECDE',30)}</div>
  <div style="flex:1">
    <div style="font-family:Inter;font-weight:600;font-size:17px;color:{ink}">mazag.cafe</div>
    <div style="font-family:'Cairo';font-weight:400;font-size:14px;color:rgba(28,26,23,.55)">المعادي، القاهرة · راعي</div>
  </div>
  <div style="font-family:Inter;font-size:22px;color:{ink};letter-spacing:2px">···</div>
</div>
<div style="position:relative;width:400px;height:400px;background:{c1};overflow:hidden">
  <div style="position:absolute;width:330px;height:330px;border-radius:50%;background:{c2};opacity:.20;left:-90px;bottom:-110px"></div>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 34px;gap:14px">
    {ar('mazag','قهوة الصبح','44','#F5ECDE','900','line-height:1.15')}
    {ar('mazag','مش عادة... دي مزاج','44','#F5ECDE','900','line-height:1.15')}
    <div style="display:flex;align-items:center;gap:12px;margin-top:12px">
      <div style="width:34px;height:1.5px;background:rgba(245,236,222,.6)"></div>
      {lat('mazag','MAZAG',12,'rgba(245,236,222,.9)',.34,600)}
    </div>
  </div>
</div>
<div style="display:flex;align-items:center;gap:18px;padding:14px 22px 6px">{heart}{comment}{send}<div style="flex:1"></div>{save}</div>
<div style="padding:0 22px">
  <div style="font-family:'Cairo';font-weight:700;font-size:15px;color:{ink}">١٢٤ إعجاب</div>
  <div style="font-family:'Cairo';font-weight:400;font-size:15px;color:{ink};margin-top:8px;line-height:1.5">
    <span style="font-weight:700">mazag.cafe</span> عصير طازة كل يوم من ٧ الصبح ☀️
  </div>
  <div style="font-family:'Cairo';font-weight:400;font-size:14px;color:rgba(28,26,23,.45);margin-top:6px">#مزاج #المعادي</div>
</div>"""
    css="""
    .phonewrap{position:absolute;left:50%%;top:150px;transform:translateX(-50%%) rotate(-2deg)}
    .back{position:absolute;left:50%%;top:120px;width:400px;height:830px;margin-left:-190px;border-radius:56px;
      background:%(c1)s;opacity:.25;transform:rotate(4deg)}
    """ % {"c1":c1}
    body=f"""
<div class="board" style="background:{bg}">
  <div style="position:absolute;inset:0;background:radial-gradient(70%% 60%% at 50%% 40%%,#FBF5EA,#EFE4D3)"></div>
  <div class="back"></div>
  <div class="phonewrap">{phone(inner, bg, 400, 830)}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("01-mazag-post", head(css)+body)

# ---------------------------------------------------------------- BAYAD
def bayad_door():
    d=P["bayad"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    css="""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#EFEDE7,#E4E1D9)}
    .frame{position:absolute;left:470px;top:110px;width:660px;height:940px;background:%(ink)s;
      box-shadow:0 30px 70px rgba(0,0,0,.18)}
    .glass{position:absolute;left:500px;top:140px;width:600px;height:880px;
      background:linear-gradient(160deg,#F2F6F4,#DFE9E5 55%%,#EDF2EF);}
    .frost{position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,255,255,.55),rgba(255,255,255,0) 45%%)}
    .handle{position:absolute;left:1040px;top:430px;width:12px;height:300px;background:linear-gradient(90deg,#D8AE६E,#B98F45,#E3C48C);
      border-radius:8px}
    .floor{position:absolute;left:0;right:0;top:1050px;height:150px;background:linear-gradient(180deg,#D9D6CE,#CFCCC4)}
    .plate{position:absolute;left:180px;top:330px;width:230px;height:96px;background:%(ink)s;border-radius:8px;
      display:flex;align-items:center;justify-content:center;box-shadow:0 12px 26px rgba(0,0,0,.16)}
    """ % {"ink":ink}
    css=css.replace("D8AE६E","D8AE6E")
    body=f"""
<div class="board" style="background:{bg}">
  <div class="wall"></div>
  <div class="frame"></div>
  <div class="glass"><div class="frost"></div>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;opacity:.92">
      {mark('bayad',ink,120)}
      <div style="height:6px"></div>
      {ar('bayad','بياض',150,ink,'800')}
      {lat('bayad','BAYAD',26,ink,.40,600)}
      <div style="width:150px;height:1px;background:rgba(15,59,63,.35);margin:10px 0"></div>
      {ar('bayad','عيادة أسنان',34,'rgba(15,59,63,.75)',400)}
    </div>
  </div>
  <div class="handle"></div>
  <div class="floor"></div>
  <div class="plate">{ar('bayad','السبت — الخميس · ١٠ص — ١٠م',26,'#F6F2EA',400)}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("02-bayad-door", head(css)+body)

def bayad_card():
    d=P["bayad"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    css="""
    .bgc{position:absolute;inset:0;background:radial-gradient(80%% 80%% at 30%% 30%%,#12464B,#0B2E32)}
    .card{position:absolute;width:920px;height:520px;border-radius:22px;background:%(bg)s;
      box-shadow:0 40px 80px rgba(0,0,0,.45),0 6px 18px rgba(0,0,0,.3);overflow:hidden}
    .c2{left:300px;top:250px;transform:rotate(-4deg)}
    .c1{left:520px;top:330px;transform:rotate(3deg);opacity:.98}
    """ % {"bg":bg}
    front=f"""
<div class="card c2" style="background:{ink}">
  <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:.10">
    <div style="transform:rotate(-12deg)">{mark('bayad','#F6F2EA',520)}</div>
  </div>
  <div style="position:absolute;left:60px;top:60px">{ar('bayad','بياض',72,'#F6F2EA','800')}</div>
  <div style="position:absolute;left:60px;bottom:56px">{lat('bayad','BAYAD DENTAL',16,'rgba(246,242,234,.75)',.34,600)}</div>
</div>"""
    right=f"""
<div style="flex:1;padding:44px 44px 40px">
  <div style="display:flex;align-items:flex-start;justify-content:space-between">
    <div>
      {ar('bayad','بطاقة موعد',30,ink,'800')}
      {lat('bayad','APPOINTMENT CARD',11,'rgba(15,59,63,.55)',.32,600,'margin-top:8px')}
    </div>
    {mark('bayad',c1,54)}
  </div>
  <div style="height:1px;background:rgba(15,59,63,.14);margin:26px 0 24px"></div>
  <div style="display:flex;gap:44px">
    <div>
      <div style="font-family:'Almarai';font-size:15px;color:rgba(15,59,63,.55);font-weight:400">التاريخ</div>
      <div style="font-family:'Almarai';font-weight:800;font-size:34px;color:{ink};margin-top:6px">الأحد ٤ يناير</div>
    </div>
    <div>
      <div style="font-family:'Almarai';font-size:15px;color:rgba(15,59,63,.55);font-weight:400">الساعة</div>
      <div style="font-family:'Almarai';font-weight:800;font-size:34px;color:{ink};margin-top:6px">٦:٣٠ م</div>
    </div>
  </div>
  <div style="display:flex;gap:44px;margin-top:26px">
    <div>
      <div style="font-family:'Almarai';font-size:15px;color:rgba(15,59,63,.55);font-weight:400">الطبيب</div>
      <div style="font-family:'Almarai';font-weight:700;font-size:24px;color:{ink};margin-top:4px">د. نور حسن</div>
    </div>
    <div>
      <div style="font-family:'Almarai';font-size:15px;color:rgba(15,59,63,.55);font-weight:400">الخدمة</div>
      <div style="font-family:'Almarai';font-weight:700;font-size:24px;color:{ink};margin-top:4px">تنظيف وتلميع</div>
    </div>
  </div>
</div>
<div style="width:230px;background:{c2};padding:40px 30px;display:flex;flex-direction:column;justify-content:space-between">
  <div>{ar('bayad','التجمع الخامس',22,ink,'700')}
  <div style="font-family:'Almarai';font-size:15px;color:rgba(15,59,63,.6);margin-top:6px">شارع التسعين · مبنى ٤</div></div>
  <div>
    <div style="font-family:'Almarai';font-weight:700;font-size:19px;color:{ink}">٠١٠ ٢٢٣ ٤٤ ٥٥</div>
    <div style="font-family:'Almarai';font-size:14px;color:rgba(15,59,63,.6);margin-top:4px">bayad.clinic</div>
  </div>
</div>"""
    body=f"""
<div class="board"><div class="bgc"></div>
  {front}
  <div class="card c1" style="display:flex">{right}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("02-bayad-card", head(css)+body)

def bayad_phone():
    d=P["bayad"]; ink,c1,c2,bg,c3=d["ink"],d["c1"],d["c2"],d["bg"],d["c3"]
    check=('<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>'%'#F6F2EA')
    inner=f"""
<div style="position:absolute;left:50%;top:44px;transform:translateX(-50%);width:110px;height:26px;background:#000;border-radius:14px;z-index:5"></div>
{statusbar(bg, ink)}
<div style="display:flex;align-items:center;justify-content:space-between;padding:18px 26px 10px">
  <div style="font-family:'Almarai';font-weight:800;font-size:24px;color:{ink}">بياض</div>
  <div style="width:38px;height:38px;border-radius:12px;background:{c2};display:flex;align-items:center;justify-content:center">
    <div style="font-family:Inter;font-size:16px;color:{ink}">↩</div></div>
</div>
<div style="padding:26px 26px 0;display:flex;flex-direction:column;align-items:center;text-align:center">
  <div style="width:92px;height:92px;border-radius:50%;background:{c1};display:flex;align-items:center;justify-content:center">{check}</div>
  <div style="font-family:'Almarai';font-weight:800;font-size:27px;color:{ink};margin-top:22px">تم تأكيد موعدك</div>
  <div style="font-family:'Almarai';font-weight:400;font-size:16px;color:rgba(15,59,63,.6);margin-top:8px;line-height:1.6">
    هنجهّز لك كل حاجة<br>ونبعتلك تذكير قبل الموعد بيوم
  </div>
</div>
<div style="margin:26px 24px 0;background:#fff;border:1px solid rgba(15,59,63,.10);border-radius:20px;padding:22px">
  <div style="display:flex;justify-content:space-between;align-items:center">
    <div style="font-family:'Almarai';font-weight:700;font-size:19px;color:{ink}">الأحد ٤ يناير</div>
    <div style="font-family:'Almarai';font-weight:800;font-size:19px;color:{c1}">٦:٣٠ م</div>
  </div>
  <div style="height:1px;background:rgba(15,59,63,.10);margin:16px 0"></div>
  <div style="display:flex;justify-content:space-between">
    <div style="font-family:'Almarai';font-size:16px;color:rgba(15,59,63,.65)">د. نور حسن</div>
    <div style="font-family:'Almarai';font-size:16px;color:rgba(15,59,63,.65)">تنظيف وتلميع</div>
  </div>
</div>
<div style="margin:18px 24px 0;display:flex;gap:12px">
  <div style="flex:1;height:56px;border-radius:16px;background:{ink};display:flex;align-items:center;justify-content:center">
    <div style="font-family:'Almarai';font-weight:700;font-size:17px;color:#F6F2EA">إضافة للتقويم</div></div>
  <div style="width:56px;height:56px;border-radius:16px;background:{c2};display:flex;align-items:center;justify-content:center">
    <div style="font-family:'Almarai';font-size:19px;color:{ink}">✆</div></div>
</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:86px;border-top:1px solid rgba(15,59,63,.08);display:flex;align-items:center;justify-content:space-around;padding:0 40px">
  <div style="width:26px;height:26px;border-radius:8px;border:2px solid {c1}"></div>
  <div style="width:26px;height:26px;border-radius:50%;border:2px solid rgba(15,59,63,.2)"></div>
  <div style="width:26px;height:26px;border-radius:8px;border:2px solid rgba(15,59,63,.2)"></div>
</div>"""
    css="""
    .phonewrap{position:absolute;left:50%%;top:170px;transform:translateX(-50%%) rotate(1.5deg)}
    .blob{position:absolute;border-radius:50%%;background:%(c2)s}
    """ % {"c2":c2}
    body=f"""
<div class="board" style="background:{c2}">
  <div style="position:absolute;left:-160px;top:-160px;width:700px;height:700px;border-radius:50%;background:rgba(255,255,255,.45)"></div>
  <div style="position:absolute;right:-120px;bottom:-180px;width:620px;height:620px;border-radius:50%;background:rgba(44,122,115,.10)"></div>
  <div class="phonewrap">{phone(inner, bg, 400, 830)}</div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("02-bayad-phone", head(css)+body)

if __name__=="__main__":
    for f in [mazag_sign, mazag_cup, mazag_post, bayad_door, bayad_card, bayad_phone]:
        print(f())
