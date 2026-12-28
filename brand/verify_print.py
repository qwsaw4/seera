# -*- coding: utf-8 -*-
"""Proof a print PDF is vector text, fonts embedded, CMYK, and that the text sits on K alone."""
import sys, re, pymupdf
def check(path):
    doc=pymupdf.open(path); p=doc[0]
    w=p.rect.width/72*25.4; h=p.rect.height/72*25.4
    tb=p.trimbox
    print(f"== {path}")
    print(f"   page {w:.2f} x {h:.2f} mm | trim {tb.width/72*25.4:.2f} x {tb.height/72*25.4:.2f} mm")
    txt=p.get_text().strip()
    print(f"   text chars: {len(txt)} (vector text present: {len(txt)>0}) | images: {len(p.get_images())}")
    fonts=p.get_fonts(full=True)
    print(f"   fonts: {[(f[3],f[4], 'embedded' if f[1] not in ('n/a','') else 'NOT EMBEDDED') for f in fonts]}")
    # ---- content stream: what colour does each text-show use
    raw=p.read_contents().decode('latin-1', 'replace')
    toks=raw.replace('\n',' ').replace('\r',' ').split()
    buf=[]; fill=None; stroke=None; shows=[]
    for t in toks:
        if t=='k' and len(buf)>=4: fill=('cmyk',tuple(round(float(x),3) for x in buf[-4:])); buf=[]
        elif t=='K' and len(buf)>=4: stroke=('cmyk',tuple(round(float(x),3) for x in buf[-4:])); buf=[]
        elif t=='rg' and len(buf)>=3: fill=('rgb',tuple(round(float(x),3) for x in buf[-3:])); buf=[]
        elif t=='RG' and len(buf)>=3: stroke=('rgb',tuple(round(float(x),3) for x in buf[-3:])); buf=[]
        elif t=='g' and len(buf)>=1: fill=('grey',(round(float(buf[-1]),3),)); buf=[]
        elif t=='G' and len(buf)>=1: stroke=('grey',(round(float(buf[-1]),3),)); buf=[]
        elif t in ('Tj','TJ',"'",'"'): shows.append(fill); buf=[]
        else: buf.append(t)
        if len(buf)>40: buf=buf[-40:]
    from collections import Counter
    c=Counter(str(x) for x in shows)
    k_only=sum(v for kk,v in c.items() if kk=="('cmyk', (0.0, 0.0, 0.0, 1.0))")
    print(f"   text-show ops: {len(shows)} | on pure K: {k_only}")
    for kk,v in c.most_common(8): print(f"      {v:4d} x {kk}")
    return doc
for a in sys.argv[1:]: check(a)
