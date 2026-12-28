# -*- coding: utf-8 -*-
import os,sys
sys.path.insert(0,'/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from render import render
from gen_common import head, write, P
from gen_logos import mark, lockup

rows = "".join(
  f'<div style="display:flex;align-items:flex-end;gap:40px;margin-bottom:28px">'
  f'<div style="font:12px Inter;color:#888;width:46px">{s}</div>'
  f'<div>{mark("kheet","#3A2233",s)}</div>'
  f'<div style="background:#3A2233;padding:10px">{mark("kheet","#F1EAE1",s)}</div>'
  f'</div>' for s in [420,300,160,96,60,32])

html = f"""<div style="width:1200px;background:#F1EAE1;padding:48px 60px">
  {rows}
  <div style="display:flex;gap:70px;align-items:center;margin-top:30px">
    <div style="background:#F1EAE1">{lockup("kheet","#3A2233","#3A2233","rgba(58,34,51,.74)",ar_size=200,lat_size=30,desc_size=24)}</div>
    <div style="background:#3A2233;padding:30px">{lockup("kheet","#F1EAE1","#F1EAE1","rgba(241,234,225,.8)",ar_size=200,lat_size=30,desc_size=24)}</div>
  </div></div>"""
hp=write("proof_kheet", html)
print(render(hp, "/downloads/seera-brand/kheet-mark-proof.png", w=1200, h=1180, final=(1200,1180)))
