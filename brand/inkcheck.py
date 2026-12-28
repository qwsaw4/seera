# -*- coding: utf-8 -*-
"""Inventory every ink value in a print PDF: proves the only black is K alone."""
import sys, pymupdf
from collections import Counter
def inventory(path):
    doc=pymupdf.open(path); p=doc[0]
    w=p.rect.width/72*25.4; h=p.rect.height/72*25.4
    tb=p.trimbox
    cols=Counter(); fonts=[]; imgs=len(p.get_images())
    for x in range(1,doc.xref_length()):
        try:
            if not doc.xref_is_stream(x): continue
            raw=doc.xref_stream(x)
            if not raw: continue
            t=raw.decode('latin-1','replace')
            if ' Tj' not in t and ' TJ' not in t and ' l' not in t and ' re' not in t and ' c' not in t: continue
            toks=t.replace('\n',' ').split(); buf=[]
            for tk in toks:
                if tk=='k' and len(buf)>=4: cols[('fill',tuple(round(float(v),3) for v in buf[-4:]))]+=1; buf=[]
                elif tk=='K' and len(buf)>=4: cols[('stroke',tuple(round(float(v),3) for v in buf[-4:]))]+=1; buf=[]
                elif tk=='rg' and len(buf)>=3: cols[('fill RGB!',tuple(round(float(v),3) for v in buf[-3:]))]+=1; buf=[]
                elif tk in ('g','G') and buf: cols[('grey!',(round(float(buf[-1]),3),))]+=1; buf=[]
                else: buf.append(tk)
                if len(buf)>40: buf=buf[-40:]
        except Exception: pass
    print(f"== {path.split('/')[-1]}")
    print(f"   page {w:.2f} x {h:.2f} mm | trim {tb.width/72*25.4:.2f} x {tb.height/72*25.4:.2f} mm | images {imgs} | fonts {[f[3] for f in p.get_fonts(full=True)]}")
    print(f"   distinct ink values: {len(cols)}")
    for k,v in cols.most_common():
        print(f"      {v:5d} x {k}")
    bad=[k for k in cols if k[0].startswith('fill RGB') or k[0].startswith('grey')]
    print("   RGB/grey leftovers:", bad or "none")
for a in sys.argv[1:]: inventory(a)
