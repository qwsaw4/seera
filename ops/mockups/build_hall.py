import sys
CSS = """
@page{size:A5;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{overflow:hidden;background:var(--paper);color:var(--ink);font-family:"Noto Sans Arabic",sans-serif}
.sheet{width:148mm;height:209mm;padding:11mm 11mm 18.6mm;display:flex;flex-direction:column;position:relative}
.mark{width:15mm;height:15mm;border-radius:4mm;display:flex;align-items:center;justify-content:center;
 font-family:"Noto Kufi Arabic",sans-serif;font-weight:800;font-size:5.6mm;background:var(--accent);color:var(--paper);margin:0 auto 3.2mm}
h1{font-family:"Noto Kufi Arabic",sans-serif;font-size:9mm;text-align:center;line-height:1.1;font-weight:800}
.sub{text-align:center;color:var(--muted);font-size:2.9mm;margin-top:1.3mm;letter-spacing:.4pt}
.kick{text-align:center;font-family:"Noto Kufi Arabic",sans-serif;font-size:3.2mm;letter-spacing:.2pt;color:var(--accent);margin-top:3.4mm}
.close{font-family:"Noto Kufi Arabic",sans-serif;font-size:5mm;text-align:center;margin-top:auto;margin-bottom:6mm;color:var(--ink)}
.rule{height:.7pt;background:var(--ink);margin:4mm 0 3mm}
.sec{margin-bottom:3.4mm}
.sec h2{font-family:"Noto Kufi Arabic",sans-serif;font-size:5.4mm;color:var(--accent);line-height:1;margin-bottom:1.8mm;font-weight:800}
.sec p{font-size:3.5mm;line-height:1.55;color:var(--ink)}
.halls{text-align:center;color:var(--muted);font-size:2.7mm;margin-top:1mm;letter-spacing:.3pt}
.foot{margin-top:auto;border-top:.6pt solid var(--rule);padding-top:2mm;display:flex;align-items:center}
.foot .txt{font-size:2.6mm;color:var(--muted);letter-spacing:.3pt}
"""
HALLS = {
 "dar-elmohemmat": dict(ar="دار المهمات", name="فندق اللؤلؤة · المعادي", initial="د",
  pal={"paper":"#f6f1e7","ink":"#1b2a3a","accent":"#8a6a2a","muted":"#5f5e58","rule":"#ded5c4"},
  kick="كارت العشاء", halls="قاعات: BLOOM · وينكس · إيليت"),
 "amirat": dict(ar="قصر الأميرات", name="مدينة نصر · القاهرة", initial="ق",
  pal={"paper":"#f7f2ef","ink":"#2b1c22","accent":"#8a2f4a","muted":"#63595c","rule":"#e3d7d9"},
  kick="كارت العشاء", halls=""),
 "concord": dict(ar="كونكورد", name="عروس البحر الأعظم · الجيزة", initial="ك",
  pal={"paper":"#f2f4f3","ink":"#1c2a26","accent":"#2f6b58","muted":"#5c6561","rule":"#d7dedb"},
  kick="كارت العشاء", halls=""),
}
COURSES = [("المقبلات الباردة",["تبولة · حمص بالطحينة · ورق عنب · فتوش · جبنة حلوم"]),
           ("المقبلات الساخنة",["سمبوسك لحمة · كبة مقلية · أصابع دجاج · بطاطس محمرة"]),
           ("الشوربة",["شوربة كريمة الدجاج بالمشروم · شوربة لسان عصفور"]),
           ("الطبق الرئيسي",["ريش لحم مشوية · دجاج محشي بالأرز · أرز بالخلطة · خضار سوتيه"]),
           ("الحلوى",["أم علي · فواكه موسمية · بقلاوة · قهوة عربية"])]

def build(slug="dar-elmohemmat"):
    c=HALLS[slug]; pal=c["pal"]
    halls_html = ('<div class="halls">' + c["halls"] + "</div>") if c["halls"] else ""
    secs="".join(f'<div class="sec"><h2>{t}</h2><p>{" · ".join(items)}</p></div>' for t,items in COURSES)
    html=f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{c['ar']}</title><style>{CSS}
:root{{--paper:{pal['paper']};--ink:{pal['ink']};--accent:{pal['accent']};--muted:{pal['muted']};--rule:{pal['rule']}}}
</style></head><body><div class="sheet">
 <div class="mark">{c['initial']}</div>
 <h1>{c['ar']}</h1>
 <div class="sub">{c['name']}</div>
 <div class="kick">{c['kick']}</div>
 <div class="rule"></div>
 {secs}
 {halls_html}
 <div class="foot"><span class="txt">نموذج مقترح — الأصناف تُعدّل حسب باقتكم · تصميم: عبدالله</span></div>
</div></body></html>"""
    open(f"{slug}.html","w",encoding="utf-8").write(html)
    return slug
if __name__=="__main__":
    for s in sys.argv[1:] or ["dar-elmohemmat"]: print(build(s))
