# -*- coding: utf-8 -*-
from PIL import Image
from gen_common import P, head, write
from appkit import tpl, ar, lat
from gen_logos import mark, lockup
from render import render

SQ="/downloads/seera-brand"

def logo_card(k, fname):
    d=P[k]; ink,bg=d["ink"],d["bg"]
    ar={"mazag":300,"bayad":285,"kheet":300,"zero":300}[k]
    lat={"mazag":44,"bayad":40,"kheet":46,"zero":50}[k]
    css="""
    .wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
    """
    body=f"""
<div class="board" style="background:{bg}">
  <div class="wrap">
    {lockup(k, ink, ink, ink, ar_size=ar, lat_size=lat, desc_size=40, with_mark=True, rule=True)}
  </div>
  <div class="grain"></div><div class="vig"></div>
</div>"""
    base=".board{width:1200px;height:1200px}"
    return write(fname, head(base+css)+body)

def center_square(src, dst, box=1200):
    im=Image.open(f"{SQ}/{src}").convert("RGB")
    w,h=im.size
    s=min(w,h,box) if box<=min(w,h) else min(w,h)
    left=(w-box)//2; top=(h-box)//2
    im=im.crop((left,top,left+box,top+box)).resize((1200,1200),Image.LANCZOS)
    im.save(dst, optimize=True)
    return (dst, __import__("os").path.getsize(dst)//1024)

if __name__=="__main__":
    jobs=[("mazag","01-mazag-logo-sq"),("bayad","02-bayad-logo-sq"),("kheet","03-kheet-logo-sq"),("zero","04-zero-logo-sq")]
    for k,name in jobs:
        p=logo_card(k,name)
        print(render(p, f"{SQ}/{name}.png", w=1200, h=1200, final=(1200,1200)))
    for src,dst in [("02-bayad-phone.png","02-bayad-app-sq.png"),
                    ("03-kheet-post.png","03-kheet-app-sq.png"),
                    ("04-zero-phone.png","04-zero-app-sq.png")]:
        print(center_square(src, f"{SQ}/{dst}"))
