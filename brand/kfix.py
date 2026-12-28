# -*- coding: utf-8 -*-
"""Force neutral builds onto K alone: any fill/stroke whose C,M,Y agree becomes 0 0 0 K.
Ghostscript's conversion leaves neutral greys as three-plate composites (or rich black);
text and marks must sit on the K plate only."""
import sys, pymupdf
EPS=0.02
def fix(path):
    doc=pymupdf.open(path); changed=0; ops=0
    for x in range(1,doc.xref_length()):
        try:
            if not doc.xref_is_stream(x): continue
            raw=doc.xref_stream(x)
            if not raw: continue
            t=raw.decode('latin-1','replace')
            if ' k' not in t and ' K' not in t: continue
            toks=t.replace('\r',' ').replace('\n',' ').split()
            out=[]; buf=[]; hit=0
            for tk in toks:
                if tk in ('k','K') and len(buf)>=4:
                    try:
                        c,m,y,k=[float(v) for v in buf[-4:]]
                        if abs(c-m)<EPS and abs(m-y)<EPS and max(c,m,y)>EPS:
                            v=max(c,m,y); rep=[0,0,0,v]
                            buf=buf[:-4]+[('%g'%z) for z in rep]; hit+=1
                    except ValueError: pass
                    out.extend(buf); out.append(tk); buf=[]
                else:
                    buf.append(tk)
                    if len(buf)>64: out.extend(buf[:-8]); buf=buf[-8:]
            out.extend(buf)
            if hit:
                doc.update_stream(x,' '.join(out).encode('latin-1')); changed+=hit
        except Exception as e: pass
    import os
    tmp=path+'.tmp'; doc.save(tmp, garbage=3, deflate=True); doc.close(); os.replace(tmp,path)
    return changed
for a in sys.argv[1:]:
    print(a.split('/')[-1], 'neutral builds moved to K:', fix(a))
