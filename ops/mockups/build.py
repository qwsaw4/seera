import sys, qrcode, os

CSS = """
@page{size:A5;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{overflow:hidden;font-family:"Noto Sans Arabic","Segoe UI",Tahoma,sans-serif}
.sheet{width:148mm;height:209mm;padding:11mm 11mm 18.6mm;display:flex;flex-direction:column;
  background:var(--paper);color:var(--ink)}
.mark{width:12mm;height:12mm;border-radius:2.6mm;display:grid;place-items:center;font-family:"Noto Kufi Arabic",sans-serif;
  font-weight:800;font-size:5.6mm;background:var(--accent);color:var(--paper);margin:0 auto 3.2mm}
h1{font-family:"Noto Kufi Arabic",sans-serif;font-size:7.8mm;line-height:1.08;text-align:center;letter-spacing:-.2pt}
.sub{text-align:center;color:var(--muted);font-size:2.9mm;margin-top:1.3mm;letter-spacing:.4pt}
.rule{height:.7pt;background:var(--ink);margin:4mm 0 3mm}
.sec{margin-bottom:2.6mm}
.sec h2{font-family:"Noto Kufi Arabic",sans-serif;font-size:5.4mm;color:var(--accent);line-height:1;margin-bottom:1.6mm;font-weight:800}
.it{display:flex;align-items:baseline;gap:1.6mm;padding:.85mm 0;border-bottom:.35pt dotted var(--rule);font-size:3.5mm;line-height:1.2}
.it .n{font-weight:600}
.it .p{margin-inline-start:auto;font-weight:800;color:var(--ink);font-size:3.8mm;font-variant-numeric:tabular-nums;white-space:nowrap}
.it .p i{font-style:normal;font-size:2.1mm;font-weight:600;color:var(--muted);margin-inline-start:.8mm}
.cur{text-align:center;color:var(--muted);font-size:2.5mm;margin-top:1mm;letter-spacing:.3pt}
.foot{margin-top:auto;border-top:.6pt solid var(--rule);padding-top:2mm;display:flex;align-items:center;gap:3mm}
.foot .txt{font-size:2.6mm;color:var(--muted);letter-spacing:.3pt}
.foot .txt b{color:var(--accent)}
.foot .qrbox{margin-inline-start:auto;display:flex;align-items:center;gap:2mm}
.foot .qrbox img{width:14mm;height:14mm}
.foot .qrbox span{font-size:2.6mm;color:var(--muted)}
"""

