# -*- coding: utf-8 -*-
"""Group B: four 1200x1200 identity cards, varied layouts, plus symbol-only squares."""
from PIL import Image
from gen_common import P, head, write
from appkit import tpl, ar, lat
from gen_logos import mark
from render import render
import os

SQ = "/downloads/seera-brand"

# ---------- layout builders: each returns (html_body, measure_html) ----------
def mazag(size):
    d = P["mazag"]; ink, c1, bg = d["ink"], d["c1"], d["bg"]
    lock = f"""{mark('mazag',c1,size*0.46)}
  <div style="margin-top:-{size*0.02:.0f}px">{ar('mazag','مزاج',size,ink,'900','line-height:1')}</div>"""
    return lock, bg, ink, c1

BAYAD_DX = [0.0]
def bayad(size):
    d = P["bayad"]; ink, c1 = d["ink"], d["c1"]
    lock = f"""<div style="display:flex;flex-direction:column;align-items:center">
    <div style="flex:0 0 auto;width:{size*0.985:.0f}px;height:{size*0.985*52/120:.0f}px;transform:translateX({BAYAD_DX[0]:.0f}px)">{mark('bayad','#F6F2EA',size*0.985)}</div>
    <div style="height:{size*0.007:.0f}px"></div>
    {ar('bayad','بياض',size,'#F6F2EA','800','line-height:1')}</div>"""
    return lock, ink, "#F6F2EA", c1

KMULT = 1.09   # mark box size as a multiple of the Arabic size
KDX = 0        # optical shift right, px at a 1200 card (1.5% = 18px; measured worse at 0.6, so 0)
KMGB = -87     # pulls the wordmark up: the stitch svg box reserves empty space above and below its ink

def kheet(size):
    d = P["kheet"]; ink, c1 = d["ink"], d["c1"]
    lock = f"""<div style="position:relative;left:{KDX}px;margin-bottom:{KMGB}px">{mark('kheet',ink,size*KMULT)}</div>
  <div style="height:{size*0.04:.0f}px"></div>
  {ar('kheet','خيط',size,ink,'700','line-height:1')}"""
    return lock, "#F1EAE1", ink, c1

def zero(size):
    d = P["zero"]; ink, c1 = d["ink"], d["c1"]
    lock = f"""<div style="display:flex;align-items:center;gap:{size*0.06:.0f}px">
    {marks_zero(size*0.50)}
    {ar('zero','زيرو',size,'#EFEBE3','900','line-height:1')}</div>"""
    return lock, ink, "#EFEBE3", c1

def marks_zero(size):
    return mark('zero', "#EFEBE3", size)

BUILD = {"mazag": mazag, "bayad": bayad, "kheet": kheet, "zero": zero}

def measure(png, bg):
    im = Image.open(png).convert("L")
    w, h = im.size
    px = im.load()
    b = Image.new("L", (1, 1), bg).getpixel((0, 0))
    xs = [x for x in range(w) if any(abs(px[x, y] - b) > 22 for y in range(0, h, 3))]
    return (max(xs) - min(xs)) if xs else 0, w

def trial(k, size):
    lock, bg, fg, acc = BUILD[k](size)
    css = ".board{width:1200px;height:1200px}.wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}"
    p = write(f"gb-trial-{k}", head(css) + f'<div class="board" style="background:{bg}"><div class="wrap">{lock}</div></div></body></html>')
    png = f"/tmp/gb-trial-{k}.png"
    render(p, png, w=1200, h=1200, final=(1200, 1200))
    w, total = measure(png, bg)
    return size * (900.0 / w) if w else size

if __name__ == "__main__":
    sizes = {}
    for k in ["mazag", "bayad", "kheet", "zero"]:
        s1 = {"mazag": 380, "bayad": 300, "kheet": 420, "zero": 360}[k]
        s2 = trial(k, s1)
        s3 = trial(k, s2)
        sizes[k] = round(s3)
        print(k, "->", round(s3))
    import json
    json.dump(sizes, open("/tmp/gb-sizes.json", "w"))

