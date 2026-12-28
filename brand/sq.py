# -*- coding: utf-8 -*-
from gen_common import P, head, write
from gen_logos import mark
from appkit import tpl, ar, lat
from render import render
import os

SQ = "/downloads/seera-brand"
OUT = "/workspace/seera-brand/html"

def board(css, body, w=1200, h=1200):
    base = (".board{width:%dpx;height:%dpx}" % (w, h))
    return head(base + css) + body

# ---- MAZAG : square logo card, plain background
def sq_mazag_logo():
    d = P["mazag"]; ink, c1, bg = d["ink"], d["c1"], d["bg"]
    css = """
    .wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}
    .rule{width:120px;height:1px;background:rgba(28,26,23,.20)}
    """
    body = f"""
<div class="board" style="background:{bg}">
  <div class="wrap">
    {ar('mazag','مزاج',330,ink,'900','line-height:1')}
    <div style="height:44px"></div>
    {lat('mazag','MAZAG',42,c1,.44,600)}
    <div style="height:40px"></div>
    <div class="rule"></div>
    <div style="height:34px"></div>
    {ar('mazag','عصير وقهوة',40,'rgba(28,26,23,.62)',400)}
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("01-mazag-logo-sq", board(css, body))

# ---- MAZAG : square cup shot
def sq_mazag_cup():
    d = P["mazag"]; c1 = d["c1"]
    cup = """
<svg width="560" height="858" viewBox="0 0 470 720">
  <defs>
    <clipPath id="bd2"><path d="M26 84 H444 L404 622 a42 42 0 0 1 -42 38 H108 a42 42 0 0 1 -42 -38 Z"/></clipPath>
    <linearGradient id="sh2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".12"/>
      <stop offset=".18" stop-color="#000" stop-opacity="0"/>
      <stop offset=".58" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".20"/>
    </linearGradient>
  </defs>
  <path d="M26 84 H444 L404 622 a42 42 0 0 1 -42 38 H108 a42 42 0 0 1 -42 -38 Z" fill="#FBF5EA"/>
  <g clip-path="url(#bd2)">
    <rect x="0" y="268" width="470" height="196" fill="#C0562F"/>
    <rect x="0" y="0" width="470" height="720" fill="url(#sh2)"/>
  </g>
  <rect x="8" y="58" width="454" height="30" rx="9" fill="#EFE5D3"/>
  <path d="M34 60 L44 20 a16 16 0 0 1 16 -14 H410 a16 16 0 0 1 16 14 L436 60 Z" fill="#F7EFE1"/>
  <rect x="34" y="42" width="402" height="6" fill="#E2D5BF"/>
</svg>"""
    css = """
    .glow{position:absolute;left:50%;top:50%;width:1100px;height:1100px;margin:-550px 0 0 -550px;border-radius:50%;
      background:radial-gradient(50% 50% at 50% 50%, rgba(255,255,255,.16), rgba(255,255,255,0) 70%)}
    .cupwrap{position:absolute;left:50%;top:150px;width:560px;height:858px;margin-left:-280px}
    .sh{position:absolute;left:50%;top:1010px;width:470px;height:56px;margin-left:-235px;border-radius:50%;
      background:radial-gradient(50% 50% at 50% 50%, rgba(40,15,5,.42), rgba(40,15,5,0) 72%)}
    """
    body = f"""
<div class="board" style="background:{c1}">
  <div class="glow"></div>
  <div class="sh"></div>
  <div class="cupwrap">
    {cup}
    <div style="position:absolute;left:0;right:0;top:180px;display:flex;justify-content:center">
      {ar('mazag','مزاج',108,'#C0562F','900','line-height:1')}</div>
    <div style="position:absolute;left:0;right:0;top:370px;display:flex;flex-direction:column;align-items:center;gap:12px">
      {lat('mazag','MAZAG',19,'#F5ECDE',.40,600)}
      {ar('mazag','عصير طازة · قهوة مختصة',20,'rgba(245,236,222,.9)',400)}
    </div>
    <div style="position:absolute;left:0;right:0;top:620px;text-align:center">
      {ar('mazag','المعادي · القاهرة',19,'rgba(28,26,23,.45)',400)}
    </div>
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    return write("01-mazag-cup-sq", board(css, body))

if __name__ == "__main__":
    a = sq_mazag_logo(); b = sq_mazag_cup()
    print(render(a, SQ + "/01-mazag-logo-sq.png", w=1200, h=1200, final=(1200,1200)))
    print(render(b, SQ + "/01-mazag-cup-sq.png", w=1200, h=1200, final=(1200,1200)))