CAFES = {
 "bawys-coffee-bar": dict(name="Bawy's Coffee Bar", ar="باويز · كوفي بار", area="الشيخ زايد", initial="B",
  pal={"paper":"#f6f1e7","ink":"#12263a","accent":"#9a6a26","muted":"#5f5e58","rule":"#ded5c4"},
  secs=[("قهوة ساخنة",[("إسبريسو سنجل","30"),("إسبريسو مزدوج","40"),("كابتشينو","55"),("فلات وايت","60")]),
        ("قهوة مثلجة",[("آيس لاتيه","65"),("كولد برو","60"),("آيس أمريكانو","50"),("آيس سبانيش لاتيه","70")]),
        ("مشروبات",[("شاي كرك","35"),("ليمون بالنعناع","40"),("موهيتو","45"),("شوكولاتة ساخنة","55")]),
        ("حلويات ومخبوزات",[("كرواسون بالزبدة","45"),("كوكيز شوكولاتة","30"),("تشيز كيك","65"),("براوني","55")])]),

 "sport-cafe": dict(name="Sport Cafe", ar="سبورت كافيه", area="٦ أكتوبر", initial="S",
  pal={"paper":"#f4f4f2","ink":"#1d1f21","accent":"#c9571a","muted":"#5c5c5a","rule":"#dcdcda"},
  secs=[("قهوة",[("إسبريسو سنجل","30"),("إسبريسو مزدوج","40"),("أمريكانو","45"),("كابتشينو","55")]),
        ("مشروبات باردة",[("آيس لاتيه","60"),("آيس موكا","65"),("كولد برو","60"),("ليمون بالنعناع","40")]),
        ("ساندويتش",[("دجاج مشوي","85"),("حلوم وأفوكادو","80"),("تونة","70"),("جبنة مشوية","60")]),
        ("حلويات",[("براوني","55"),("كوكيز","30"),("وافل","65")])]),
 "meccano-coffee": dict(name="Meccano Coffee", ar="ميكانو كوفي", area="٦ أكتوبر", initial="M",
  pal={"paper":"#f2f2ef","ink":"#22262a","accent":"#8a5c33","muted":"#5f6163","rule":"#d9d9d5"},
  secs=[("قهوة",[("إسبريسو سنجل","30"),("كورتادو","45"),("كابتشينو","55"),("فلات وايت","60")]),
        ("قهوة مختصة",[("V60","70"),("كيمكس","75"),("كولد برو","60"),("آيس أمريكانو","50")]),
        ("مشروبات",[("شاي كرك","35"),("ماتشا لاتيه","70"),("شوكولاتة ساخنة","55"),("ليمون بالنعناع","40")]),
        ("حلويات",[("بان كيك","65"),("كوكيز","30"),("تشيز كيك","65")])]),
 "rayahen-roastery": dict(name="Rayahen Roastery", ar="رياحين · محمصة", area="٦ أكتوبر", initial="R",
  pal={"paper":"#f3f2e6","ink":"#242a1e","accent":"#526d33","muted":"#5f6255","rule":"#dcdcc8"},
  secs=[("من المحمصة",[("إسبريسو سنجل","35"),("إسبريسو مزدوج","45"),("لاتيه","60"),("فلات وايت","65")]),
        ("قهوة مختصة",[("V60 إثيوبي","70"),("كيمكس كولومبي","75"),("كولد برو","65"),("آيس لاتيه","65")]),
        ("مشروبات",[("ماتشا لاتيه","70"),("شاي أخضر","25"),("ليمون بالنعناع","40")]),
        ("حلويات",[("بان كيك بالعسل","60"),("تشيز كيك","65"),("كوكيز","30"),("براوني","55")])]),
 "hot-cold-cafe": dict(name="Hot & Cold Café", ar="هوت آند كولد", area="٦ أكتوبر", initial="H",
  pal={"paper":"#f7f4f0","ink":"#1c2a2e","accent":"#0d7575","muted":"#5d6765","rule":"#dcd9d3"},
  secs=[("ساخن",[("إسبريسو","30"),("كابتشينو","55"),("شوكولاتة ساخنة","55"),("شاي كرك","35")]),
        ("بارد",[("آيس كوفي","55"),("آيس لاتيه","60"),("سموذي فراولة","60"),("ليمون بالنعناع","40")]),
        ("ساندويتش",[("دجاج مشوي","85"),("حلوم وأفوكادو","80"),("تونة","70")]),
        ("حلويات",[("براوني بالآيس كريم","70"),("تشيز كيك","65"),("وافل","65")])]),
 "buata": dict(name="Büata", ar="بواتا", area="الشيخ زايد", initial="B",
  pal={"paper":"#f7f0ec","ink":"#2a2320","accent":"#a04c29","muted":"#63594f","rule":"#e2d5cd"},
  secs=[("قهوة",[("إسبريسو مزدوج","40"),("فلات وايت","60"),("كابتشينو","55"),("V60","70")]),
        ("مخبوزات",[("كرواسون","45"),("سينابون","50"),("فوكاتشيا","70"),("بان أو شوكولاتة","45")]),
        ("حلويات",[("تشيز كيك","65"),("تيراميسو","65"),("كوكيز","30")]),
        ("مشروبات",[("ليمون بالنعناع","40"),("شاي كرك","35"),("آيس لاتيه","65")])]),
 "room-art-space": dict(name="Room Art Space", ar="روم آرت سبيس", area="وسط البلد", initial="R",
  pal={"paper":"#f6f4ee","ink":"#1b1b1b","accent":"#8a6c12","muted":"#5f5f5a","rule":"#dedbd1"},
  secs=[("قهوة",[("إسبريسو سنجل","35"),("كابتشينو","60"),("فلات وايت","65"),("أمريكانو","50")]),
        ("مشروبات",[("شاي أخضر","30"),("ليمون بالنعناع","45"),("آيس لاتيه","65"),("موهيتو","50")]),
        ("ساندويتش",[("حلوم وأفوكادو","90"),("دجاج مشوي","95"),("جبنة مشوية","70")]),
        ("حلويات",[("تشيز كيك","70"),("براوني","60"),("كوكيز","35")])]),
 "cafe-riche": dict(name="Café Riche", ar="قهوة ريش", area="وسط البلد", initial="ق",
  pal={"paper":"#f6efe3","ink":"#2a1d15","accent":"#7d2a20","muted":"#63564c","rule":"#ded0bd"},
  secs=[("قهوة",[("قهوة تركي","35"),("إسبريسو سنجل","30"),("كابتشينو","55"),("أمريكانو","45")]),
        ("مشروبات",[("شاي بالنعناع","30"),("عصير ليمون","40"),("عصير برتقال","45"),("شاي كرك","35")]),
        ("أطباق خفيفة",[("فول مدمس","45"),("بيض بالبسطرمة","70"),("جبنة بيضاء","55"),("طعمية","40")]),
        ("حلويات",[("أم علي","60"),("رز بلبن","45"),("كنافة","55")])]),
 "dopamine": dict(name="Dopamine", ar="دوبامين", area="القاهرة", initial="D",
  pal={"paper":"#fbf3f6","ink":"#241a24","accent":"#a81550","muted":"#635a61","rule":"#e5d5de"},
  secs=[("قهوة",[("إسبريسو","30"),("كولد برو","60"),("آيس لاتيه","65"),("كابتشينو","55")]),
        ("حلويات",[("دونات شوكولاتة","40"),("براوني","55"),("وافل","65"),("كوكيز","30")]),
        ("مشروبات",[("ميلك شيك فانيلا","60"),("سموذي مانجو","60"),("ليمون بالنعناع","40")]),
        ("ساندويتش",[("حلوم وأفوكادو","85")])]),
 "crafted-home": dict(name="Crafted Home", ar="كرافتد هوم", area="عابدين", initial="C",
  pal={"paper":"#f7f3ec","ink":"#2c2620","accent":"#6f6047","muted":"#635f56","rule":"#e0d8c9"},
  secs=[("قهوة",[("إسبريسو سنجل","30"),("كابتشينو","55"),("لاتيه","60"),("V60","70")]),
        ("حلويات",[("بان كيك بالعسل","60"),("تشيز كيك","65"),("كوكيز","30"),("براوني","55")]),
        ("مشروبات",[("شاي كرك","35"),("ليمون بالنعناع","40"),("شوكولاتة ساخنة","55")]),
        ("ساندويتش",[("حلوم وأفوكادو","85")])]),
 "fornalia": dict(name="Fornalia", ar="فورناليا", area="الزمالك", initial="F",
  pal={"paper":"#f5efe6","ink":"#2b211a","accent":"#8c5228","muted":"#635a52","rule":"#ded2c2"},
  secs=[("قهوة",[("إسبريسو","30"),("كابتشينو","55"),("فلات وايت","60"),("موكا","60")]),
        ("مخبوزات",[("كرواسون","45"),("فوكاتشيا","70"),("بان أو شوكولاتة","45"),("سينابون","50")]),
        ("حلويات",[("تيراميسو","65"),("تشيز كيك","65"),("كانولي","55")]),
        ("مشروبات",[("ليمون بالنعناع","40"),("شاي كرك","35"),("آيس لاتيه","65")])]),
 "karak-boy": dict(name="Karak Boy", ar="كرك بوي", area="القاهرة", initial="ك",
  pal={"paper":"#f7f0e3","ink":"#2a1d12","accent":"#964d19","muted":"#63574a","rule":"#e0d3bd"},
  secs=[("كرك وشاي",[("كرك سادة","25"),("كرك بالزعفران","30"),("كرك ماسالا","30"),("شاي أخضر","20")]),
        ("قهوة",[("قهوة عربية","35"),("إسبريسو","30"),("لاتيه","55")]),
        ("حلويات",[("لقيمات","40"),("كيك تمر","45"),("كوكيز","30"),("براوني","50")]),
        ("مشروبات",[("ليمون بالنعناع","35"),("موهيتو","40"),("ميلك شيك تمر","55")])]),
}

