# -*- coding: utf-8 -*-
"""Print-ready rebuild: vector text, inlined vector lockup, neutral greys so the text lands on K alone.
HTML -> Chrome print-to-pdf (vector) -> Ghostscript CMYK -> trimbox/crop marks -> verify."""
import os, re, subprocess, sys
sys.path.insert(0,'/workspace/seera-brand')
import pymupdf
from appkit import ar, lat

OUT="/workspace/seera-brand"; DEL="/downloads/seera-brand"
CREAM="#F5F1E8"; TERRA="#C0562F"; GOLD="#C4A261"
BLEED=3.0
TRIM={"letterhead":(210,297),"envelope":(220,110),"certificate":(297,210)}
def px(mm): return round(mm*96/25.4,3)
K0="#000000"                      # text blacks are neutral greys -> K only after conversion
G62,G55,G45,G42,G40,G35,G30,G25="#616161","#737373","#8C8C8C","#808080","#999999","#A6A6A6","#B3B3B3","#BFBFBF"

SVG=open(DEL+"/svg/01-mazag-h.svg",encoding="utf-8").read()
SVG=SVG[SVG.index("<svg"):]
def lockup(wmm):
    s=re.sub(r'width="[^"]*" height="[^"]*"', f'width="{wmm}mm" height="{wmm*SVG and 0 or 0}"', SVG, count=1)
    # height follows the viewBox aspect
    m=re.search(r'viewBox="([\d.\-]+) [\d.\-]+ ([\d.\-]+) ([\d.\-]+)"', SVG)
    vw,vh=float(m.group(2)),float(m.group(3))
    s=re.sub(r'width="[^"]*" height="[^"]*"', f'width="{wmm}mm" height="{round(wmm*vh/vw,2)}mm"', SVG, count=1)
    s=s.replace('fill:rgb(10.978699%,10.198975%,9.01947%)','fill:rgb(0%,0%,0%)')
    return s

def head(pagew,pageh):
    return ('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">'
            f'<style>@font-face{{font-family:"Cairo";src:url("file:///workspace/seera-brand/fonts/Cairo-Black.ttf");font-weight:900}}'
            '<style>'
            f'@page{{size:{pagew}mm {pageh}mm;margin:0}}*{{box-sizing:border-box}}'
            'html,body{margin:0;padding:0}'
            '-webkit-print-color-adjust:exact;print-color-adjust:exact'
            '</style></head><body>')

def fontface():
    css=""
    fam={"Cairo":["Cairo-Regular.ttf","Cairo-Bold.ttf","Cairo-Black.ttf"],
         "Inter":["Inter-Regular.ttf","Inter-SemiBold.ttf","Inter-Bold.ttf"]}
    w={"Regular":400,"SemiBold":600,"Bold":700,"Black":900}
    for f,files in fam.items():
        for fn in files:
            weight=w[fn.split('-')[1].replace('.ttf','')]
            css+=f'@font-face{{font-family:"{f}";font-weight:{weight};src:url("file:///workspace/seera-brand/fonts/{fn}")}}'
    return css

def wrap(pagew,pageh,inner):
    return ('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">'
            + '<link rel="stylesheet" href="fonts.css"><style>' +
            f'@page{{size:{pagew}mm {pageh}mm;margin:0}}*{{box-sizing:border-box}}'
            'html,body{margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
            f'.page{{position:relative;width:{pagew}mm;height:{pageh}mm;background:{CREAM};overflow:hidden}}'
            '</style></head><body><div class="page">' + inner + '</div></body></html>')

def marks(pagew,pageh):
    t=0.25; L=3.0; out=""
    for (x,y,dx,dy) in ((BLEED,BLEED,-1,-1),(pagew-BLEED,BLEED,1,-1),(BLEED,pageh-BLEED,-1,1),(pagew-BLEED,pageh-BLEED,1,1)):
        xs=min(x,x+dx*L); ys=min(y,y+dy*L)
        out+=(f'<div style="position:absolute;left:{xs}mm;top:{y-t/2}mm;width:{L}mm;height:{t}mm;background:{K0}"></div>'
              f'<div style="position:absolute;left:{x-t/2}mm;top:{ys}mm;width:{t}mm;height:{L}mm;background:{K0}"></div>')
    return out

def letterhead():
    pw,ph=216.0,303.0
    inner=f"""
<div style="position:absolute;left:0;top:0;bottom:0;width:2.6mm;background:{TERRA}"></div>
<div style="position:absolute;right:15mm;top:19mm">{lockup(58)}</div>
<div style="position:absolute;left:15mm;right:15mm;top:87mm;height:0.6mm;background:{GOLD}"></div>
<div style="position:absolute;right:15mm;top:91mm">{ar('mazag','عصير طازة · قهوة مختصة',px(3.4),G45,400)}</div>
<div style="position:absolute;left:21mm;top:48mm;width:80mm;text-align:right">
{ar('mazag','السيد / السيدة',px(3.0),G62,400,'line-height:1.8')}
{ar('mazag','العنوان، المدينة',px(2.8),G45,400,'line-height:1.8')}
{ar('mazag','الرمز البريدي',px(2.8),G45,400,'line-height:1.8')}</div>
<div style="position:absolute;left:15mm;right:15mm;bottom:29mm;height:0.3mm;background:{G30}"></div>
<div style="position:absolute;right:15mm;bottom:16mm;text-align:right">
{ar('mazag','المعادي، القاهرة',px(3.2),G55,400,'line-height:1.8')}
{ar('mazag','mazag.eg',px(3.0),G40,400,'line-height:1.8')}</div>
<div style="position:absolute;left:15mm;bottom:16mm;width:7mm">{mark_svg(7)}</div>
{marks(pw,ph)}"""
    return pw,ph,inner

