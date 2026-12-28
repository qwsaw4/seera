# -*- coding: utf-8 -*-
from gen_common import P, head, write
import marks

def tile(mk, bg, sz=130):
    return (f'<div style="width:{sz}px;height:{sz}px;border-radius:{sz*0.22:.0f}px;background:{bg};'
            f'display:flex;align-items:center;justify-content:center">{mk}</div>')

def board(k, mkfn, accent):
    d=P[k]; ink=d["ink"]; bg=d["bg"]
    lock = (f'<div style="display:flex;align-items:center;gap:26px">'
            f'{mkfn(fg=ink, accent=accent, size=110)}'
            f'<div style="font-family:\'{d["arfont"]}\';font-weight:{d["arw"]};font-size:104px;'
            f'color:{ink};line-height:1">{d["ar"]}</div></div>')
    return head("""
.lbl{position:absolute;font-family:Inter;font-size:15px;letter-spacing:.22em;opacity:.45;text-transform:uppercase}
""") + f"""
<div class="board" style="background:{bg};padding:60px 80px;display:flex;align-items:center;gap:60px">
  <div class="lbl" style="top:30px;right:80px">{k}</div>
  {mkfn(fg=ink, accent=accent, size=330)}
  {lock}
  {tile(mkfn(fg="#F5ECDE", accent=accent, size=86), ink)}
  {tile(mkfn(fg=ink, accent=accent, size=86), "#F5ECDE")}
  {tile(mkfn(fg=ink, accent=accent, size=42), "#F5ECDE", 60)}
  {tile(mkfn(fg=ink, accent=accent, size=24), "#F5ECDE", 34)}
</div></body></html>"""

write("test-mazag", board("mazag", marks.mazag, P["mazag"]["c2"]))
write("test-zero",  board("zero",  marks.zero,  P["zero"]["c1"]))
print("ok")
