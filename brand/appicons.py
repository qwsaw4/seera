# -*- coding: utf-8 -*-
"""App icons: the brand's mark alone on the brand ground, the way an OS shows it.
Full-bleed 1200x1200 PNG per brand; the OS applies its own corner mask."""
import sys
sys.path.insert(0,'/workspace/seera-brand')
from gen_common import P, head, write
from render import render
import gen_logos

CREAM={"mazag":"#F5ECDE","bayad":"#F6F2EA","kheet":"#F1EAE1","zero":"#EFEBE3"}

def icon_html(k):
    d=P[k]; ink=d["ink"]; cream=CREAM[k]
    m=gen_logos.mark(k, cream, 1200*0.62)
    css=".ic{position:relative;width:1200px;height:1200px;background:%s;display:flex;align-items:center;justify-content:center;overflow:hidden}"%ink
    return write(f"icon-{k}", head(css)+f'<div class="ic">{m}</div></body></html>')

if __name__=="__main__":
    for k in (sys.argv[1:] or ["bayad","kheet","zero"]):
        p=icon_html(k)
        print(k, render(p, f"/tmp/aud/icon-{k}.png", w=1200, h=1200, final=(1200,1200)))
