import sys, subprocess
import numpy as np
from PIL import Image

def measure(svg, scale=4):
    out="/tmp/m.png"
    subprocess.run(["convert","-background","white","-density","72","-resize","%d00%%"%(scale*100),svg,out],capture_output=True)
    im=Image.open(out).convert("L")
    a=np.array(im)
    ink=a<128
    rows=np.where(ink.any(axis=1))[0]
    top,bot=rows.min(),rows.max()
    # find horizontal gap bands
    prof=ink.any(axis=1)
    gaps=[]
    run=None
    for y in range(top,bot+1):
        if not prof[y]:
            if run is None: run=y
        else:
            if run is not None: gaps.append((run,y-1)); run=None
    gaps=[g for g in gaps if g[1]-g[0]>=2]
    cut=gaps[0][1]+1 if gaps else top+1
    arch=ink[top:cut,:]; word=ink[cut:bot+1,:]
    def bbox_centre(m):
        xs=np.where(m.any(axis=0))[0]; return (xs.min()+xs.max())/2, xs.min(), xs.max()
    ac,ax0,ax1=bbox_centre(arch)
    wc,wx0,wx1=bbox_centre(word)
    xs=np.where(word.any(axis=0))[0]
    w=np.array([word[:,x].sum() for x in xs],dtype=float)
    centroid=float((xs*w).sum()/w.sum())
    k=1.0/scale
    print("scale px->unit %.4f"%(1.0/ (im.width/ float(438))))
    print("arch   centre %.1f  [%.1f..%.1f]  w=%.1f"%(ac,ax0,ax1,ax1-ax0))
    print("word   bbox centre %.1f  centroid %.1f  [%.1f..%.1f]"%(wc,centroid,wx0,wx1))
    print("arch - centroid = %.1f units"%(ac-centroid))
measure(sys.argv[1])
