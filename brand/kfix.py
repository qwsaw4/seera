# -*- coding: utf-8 -*-
"""Force near-neutral builds onto K alone: any fill or stroke with K >= 0.6 and a C,M,Y spread
of 0.06 or less becomes 0 0 0 1, and any DeviceGray fill or stroke moves to the K plate as well. Ghostscript's conversion leaves the ink as a rich black - the
body text at 0.678/0.659/0.686/0.784 (spread 0.027) and the headline at 0.722/0.675/0.671/0.882
(spread 0.051) - so the tolerance sits above both measured spreads and not below either. A
pairwise test at 0.02, which is what this file used to do, converts neither.
Text and marks must sit on the K plate only: four-colour small type fringes on any press whose
plates are not in perfect register."""
import sys, pymupdf
SPREAD=0.06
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
                if tk in ('g','G') and len(buf)>=1:
                    # a DeviceGray fill or stroke in a CMYK print file: white 1 g is the envelope
                    # window panel. Move it onto the K plate so the file is CMYK only.
                    try:
                        gv=float(buf[-1]); buf=buf[:-1]+['0','0','0','%g'%(1-gv)]
                        buf.append('k' if tk=='g' else 'K'); hit+=1
                    except ValueError:
                        buf.append(tk)
                    continue
                if tk in ('k','K') and len(buf)>=4:
                    try:
                        c,m,y,k=[float(v) for v in buf[-4:]]
                        if k>=0.6 and max(c,m,y)-min(c,m,y)<=SPREAD:
                            rep=[0,0,0,1]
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
