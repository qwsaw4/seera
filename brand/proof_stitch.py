import sys,os; sys.path.insert(0,'/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from render import render
from gen_common import write
import marks
rows=""
for v in ["A","B","C"]:
    cells=""
    for s in [32,60,160,300]:
        cells+=f'<div style="text-align:center"><div style="background:#3A2233;padding:10px;display:inline-block">{marks.stitch("#F1EAE1",s,v)}</div><div style="font:10px Inter;color:#777;margin-top:4px">{s}</div></div>'
    rows+=f'<div style="display:flex;gap:30px;align-items:flex-end;margin-bottom:24px"><div style="font:12px Inter;color:#555;width:20px">{v}</div>{cells}</div>'
html=f'<body style="margin:0;background:#F1EAE1"><div style="padding:26px 34px">{rows}</div></body>'
p=write("proof-stitch",html)
print(render(p,"/downloads/seera-brand/stitch-proof.png",w=1000,h=1160,final=(1000,1160)))
