# -*- coding: utf-8 -*-
from gen_common import P, head, write
from gen_logos import mark
from appkit import tpl, ar, lat

def zero_shop3():
    d=P["zero"]; ink,c1,c2=d["ink"],d["c1"],d["c2"]
    pole=('<div style="position:absolute;left:24px;top:520px;width:40px;height:250px;border-radius:20px;overflow:hidden;'
          'box-shadow:0 12px 26px rgba(0,0,0,.28),inset 0 0 0 3px #C9C2B4">'
          f'<div style="position:absolute;inset:0;background:repeating-linear-gradient(38deg,{c1} 0 22px,#F6F2EA 22px 44px)"></div>'
          '<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.34),rgba(255,255,255,.20) 42%,rgba(0,0,0,.26))"></div>'
          '</div>'
          '<div style="position:absolute;left:18px;top:504px;width:52px;height:20px;background:#C9C2B4;border-radius:7px"></div>'
          '<div style="position:absolute;left:18px;top:766px;width:52px;height:20px;background:#C9C2B4;border-radius:7px"></div>')
    css = tpl("""
    .wall{position:absolute;inset:0;background:linear-gradient(180deg,#DED7CB,#CBC2B4)}
    .band{position:absolute;left:90px;right:90px;top:170px;height:230px;background:#121110;
      box-shadow:0 24px 52px rgba(0,0,0,.34)}
    .red{position:absolute;left:90px;right:90px;height:7px;background:{{c1}}}
    .glass{position:absolute;left:90px;top:430px;width:880px;height:520px;overflow:hidden;
      background:linear-gradient(180deg,#201E1C,#131211);box-shadow:inset 0 0 0 7px #121110,0 20px 44px rgba(0,0,0,.22)}
    .warm{position:absolute;left:50%;bottom:-220px;width:900px;height:520px;margin-left:-450px;border-radius:50%;
      background:radial-gradient(50% 50% at 50% 50%,rgba(214,166,96,.30),rgba(214,166,96,0) 70%)}
    .refl{position:absolute;inset:0;background:linear-gradient(104deg,rgba(255,255,255,.13) 0 7%,rgba(255,255,255,0) 7% 22%,rgba(255,255,255,.07) 22% 27%,rgba(255,255,255,0) 27% 100%)}
    .mull{position:absolute;top:0;bottom:0;width:7px;background:#0B0A09}
    .door{position:absolute;left:1010px;top:430px;width:500px;height:520px;overflow:hidden;
      background:linear-gradient(180deg,#201E1C,#131211);box-shadow:inset 0 0 0 7px #121110,0 20px 44px rgba(0,0,0,.22)}
    .pull{position:absolute;left:60px;top:250px;width:200px;height:14px;background:#D8D1C4;border-radius:7px;opacity:.9}
    .walk{position:absolute;left:0;right:0;top:950px;height:250px;background:linear-gradient(180deg,#C3B7A6,#AFA292)}
    .tile{position:absolute;left:0;right:0;height:1px;background:rgba(60,50,40,.18)}
    """, c1=c1)
    body=f"""
<div class="board">
  <div class="wall"></div>
  <div class="band">
    <div class="red" style="bottom:0"></div>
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

  {pole}

  <div class="glass">
    <div class="warm"></div>
    <div style="position:absolute;left:0;right:0;top:170px;display:flex;flex-direction:column;align-items:center;gap:16px">
      {ar('zero','زيرو',96,'rgba(239,235,227,.92)','900','line-height:1')}
      <div style="display:flex;align-items:center;gap:14px">
        <div style="width:44px;height:1px;background:rgba(239,235,227,.30)"></div>
        {lat('zero','BARBERSHOP',13,'rgba(239,235,227,.55)',.40,400)}
        <div style="width:44px;height:1px;background:rgba(239,235,227,.30)"></div>
      </div>
    </div>
    <div class="mull" style="left:33%"></div><div class="mull" style="left:66%"></div>
    <div class="refl"></div>
    <div style="position:absolute;right:26px;bottom:26px;background:{c1};padding:7px 16px;border-radius:20px">
      {ar('zero','مفتوح',13,'#F6F2EA','700','line-height:1')}</div>
  </div>

  <div class="door">
    <div style="position:absolute;left:0;right:0;top:120px;display:flex;flex-direction:column;align-items:center;gap:12px">
      {ar('zero','زيرو',54,'rgba(239,235,227,.85)','900','line-height:1')}
      {lat('zero','BARBERSHOP',11,'rgba(239,235,227,.45)',.34,400)}
    </div>
    <div class="pull"></div>
  </div>

  <div class="walk"></div>
  <div class="tile" style="top:1022px"></div><div class="tile" style="top:1094px"></div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("04-zero-shop", head(css)+body)

if __name__=="__main__":
    print(zero_shop3())