def build(slug):
    c = CAFES[slug]
    os.makedirs("assets", exist_ok=True)
    qp = f"assets/qr-{slug}.png"
    qrcode.make("نموذج عرض — تصميم: عبدالله").convert("RGB").save(qp)
    blocks = []
    for title, items in c["secs"]:
        rows = "".join(
            f'<div class="it"><span class="n">{n}</span><span class="p">{p}</span></div>'
            for n, p in items)
        blocks.append(f'<div class="sec"><h2>{title}</h2>{rows}</div>')
    pal = c["pal"]
    html = f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{c['name']}</title><style>{CSS}
:root{{--paper:{pal['paper']};--ink:{pal['ink']};--accent:{pal['accent']};--muted:{pal['muted']};--rule:{pal['rule']}}}
</style></head><body><div class="sheet">
 <div class="mark">{c['initial']}</div>
 <h1>{c['ar']}</h1>
 <div class="sub">{c['name']} · {c['area']}</div>
 <div class="cur">الأسعار بالجنيه المصري</div>
 <div class="rule"></div>
 {''.join(blocks)}
 <div class="foot">
   <span class="txt">نموذج عرض — <b>ليس للطباعة</b> · تصميم: عبدالله</span>
   <span class="qrbox"><img src="file:///workspace/seera/ops/mockups/{qp}" alt="QR"><span>امسح للتواصل</span></span>
 </div>
</div></body></html>"""
    open(f"{slug}.html","w",encoding="utf-8").write(html)
    return slug

if __name__ == "__main__":
    for s in sys.argv[1:]:
        print(build(s))
