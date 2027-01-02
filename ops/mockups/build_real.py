import sys, os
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
.it .n{unicode-bidi:plaintext}
.it .p i{font-style:normal;font-size:2.1mm;font-weight:600;color:var(--muted);margin-inline-start:.8mm}
.cur{text-align:center;color:var(--muted);font-size:2.5mm;margin-top:1mm;letter-spacing:.3pt}
.foot{margin-top:auto;border-top:.6pt solid var(--rule);padding-top:2mm;display:flex;align-items:center;gap:3mm}
.foot .txt{font-size:2.6mm;color:var(--muted);letter-spacing:.3pt}
.foot .txt b{color:var(--accent)}
.foot .qrbox{margin-inline-start:auto;display:flex;align-items:center;gap:2mm}
.foot .qrbox img{width:14mm;height:14mm}
.foot .qrbox span{font-size:2.6mm;color:var(--muted)}
"""

MENUS = {
 "buata": dict(name="Büata", ar="بواتا", area="الشيخ زايد", initial="B",
  pal={"paper":"#f7f0ec","ink":"#2a2320","accent":"#a04c29","muted":"#63594f","rule":"#e2d5cd"},
  secs=[("بلوندي",[("لوتس وشوكولاتة بيضاء","35"),("كراميل مملح","35"),("صوص شوكولاتة","35"),("فستق","40")]),
        ("براوني",[("أورجينال","30"),("كراميل مملح","35"),("لوتس","35"),("صوص شوكولاتة","35")]),
        ("ميني لوف",[("ليمون دريزل","30"),("ريد فيلفت","35"),("كيك جزر","35"),("توت مشكل","35")]),
        ("كوكيز",[("أورجينال","30"),("لوتس","40"),("محشو براوني","40"),("تشوك تريبل","35")])]),
 "room-art": dict(name="Room Art Space", ar="روم آرت سبيس", area="وسط البلد", initial="R",
  pal={"paper":"#f6f4ee","ink":"#1b1b1b","accent":"#8a6c12","muted":"#5f5f5a","rule":"#dedbd1"},
  secs=[("Hot Coffee",[("Single espresso","50"),("Cappuccino","75"),("Latte","75"),("Spanish latte","85")]),
        ("Iced Coffee",[("Iced Americano","65"),("Iced Latte","80"),("Iced Mocha","80"),("Frappuccino","100")]),
        ("Appetizers",[("French Fries","70"),("Crunchy Fingers","79.99"),("Cheese Fingers","95"),("Cheddar Jalapeño","99.99")]),
        ("Milkshakes",[("Vanilla Milkshake","70"),("Chocolate Milkshake","70"),("Oreo Milkshake","115"),("Caramel Milkshake","115")])]),
 "riche": dict(name="Café Riche", ar="قهوة ريش", area="وسط البلد", initial="ق",
  pal={"paper":"#f6efe3","ink":"#2a1d15","accent":"#7d2a20","muted":"#63564c","rule":"#ded0bd"},
  secs=[("مقبلات وسلطات",[("بابا غنوج","20"),("سلطة بلدي","20"),("ثومية","25"),("سمبوسك جبنة او فراخ","35")]),
        ("أطباق رئيسية",[("ستيك مشوي","200"),("كباب ضاني","220"),("فيليه مشوي او بصلصة الفلفل","250"),("ميكس جريل","250")]),
        ("أطباق جانبية",[("أرز بالخلطة","40"),("محاشي مشكلة","55"),("مكرونة فرن","50"),("بطاطس محمرة","25")]),
        ("حلويات",[("مهلبية","30"),("كريم كراميل","35"),("أرز باللبن","30"),("فاكهة الموسم","50")])]),
 "fornalia": dict(name="Fornalia", ar="فورناليا", area="الزمالك", initial="F",
  pal={"paper":"#f5efe6","ink":"#2b211a","accent":"#8c5228","muted":"#635a52","rule":"#ded2c2"},
  secs=[("كرواسون",[("Pistachio Croissant","225"),("Nutella Croissant","210"),("Almond Croissant","180"),("Kunafa Pistachio Croissant","225"),("Plain Croissant","115")]),
        ("مخبوزات",[("Chocolate Bun","210"),("Cheese And Olives Croissant","155"),("Crookie","185"),("بان كراميل بيكان","225")]),
        ("قهوة",[("فلات وايت","125"),("كابتشينو","145"),("V 60 coffee specialist","155")]),
        ("ساندويتش وحلى",[("Chicken Sandwich","300"),("Mix Cheese Sandwich","260"),("كوكيز سنجل","115"),("Mini Croissant 6 pcs","160")])]),
 "karak-boy": dict(name="Karak Boy", ar="كرك بوي", area="القاهرة", initial="ك",
  pal={"paper":"#f7f0e3","ink":"#2a1d12","accent":"#964d19","muted":"#63574a","rule":"#e0d3bd"},
  secs=[("شاي الكرك",[("شاي كرك شوت","70"),("شاي كرك حجم صغير","90"),("شاي كرك حجم وسط","110"),("شاي كرك حجم كبير","130")]),
        ("براتا",[("جبنة شيبسي","95"),("نقانق","110"),("فلافل","85"),("بيض بسطرمة","140"),("نوتيلا","170")]),
        ("أطباق الأرز",[("لحم ناشف","300"),("تشيكن باتر","285"),("تشيلي تشيكن","270")]),
        ("حلى",[("كيكة الحليب بالفستق","250"),("كيكة الحليب بالزعفران","230"),("كيكة الحليب كلاسيك","220"),("كوب لوتس","130")])]),
}

def build(slug):
    c = MENUS[slug]; pal = c["pal"]
    blocks=[]
    for title, items in c["secs"]:
        rows="".join(f'<div class="it"><span class="n">{n}</span><span class="p">{p}</span></div>' for n,p in items)
        blocks.append(f'<div class="sec"><h2>{title}</h2>{rows}</div>')
    html=f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{c['ar']}</title><style>{CSS}
:root{{--paper:{pal['paper']};--ink:{pal['ink']};--accent:{pal['accent']};--muted:{pal['muted']};--rule:{pal['rule']}}}
</style></head><body><div class="sheet">
 <div class="mark">{c['initial']}</div>
 <h1>{c['ar']}</h1>
 <div class="sub">{c['name']} · {c['area']}</div>
 <div class="cur">الأسعار بالجنيه المصري</div>
 <div class="rule"></div>
 {''.join(blocks)}
 <div class="foot"><span class="txt">تصميم: عبدالله</span><span class="txt" style="margin-inline-start:auto">الأسعار من منيو المحل</span></div>
</div></body></html>"""
    open(f"{slug}.html","w",encoding="utf-8").write(html)
    return slug

if __name__=="__main__":
    for s in sys.argv[1:]: print(build(s))