# ================= final cards =================
def card(k, size):
    d = P[k]
    lock, bg, fg, acc = BUILD[k](size)
    if k == "mazag":
        ink, c1, bgg = d["ink"], d["c1"], d["bg"]
        css = tpl("""
        .board{width:1200px;height:1200px}
        .wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
        """)
        body = f"""<div class="board" style="background:{bgg}"><div class="wrap">
          {lock}
          <div style="height:104px"></div>
          {lat('mazag','MAZAG',54,c1,.44,600)}
          <div style="height:34px"></div>
          {ar('mazag',d['desc'],76,'rgba(28,26,23,.72)',400)}
        </div><div class="grain"></div></div>"""
    elif k == "bayad":
        ink, c1 = d["ink"], d["c1"]
        css = tpl("""
        .board{width:1200px;height:1200px}
        .wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
        .wrap>*{flex:0 0 auto}
        """)
        body = f"""<div class="board" style="background:{ink}"><div class="wrap">
          {lock}
          <div style="height:44px"></div>
          {lat('bayad','BAYAD',52,'#CFE3DC',.44,600)}
          <div style="width:150px;height:2px;background:rgba(207,227,220,.78);margin:30px 0"></div>
          {ar('bayad',d['desc'],74,'rgba(207,227,220,.92)',400)}
        </div><div class="grain"></div></div>"""
    elif k == "kheet":
        ink, c1 = d["ink"], d["c1"]
        css = tpl("""
        .board{width:1200px;height:1200px}
        .wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
        .wrap>*{flex:0 0 auto}
        .band{position:absolute;top:0;left:0;right:0;height:16px;background:{{ink}}}
        """, ink=ink)
        body = f"""<div class="board" style="background:#F1EAE1"><div class="band"></div><div class="wrap">
          {lock}
          <div style="height:44px"></div>
          {lat('kheet','KHEET',52,ink,.44,600)}
          <div style="width:150px;height:2px;background:rgba(58,34,51,.55);margin:30px 0"></div>
          {ar('kheet',d['desc'],64,'rgba(58,34,51,.74)',700)}
        </div><div class="grain"></div></div>"""
    else:
        ink, c1 = d["ink"], d["c1"]
        css = tpl("""
        .board{width:1200px;height:1200px}
        .wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
        """)
        body = f"""<div class="board" style="background:#121110"><div class="wrap">
          {lock}
          <div style="height:40px"></div>
          {lat('zero','ZERO',56,c1,.44,400)}
          <div style="height:34px"></div>
          {ar('zero',d['desc'],74,'rgba(239,235,227,.88)',400)}
        </div><div class="grain"></div></div>"""
    return write(f"gb-{k}", head(css) + body)

def symbol(k):
    d = P[k]
    bg = {"mazag": d["bg"], "bayad": d["ink"], "kheet": "#F1EAE1", "zero": "#121110"}[k]
    fg = {"mazag": d["c1"], "bayad": "#F6F2EA", "kheet": d["ink"], "zero": "#EFEBE3"}[k]
    css = ".board{width:1200px;height:1200px}.wrap{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}"
    body = f"""<div class="board" style="background:{bg}"><div class="wrap">{mark(k,fg,700)}</div><div class="grain"></div></div>"""
    return write(f"gb-{k}-symbol", head(css) + body)

def main2():
    import json
    sizes = json.load(open("/tmp/gb-sizes.json"))
    for k in ["mazag", "bayad", "kheet", "zero"]:
        print(render(card(k, sizes[k]), f"{SQ}/gb-{k}.png", w=1200, h=1200, final=(1200, 1200)))
    for k in ["mazag", "bayad", "kheet", "zero"]:
        p = symbol(k)
        print(render(p, f"{SQ}/gb-{k}-symbol.png", w=1200, h=1200, final=(1200, 1200)))
        im = Image.open(f"{SQ}/gb-{k}-symbol.png")
        for s in (60, 32):
            im.resize((s, s), Image.LANCZOS).save(f"{SQ}/gb-{k}-symbol-{s}.png")
