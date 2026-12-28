# -*- coding: utf-8 -*-
"""Restaurant menu (Arabic-first, single A4 portrait page) + square ad cut."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = open(os.path.join(HERE, "fonts.css"), encoding="utf-8").read().replace("url(fonts/", "url(../fonts/")

INK = "#1B1813"
GREEN = "#2E4632"
RED = "#A83A28"
GOLD = "#BE9247"
MUT = "#7A6E5E"

# ---------------------------------------------------------------- content
SECS = [
    ("الفطار", "BREAKFAST", [
        ("فول مدمس", "بالزيت الحار والليمون والشطة", 35),
        ("فول بالبيض", "بيض بلدي على الفول", 55),
        ("طعمية بلدي", "ست قطع، مقرمشة من بره", 30),
        ("طعمية محشية", "جبنة رومي وفلفل ألوان", 45),
        ("عجة بالبسطرمة", "بالبصل الأخضر", 65),
        ("كبدة إسكندراني", "بالفلفل الحار والليمون", 85),
    ]),
    ("الساندوتشات", "SANDWICHES", [
        ("ساندوتش طعمية", "عيش بلدي، طحينة، سلطة", 20),
        ("ساندوتش فول", "زيت حار وكمون", 25),
        ("ساندوتش كبدة", "إسكندراني", 55),
        ("ساندوتش سجق", "بالطماطم والفلفل", 55),
        ("ساندوتش شاورما", "لحمة متبلة، طحينة، مخلل", 70),
        ("ساندوتش كفتة", "مشوية على الفحم", 75),
    ]),
    ("المشويات", "FROM THE GRILL", [
        ("كفتة مشوية", "ربع كيلو، فحم بلدي", 180),
        ("كباب", "ربع كيلو، لحم ضاني", 260),
        ("شيش طاووق", "ربع كيلو، متبل", 190),
        ("ريش ضاني", "ربع كيلو", 320),
        ("فرخة مشوية", "نصف فرخة متبلة", 170),
        ("حمام محشي", "واحدة، محشي فريك", 220),
    ]),
    ("الأطباق الجانبية", "SIDES", [
        ("سلطة بلدي", "طماطم وخيار وبصل", 25),
        ("طحينة", "بالليمون", 20),
        ("بابا غنوج", "بالباذنجان المشوي", 30),
        ("بطاطس مقلية", "بالكمون", 40),
        ("أرز معمر", "باللبن في الفرن", 45),
    ]),
    ("الحلويات", "SWEETS", [
        ("رز بلبن", "بالقرفة", 35),
        ("أم علي", "بالمكسرات", 65),
        ("مهلبية", "بالفستق", 30),
    ]),
    ("المشروبات", "DRINKS", [
        ("شاي", "كشري أو فتلة", 15),
        ("قهوة تركي", "سادة أو مظبوط", 25),
        ("عصير قصب", "طازج", 20),
        ("ليمون بالنعناع", "طازج", 30),
        ("مياه معدنية", "٦٠٠ مل", 10),
    ]),
]

COLA = [0, 1, 4]   # breakfast, sandwiches, sweets
COLB = [2, 3, 5]   # grill, sides, drinks

def items(sec):
    ar, en, rows = sec
    out = [f'<div class="sec"><span class="ar">{ar}</span><span class="rule"></span>'
           f'<span class="en">{en}</span></div>']
    for name, desc, price in rows:
        out.append(
            '<div class="item">'
            f'<div class="row"><span class="n">{name}</span><span class="dots"></span>'
            f'<span class="p">{price}</span></div>'
            f'<div class="d">{desc}</div></div>')
    return "".join(out)

def column(idxs):
    return '<div class="col">' + "".join(items(SECS[i]) for i in idxs) + '</div>'

CSS = """
@page { size: 794px 1123px; margin: 0; }
* { box-sizing: border-box; -webkit-font-smoothing: antialiased; }
html, body { margin: 0; padding: 0; }
body { background: #ffffff; }

.page {
  position: relative; width: 794px; height: 1123px; overflow: hidden;
  direction: rtl; color: %(INK)s;
  font-family: 'Cairo', sans-serif;
  background:
    radial-gradient(130%% 85%% at 50%% -8%%, #FCF8EF 0%%, #F7F1E4 48%%, #F1E8D6 100%%);
}
.grain { position: absolute; inset: 0; opacity: .55;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><rect width='140' height='140' filter='url(%%23n)' opacity='.055'/></svg>");
}
.frame { position: absolute; inset: 20px; border: 1px solid rgba(27,24,19,.34); }
.frame:after { content: ''; position: absolute; inset: 5px; border: 1px solid rgba(190,146,71,.45); }

/* ---------- head ---------- */
.head { position: absolute; top: 40px; left: 60px; right: 60px; text-align: center; }
.orn { display: flex; align-items: center; justify-content: center; gap: 9px; margin-bottom: 11px; }
.orn i { display: block; width: 54px; height: 1px; background: %(GOLD)s; opacity: .85; }
.orn b { display: block; width: 5px; height: 5px; background: %(GOLD)s; transform: rotate(45deg); }
.name { font-family: 'Amiri', serif; font-weight: 700; font-size: 64px; line-height: 1;
        letter-spacing: 0; color: %(INK)s; }
.tag { font-family: 'Cairo', sans-serif; font-weight: 600; font-size: 11.5px; letter-spacing: 5.5px;
       color: %(GREEN)s; margin-top: 9px; padding-right: 5.5px; }
.lat { font-family: 'Cormorant Garamond', serif; font-weight: 600; font-size: 9.5px; letter-spacing: 5px;
       color: %(MUT)s; margin-top: 4px; text-transform: uppercase; }
.est { font-family: 'Archivo', sans-serif; font-size: 8px; letter-spacing: 2.4px; color: %(GOLD)s;
       margin-top: 6px; }

/* ---------- body ---------- */
.cols { position: absolute; top: 224px; left: 58px; right: 58px; bottom: 186px;
        display: grid; grid-template-columns: 1fr 1fr; gap: 0 30px; }
.col > .sec:first-child { margin-top: 0; }
.sec { display: flex; align-items: baseline; gap: 8px; margin: 13px 0 7px; }
.sec .ar { font-family: 'Cairo', sans-serif; font-weight: 800; font-size: 13.5px; color: %(GREEN)s;
           white-space: nowrap; letter-spacing: .2px; line-height: 1.2; }
.sec .rule { flex: 1; height: 1px; background: linear-gradient(to left, %(GOLD)s, rgba(190,146,71,.12)); }
.sec .en { font-family: 'Cormorant Garamond', serif; font-weight: 600; font-size: 7.6px; letter-spacing: 1.9px;
           color: #9A8E7B; text-transform: uppercase; white-space: nowrap; }

.item { height: 30px; margin-bottom: 9px; }
.row { display: flex; align-items: baseline; gap: 5px; height: 15px; line-height: 1.25; }
.n { font-family: 'Cairo', sans-serif; font-weight: 700; font-size: 11.4px; white-space: nowrap; }
.dots { flex: 1; border-bottom: 1px dotted rgba(27,24,19,.30); transform: translateY(-2.5px); min-width: 8px; }
.p { flex: 0 0 34px; width: 34px; text-align: left; font-family: 'Cairo', sans-serif;
     font-weight: 700; font-size: 11.4px; color: %(RED)s; font-feature-settings: "tnum"; }
.d { font-family: 'Cairo', sans-serif; font-weight: 400; font-size: 8.9px; color: %(MUT)s;
     margin-top: 1px; line-height: 1.3; height: 12px; overflow: hidden; }

/* ---------- foot ---------- */
.foot { position: absolute; left: 0; right: 0; bottom: 0; height: 152px; background: %(GREEN)s;
        color: #F7F1E4; padding: 0 58px; display: flex; flex-direction: column; justify-content: center; }
.foot .fine { text-align: center; font-family: 'Cairo', sans-serif; font-size: 8.4px; letter-spacing: .6px;
              color: rgba(247,241,228,.72); padding-bottom: 9px; }
.foot .fine .free { color: %(GOLD)s; font-weight: 600; }
.foot .line { border-bottom: 1px solid rgba(247,241,228,.18); }
.cells { display: grid; grid-template-columns: 1fr 1.15fr 1fr; gap: 0; margin-top: 13px; }
.cell { text-align: center; padding: 0 12px; }
.cell + .cell { border-right: 1px solid rgba(247,241,228,.18); }
.cell .k { font-family: 'Archivo', sans-serif; font-size: 7.4px; letter-spacing: 2.2px; color: %(GOLD)s;
           text-transform: uppercase; margin-bottom: 5px; }
.cell .v { font-family: 'Cairo', sans-serif; font-weight: 700; font-size: 10.6px; line-height: 1.55; }
.cell .v .ltr { direction: ltr; unicode-bidi: isolate; }
.cell .v small { display: block; font-weight: 400; font-size: 8.6px; color: rgba(247,241,228,.78); }
""" % dict(INK=INK, GREEN=GREEN, RED=RED, GOLD=GOLD, MUT=MUT)

def page():
    return f"""<div class="page">
  <div class="grain"></div>
  <div class="frame"></div>
  <div class="head">
    <div class="orn"><i></i><b></b><i></i></div>
    <div class="name">الشرقاوي</div>
    <div class="tag">فول • طعمية • مشويات</div>
    <div class="lat">El Sharkawy</div>
    <div class="est">CAIRO &nbsp;·&nbsp; SINCE 1974</div>
  </div>
  <div class="cols">{column(COLA)}{column(COLB)}</div>
  <div class="foot">
    <div class="fine">الأسعار بالجنيه المصري وتشمل ضريبة القيمة المضافة &nbsp;·&nbsp;
      <span class="free">توصيل مجاني للطلبات فوق 300 جنيه داخل العتبة والموسكي</span></div>
    <div class="line"></div>
    <div class="cells">
      <div class="cell"><div class="k">DELIVERY</div>
        <div class="v">19005<small class="ltr">010 2345 6789</small></div></div>
      <div class="cell"><div class="k">ADDRESS</div>
        <div class="v">15 شارع الجيش، العتبة<small>القاهرة</small></div></div>
      <div class="cell"><div class="k">OPEN</div>
        <div class="v">يوميًا 6 ص إلى 2 ص<small>الجمعة من 1 م</small></div></div>
    </div>
  </div>
</div>"""

def html(body, extra_css=""):
    return f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>{FONTS}</style><style>{CSS}{extra_css}</style></head><body>{body}</body></html>"""

AD_CSS = """
body { background: #ffffff; }
.ad { position: relative; width: 1200px; height: 1200px; overflow: hidden;
      background: radial-gradient(75% 65% at 46% 40%, #FAF7F1 0%, #F0EAE0 55%, #E6DED1 100%); }
.ad .vign { position: absolute; inset: 0;
      background: radial-gradient(120% 120% at 50% 50%, rgba(255,255,255,0) 45%, rgba(90,70,45,.10) 100%); }
.ad .glow { position: absolute; width: 900px; height: 900px; left: 150px; top: 60px;
      background: radial-gradient(circle, rgba(255,255,255,.75), rgba(255,255,255,0) 62%); }
.stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
         perspective: 3000px; }
.sheet { width: 794px; height: 1123px; transform: translate(34px, 40px) rotate(-6.5deg) rotateX(5deg) rotateY(-2.5deg) scale(.95);
         transform-style: preserve-3d;
         box-shadow: 0 38px 60px -18px rgba(58,40,22,.48), 0 12px 20px -8px rgba(58,40,22,.28),
                     0 0 0 1px rgba(90,70,45,.10); }
.sheet .page { position: absolute; }
"""

if __name__ == "__main__":
    open(os.path.join(HERE, "html", "menu.html"), "w", encoding="utf-8").write(html(page()))
    ad = f'<div class="ad"><div class="glow"></div><div class="vign"></div><div class="stage"><div class="sheet">{page()}</div></div></div>'
    open(os.path.join(HERE, "html", "menu-ad.html"), "w", encoding="utf-8").write(html(ad, AD_CSS))
    print("written")
