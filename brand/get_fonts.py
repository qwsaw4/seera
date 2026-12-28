import re, os, subprocess, sys
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
fams=[
 ("Cairo","wght@400;600;700;900"),
 ("Tajawal","wght@400;500;700;800;900"),
 ("Almarai","wght@300;400;700;800"),
 ("Amiri","ital,wght@0,400;0,700"),
 ("IBM Plex Sans Arabic","wght@300;400;500;600;700"),
 ("Readex Pro","wght@300..700"),
 ("El Messiri","wght@400..700"),
 ("Inter","wght@300..800"),
 ("Playfair Display","wght@400..900"),
 ("Bebas Neue",""),
 ("Oswald","wght@300..700"),
 ("Archivo","wght@400..700"),
 ("Manrope","wght@300..800"),
 ("Cormorant Garamond","wght@300..700"),
]
base="/workspace/seera-brand/fonts"
css_out=[]
for fam,axes in fams:
    q=fam.replace(" ","+")
    url=f"https://fonts.googleapis.com/css2?family={q}"
    if axes: url+=f":{axes}"
    url+="&display=swap"
    r=subprocess.run(["curl","-sS","-A",UA,url],capture_output=True,text=True)
    css=r.stdout
    if "@font-face" not in css:
        print("FAIL css",fam, css[:200]); continue
    # split blocks
    blocks=re.findall(r"@font-face\s*\{[^}]*\}", css)
    n=0
    for b in blocks:
        m=re.search(r"url\((https://[^)]+\.woff2)\)", b)
        if not m: continue
        src=m.group(1)
        # name file: family + hash
        h=re.search(r"/([^/]+)\.woff2", src).group(1)
        fn=f"{q}-{h}.woff2"
        path=os.path.join(base,fn)
        if not os.path.exists(path):
            subprocess.run(["curl","-sS","-o",path,src],check=True)
        css_out.append(b.replace(src, f"fonts/{fn}"))
        n+=1
    print(f"{fam}: {n} faces")
open("/workspace/seera-brand/fonts.css","w").write("\n".join(css_out)+"\n")
print("total faces",len(css_out))
