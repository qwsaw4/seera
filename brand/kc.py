import sys, json
import sq3
from PIL import Image
SQ="/downloads/seera-brand"
def bands(png, bg=(241,234,225)):
    im=Image.open(png).convert("RGB"); w,h=im.size; px=im.load()
    rows=[]
    for y in range(h):
        xs=[x for x in range(0,w,2) if abs(px[x,y][0]-bg[0])+abs(px[x,y][1]-bg[1])+abs(px[x,y][2]-bg[2])>60]
        rows.append((min(xs),max(xs)) if xs else None)
    out=[];cur=None
    for y,r in enumerate(rows):
        if r and cur is None: cur=[y,y,r[0],r[1]]
        elif r: cur[1]=y; cur[2]=min(cur[2],r[0]); cur[3]=max(cur[3],r[1])
        elif cur: out.append(tuple(cur)); cur=None
    if cur: out.append(tuple(cur))
    return [(a,b,b-a+1,d-c+1) for a,b,c,d in out]
for tag,dx,mult in [("noshift",0,1.09),("shift",18,1.09)]:
    sq3.KDX=dx; sq3.KMULT=mult
    p=sq3.card("kheet",340)
    png=f"/tmp/kc-{tag}.png"
    sq3.render(p,png,w=1200,h=1200,final=(1200,1200))
    b=bands(png)
    print(tag,"bands(y0,y1,w,h):",b)
    big=[x for x in b if x[3]>200]
    if len(big)>=2:
        mark=big[0]; word=big[-1]
        print("  mark ink w",mark[2]," word ink w",word[2]," ratio",round(mark[2]/word[2],3))
        print("  mark centre",round((mark[2]/2)+0,1),"vs word centre offset")
