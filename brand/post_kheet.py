# -*- coding: utf-8 -*-
"""خيط social post: technical flat of a dress on a hanger, 1080x1350."""
import os, sys
sys.path.insert(0,'/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from gen_common import P, head, write
from gen_logos import mark
from appkit import ar, lat, tpl
from flat_dress import flat

d = P["kheet"]; ink, c1, c2 = d["ink"], d["c1"], d["c2"]
CREAM = "#F1EAE1"

def post():
    css = tpl("""
    .board{width:1080px;height:1350px;background:""" + CREAM + """}
    .foot{position:absolute;left:0;right:0;bottom:0;height:168px;background:{{ink}}}
    """, ink=ink)
    body = f"""
<div class="board">
  <div style="position:absolute;left:76px;top:72px;display:flex;align-items:center;gap:22px">
    {mark('kheet',ink,58)}
    <div style="display:flex;flex-direction:column;align-items:flex-start">
      {ar('kheet','خيط',54,ink,'700','line-height:1')}
      {lat('kheet','KHEET',11,ink,.42,600,'margin-top:8px')}
    </div>
  </div>
  <div style="position:absolute;left:74px;top:196px">{flat(932, 736, 4.6)}</div>
  <div style="position:absolute;left:76px;top:1002px;width:560px">
    {ar('kheet','فستان بقصة A، أكمام مفتوحة، طول متوسط',26,'rgba(58,34,51,.72)',700,'line-height:1.5')}
    <div style="height:14px"></div>
    {ar('kheet','قطن مخلوط · بطانة خفيفة · فتحة خلفية ٣٫٥ سم بأربعة أزرار',20,'rgba(58,34,51,.5)',400,'line-height:1.5')}
  </div>
  <div style="position:absolute;right:76px;bottom:232px;width:260px;text-align:right">
    <div style="height:1px;background:rgba(58,34,51,.22);margin-bottom:16px"></div>
    {ar('kheet','المجموعة الجديدة',22,'rgba(58,34,51,.6)',700)}
  </div>
  <div class="foot">
    <div style="position:absolute;left:76px;top:56px">
      {ar('kheet','شتاء ٢٠٢٦/٢٠٢٧',44,CREAM,700,'line-height:1')}
    </div>
    <div style="position:absolute;right:76px;top:64px">
      {ar('kheet','أزياء نسائية',22,'rgba(241,234,225,.66)',400)}
    </div>
  </div>
  <div class="grain"></div>
</div>"""
    return write("03-kheet-post2", head(css) + body)

if __name__ == "__main__":
    from render import render
    p = post()
    print(render(p, "/downloads/seera-brand/03-kheet-post2.png", w=1080, h=1350, final=(1080,1350)))
