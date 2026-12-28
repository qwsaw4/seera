import sys,os; sys.path.insert(0,'/workspace/seera-brand'); os.chdir('/workspace/seera-brand')
from render import render
from gen_common import write
from gen_logos import mark
sizes=[200,96,60,32]
html=f"""<body style="margin:0;background:#F1EAE1"><div style="display:flex;gap:36px;align-items:center;padding:30px 40px">
{''.join(f'<div style="text-align:center"><div style="background:#3A2233;padding:8px;display:inline-block">{mark("kheet","#F1EAE1",s)}</div><div style="font:11px Inter;color:#666;margin-top:6px">{s}</div></div>' for s in sizes)}
</div></body>"""
p=write("proof2",html)
print(render(p,"/downloads/seera-brand/kheet-mark-proof.png",w=1000,h=260,final=(1000,260)))