def mark_svg(w):
    from gen_logos import mark
    s=mark('mazag',GOLD,100)
    return re.sub(r'width="100.0" height="100.0"', f'width="{w}mm" height="{w}mm"', s, count=1)

def envelope():
    pw,ph=226.0,116.0
    inner=f"""
<div style="position:absolute;left:0;right:0;top:0;height:2.6mm;background:{TERRA}"></div>
<div style="position:absolute;right:13mm;top:16mm">{lockup(50)}</div>
<div style="position:absolute;left:23mm;top:38mm;width:90mm;height:45mm;border:0.4mm solid #D8D2C6"></div>
<div style="position:absolute;left:24mm;top:53.5mm;width:80mm;text-align:right">
{ar('mazag','السيد / السيدة',px(3.0),G62,400,'line-height:1.8')}
{ar('mazag','العنوان، المدينة',px(2.8),G45,400,'line-height:1.8')}
{ar('mazag','الرمز البريدي',px(2.8),G45,400,'line-height:1.8')}</div>
<div style="position:absolute;left:13mm;bottom:10mm;width:120mm;text-align:right">
{ar('mazag','مزاج · عصير طازة · قهوة مختصة',px(2.8),G55,400,'line-height:1.8')}
{ar('mazag','شارع ٩، المعادي، القاهرة',px(2.6),G42,400,'line-height:1.8')}</div>
<div style="position:absolute;right:13mm;bottom:10mm;width:6mm">{mark_svg(6)}</div>
{marks(pw,ph)}"""
    return pw,ph,inner

def certificate():
    pw,ph=303.0,216.0
    inner=f"""
<div style="position:absolute;left:17mm;right:17mm;top:17mm;bottom:17mm;border:0.7mm solid {GOLD}"></div>
<div style="position:absolute;left:20mm;right:20mm;top:20mm;bottom:20mm;border:0.25mm solid {G35}"></div>
<div style="position:absolute;left:0;right:0;top:33mm;text-align:center">{ar('mazag','شهادة شكر وتقدير',px(13),K0,900,'line-height:1')}</div>
<div style="position:absolute;left:0;right:0;top:55mm;text-align:center">{ar('mazag','تُمنح هذه الشهادة إلى',px(3.6),G55,400)}</div>
<div style="position:absolute;left:60mm;right:60mm;top:75mm;text-align:center">
{ar('mazag','الاسم',px(9),G25,700)}
<div style="height:1mm;background:{G30};margin-top:2mm"></div></div>
<div style="position:absolute;left:40mm;right:40mm;top:99mm;text-align:center">{ar('mazag','تقديراً لجهودكم المتميزة وحسن الأداء خلال العام',px(3.6),G62,400)}</div>
<div style="position:absolute;left:40mm;bottom:37mm;width:60mm;text-align:center">
<div style="height:0.3mm;background:{G35}"></div>{ar('mazag','التوقيع',px(3.0),G40,400,'margin-top:2mm')}</div>
<div style="position:absolute;right:40mm;bottom:33mm;text-align:center">
<div style="width:26mm;height:26mm;border-radius:50%;border:0.6mm solid {GOLD};display:flex;align-items:center;justify-content:center;margin:0 auto">{mark_svg(12)}</div>
{ar('mazag','ديسمبر ٢٠٢٦',px(3.0),G40,400,'margin-top:3mm')}</div>
{marks(pw,ph)}"""
    return pw,ph,inner

def build(k):
    pw,ph,inner=eval(k)()
    html=wrap(pw,ph,inner)
    h="/workspace/seera-brand/pv-%s.html"%k
    open(h,"w",encoding="utf-8").write(html)
    raw="/tmp/pv-%s-raw.pdf"%k
    if os.path.exists(raw): os.remove(raw)
    r=subprocess.run(["google-chrome","--headless=new","--disable-gpu","--no-sandbox",
        "--no-pdf-header-footer","--run-all-compositor-stages-before-draw","--virtual-time-budget=3000",
        "--user-data-dir=/tmp/cprofpv%d"%os.getpid(),
        f"--print-to-pdf={raw}", f"file://{h}"],capture_output=True,text=True)
    if not os.path.exists(raw):
        print("CHROME FAIL",k,r.stderr[-800:]); return None
    cmyk="/tmp/pv-%s-cmyk.pdf"%k
    subprocess.run(["gs","-q","-dBATCH","-dNOPAUSE","-dSAFER","-sDEVICE=pdfwrite",
        "-dCompatibilityLevel=1.4","-dPDFSETTINGS=/prepress",
        "-sColorConversionStrategy=CMYK","-dProcessColorModel=/DeviceCMYK","-dUseFastColor=true",
        "-dEmbedAllFonts=true","-dSubsetFonts=true","-dAutoRotatePages=/None","-dNoOutputFonts",
        f"-sOutputFile={cmyk}",raw],check=True)
    doc=pymupdf.open(cmyk); page=doc[0]
    b=BLEED*72/25.4
    page.set_trimbox(pymupdf.Rect(b,b,page.rect.width-b,page.rect.height-b))
    page.set_bleedbox(pymupdf.Rect(0,0,page.rect.width,page.rect.height))
    out=f"{DEL}/print-{k}-cmyk.pdf"
    doc.save(out,garbage=4,deflate=True)
    return out

if __name__=="__main__":
    for k in (sys.argv[1:] or ["letterhead","envelope","certificate"]):
        print(build(k))
