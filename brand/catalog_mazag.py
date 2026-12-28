# -*- coding: utf-8 -*-
"""كتالوج منتجات — sample catalog on the mazag identity. A4 portrait + A3 spreads."""
import os, subprocess
from gen_common import P
from profile_mazag import ar, body, lat, rule, sample_foot, INK, C1, C2, BG, C3, IMG
import plates

def head_band(kicker, title, n, sub="", right="MAZAG · PRODUCT CATALOG", top=64):
    return f"""
  <div style="position:absolute;left:64px;right:64px;top:{top}px">
    <div style="display:flex;justify-content:space-between;align-items:baseline">
      {lat(kicker, 10, "rgba(28,26,23,.45)", .26)}
      {lat(right, 9.5, "rgba(28,26,23,.3)", .22)}
    </div>
    <div style="height:1px;background:rgba(28,26,23,.16);margin-top:14px"></div>
    {ar(title, 40, INK, None, 1.2, "margin-top:26px")}
    {body(sub, 14.5, "rgba(28,26,23,.58)", 1.8, "margin-top:12px") if sub else ""}
  </div>"""

def page(inner, bg=BG, n=1, foot=True):
    f = sample_foot(n) if foot else ""
    return f'<div class="page" style="background:{bg}">{inner}{f}</div>'

def price(v, s=19):
    return (f'<div style="font-family:Cairo;font-weight:700;font-size:{s}px;color:{INK};text-align:left">'
            f'{v} <span style="font-size:{s*0.58:.0f}px;font-weight:600;color:rgba(28,26,23,.55)">ج.م</span></div>')

JUICE = [
    ("orange", "برتقال طازة", "يُعصر عند الطلب. كوب ٤٠٠ مل.", "٢٥"),
    ("mango", "مانجو باللبن", "مانجو مصري ولبن، بلا سكر مضاف.", "٣٥"),
    ("lemon", "ليمون بالنعناع", "ليمون ونعناع طازج، يُخضّ لا يُخلط.", "٢٥"),
    ("season", "خلطة الموسم", "فاكهة الموسم، تتغير كل أسبوعين.", "٤٠"),
]
REST = [
    ("espresso", "إسبريسو مزدوج", "٧٠٪ برازيلي و٣٠٪ إثيوبي. ٣٠ مل.", "٣٠"),
    ("flatwhite", "فلات وايت", "حليب كامل الدسم، ١٨٠ مل.", "٤٥"),
    ("v60", "V60 إثيوبيا", "تحضير يدوي، ٤ دقائق.", "٦٠"),
    ("haloumi", "حلوم وأفوكادو", "حلوم مشوي وأفوكادو على خبز بلدي.", "٧٥"),
    ("chicken", "دجاج مشوي", "دجاج متبّل، يُحضّر بعد الطلب.", "٨٥"),
    ("cookie", "كوكيز شوكولاتة", "تُخبز في الفرع كل صباح.", "٣٠"),
]

# ---------------------------------------------------------------- 1 cover
def p_cover():
    return page(f"""
  <div style="position:absolute;left:0;right:0;top:0;height:14px;background:{C1}"></div>
  <div style="position:absolute;left:64px;right:64px;top:92px;display:flex;justify-content:space-between;align-items:flex-start">
    <div>
      {ar('مزاج', 70, INK, '900', 1.32)}
      {lat('MAZAG', 14, C1, .42, 600, "margin-top:10px")}
    </div>
    <div style="text-align:left">
      {lat('CATALOG · 2027', 9.5, "rgba(28,26,23,.42)", .24)}
      {ar('المعادي، القاهرة', 12, "rgba(28,26,23,.5)", '400', 1.6, "margin-top:8px")}
    </div>
  </div>
  <div style="position:absolute;left:64px;right:64px;top:404px">
    {ar('كتالوج المنتجات', 62, INK, '900', 1.25)}
    {body('عشرة أصناف، أربع فئات. كل صنف بصورة مرسومة ووصف في سطر وسعر في مكان واحد. ويظل صحيحاً على صفحة فيها صنفان، أو صفحة فيها خمسة.', 15, "rgba(28,26,23,.6)", 1.9, "margin-top:20px;max-width:540px")}
  </div>
  <div style="position:absolute;left:64px;bottom:150px;width:376px;height:376px;background:{C1};display:flex;align-items:center;justify-content:center">
    <img src="{IMG}/01-mazag-cup-sq.png" style="width:376px;height:376px;object-fit:cover">
  </div>
  <div style="position:absolute;right:64px;bottom:150px;width:250px;text-align:left">
    {lat('10 ITEMS · 4 CATEGORIES', 9, "rgba(28,26,23,.4)", .2)}
    {ar('صفحتان داخليتان بالحجم الحقيقي', 13, "rgba(28,26,23,.55)", '400', 1.7, "margin-top:10px")}
    {ar('ثم صنف واحد بالحجم الكبير', 13, "rgba(28,26,23,.55)", '400', 1.7, "margin-top:2px")}
  </div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:96px;background:{INK};display:flex;align-items:center;justify-content:center">
    {ar('نموذج تجريبي — «مزاج» شركة متخيلة، وكل الأرقام والأسعار هنا للعرض فقط وليست بيانات حقيقية.', 12.5, "#F5ECDE", '400', 1.6)}
  </div>
""", n=1)

# ---------------------------------------------------------------- spread halves
def half_roomy(item, n, first=False):
    k, nm, ds, pr = item
    return f"""<div style="width:794px;height:1123px;background:{BG};position:relative">
  {head_band('JUICE', 'العصائر' if first else 'العصائر، تابع', n, 'صنفان في الصفحة: الصورة تأخذ نصف المساحة، والاسم والسعر على سطر واحد.' if first else '')}
  <div style="position:absolute;left:64px;right:64px;top:250px;display:flex;justify-content:center">
    <div style="width:520px;height:556px;background:rgba(255,255,255,.42);display:flex;align-items:center;justify-content:center">{plates.svg(k, 400)}</div>
  </div>
  <div style="position:absolute;left:64px;right:64px;top:848px">
    <div style="height:1px;background:rgba(28,26,23,.16)"></div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:22px">
      {ar(nm, 38, INK, '900', 1.25)}
      {price(pr, 28)}
    </div>
    {body(ds, 15, "rgba(28,26,23,.62)", 1.8, "margin-top:12px")}
  </div>
  {sample_foot(n)}
</div>"""

def half_packed(items, n, kicker="COFFEE · SANDWICH · SWEET", title="بقية الأصناف"):
    rows = ""
    for i, (k, nm, ds, pr) in enumerate(items):
        bl = "" if i == len(items) - 1 else "border-bottom:1px solid rgba(28,26,23,.12);"
        rows += f"""<div style="display:flex;align-items:center;gap:20px;padding:14px 0;{bl}">
        <div style="flex:0 0 auto;width:116px;height:116px;background:rgba(255,255,255,.42);display:flex;align-items:center;justify-content:center">{plates.svg(k,108)}</div>
        <div style="flex:1">
          {ar(nm, 18.5, INK, '800', 1.3)}
          {body(ds, 11.5, "rgba(28,26,23,.6)", 1.6, "margin-top:3px")}
        </div>
        <div style="flex:0 0 auto;width:84px">{price(pr, 16)}</div>
      </div>"""
    return f"""<div style="width:794px;height:1123px;background:{BG};position:relative">
  {head_band(kicker, title, n, 'خمسة أصناف في الصفحة بنفس النظام: نفس الصورة، ونفس موضع السعر.')}
  <div style="position:absolute;left:64px;right:64px;top:286px">{rows}</div>
  {sample_foot(n)}
</div>"""

def spread(right_half, left_half, n):
    return f"""<div class="page wide" style="background:#DED3C4">
  <div style="position:absolute;left:0;top:0;width:1588px;height:1123px;display:flex">
    {right_half}{left_half}
  </div>
  <div style="position:absolute;left:780px;top:0;width:28px;height:1123px;background:linear-gradient(90deg,rgba(28,26,23,.17),rgba(28,26,23,.03) 40%,rgba(28,26,23,.03) 60%,rgba(28,26,23,.17))"></div>
</div>"""

def p_spread_roomy():
    return spread(half_roomy(JUICE[0], 2, True), half_roomy(JUICE[1], 3), 2)

def p_spread_packed():
    return spread(half_packed(REST[0:5], 4, "COFFEE · SANDWICH", "القهوة والساندويتشات"),
                  half_packed(REST[5:6] + JUICE[0:4], 5, "SWEET · JUICE", "الحلويات والعصائر"), 3)

# ---------------------------------------------------------------- 4 product
def p_product():
    k, nm, ds, pr = REST[3]
    return page(f"""
  {head_band('PLATE', 'الصنف على الصفحة', 6, 'صنف واحد بالحجم الكبير، ليرى المشتري كيف تُرسم الصورة وما يحيط بها على الصفحة.')}
  <div style="position:absolute;left:64px;right:64px;top:290px;height:480px;background:rgba(255,255,255,.5);display:flex;align-items:center;justify-content:center">
    {plates.svg(k, 545)}
  </div>
  <div style="position:absolute;left:64px;right:64px;top:792px">
    <div style="height:1px;background:rgba(28,26,23,.16)"></div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:22px">
      {ar(nm, 40, INK, '900', 1.25)}
      {price(pr, 30)}
    </div>
    {body(ds, 15, "rgba(28,26,23,.62)", 1.8, "margin-top:12px")}
  </div>
  <div style="position:absolute;left:64px;right:64px;top:952px;display:flex;gap:34px">
    <div style="flex:1">{lat('DRAWING', 8.5, "rgba(28,26,23,.38)", .2)}{body('خط واحد، لون مسطح، ظل واحد أسفل اليمين، وخط أرضي واحد في كل الصور.', 11.5, "rgba(28,26,23,.55)", 1.7, "margin-top:6px")}</div>
    <div style="flex:1">{lat('PLACEMENT', 8.5, "rgba(28,26,23,.38)", .2)}{body('الصورة ١٢٠ مم على الصفحة، والاسم تحتها، والسعر في أسفل اليسار دائماً.', 11.5, "rgba(28,26,23,.55)", 1.7, "margin-top:6px")}</div>
    <div style="flex:1">{lat('SCALE', 8.5, "rgba(28,26,23,.38)", .2)}{body('نفس الرسم يعمل في الصفحة المزدحمة وفي الصفحة الفارغة، لأن نسبته محفوظة.', 11.5, "rgba(28,26,23,.55)", 1.7, "margin-top:6px")}</div>
  </div>
""", n=6)

# ---------------------------------------------------------------- 5 categories
def p_cats():
    cats = [("عصائر", "JUICE", "تُعصر عند الطلب.", "٤ من ١٢", "orange"),
            ("قهوة", "COFFEE", "تحميص محلي.", "٣ من ٩", "espresso"),
            ("ساندويتشات", "SANDWICH", "خبز بلدي، بعد الطلب.", "٢ من ٧", "haloumi"),
            ("حلويات", "SWEET", "تُخبز كل صباح.", "١ من ٦", "cookie")]
    tiles = "".join(f"""<div style="width:318px;background:rgba(255,255,255,.42);padding:26px 24px 22px;display:flex;gap:18px;align-items:center">
        <div style="flex:0 0 auto">{plates.svg(k,124)}</div>
        <div style="flex:1">
          {lat(en,8.5,"rgba(28,26,23,.42)",.2)}
          {ar(nm,20,INK,'800',1.3,"margin-top:6px")}
          {body(ds,12,"rgba(28,26,23,.6)",1.7,"margin-top:6px")}
          {ar(cnt,12.5,"rgba(28,26,23,.5)",'600',1.5,"margin-top:10px")}
        </div></div>""" for nm, en, ds, cnt, k in cats)
    return page(f"""
  {head_band('WHAT IS INSIDE', 'ما في الكتالوج', 7, 'أربع فئات، عشرة أصناف. الفئات تُفتح بها الصفحة، ثم يأتي كل صنف بصفحته أو في شبكة.')}
  <div style="position:absolute;left:64px;right:64px;top:318px;display:flex;flex-wrap:wrap;gap:30px">
    {tiles}
  </div>
  <div style="position:absolute;left:64px;right:64px;top:846px">
    {rule()}
    <div style="display:flex;justify-content:space-between;margin-top:16px">
      {body('الصور كلها مرسومة لا مصوّرة: اتجاه ضوء واحد، وظل واحد، وخط أرضي واحد. الصفحتان ٢ و٣ من الكتالوج هما الدليل.', 12.5, "rgba(28,26,23,.55)", 1.75, "max-width:470px")}
      {lat('DRAWN, NOT PHOTOGRAPHED', 8.5, "rgba(28,26,23,.35)", .2)}
    </div>
  </div>
""", n=7)

# ---------------------------------------------------------------- 6 order
def p_order():
    rows = [("عدد الصفحات", "٨ صفحات: ٦ A4 و٢ مساحة A3"), ("الأصناف", "١٠ أصناف في ٤ فئات"),
            ("الورق", "١٣٥ جرام مطفي"), ("الطباعة", "أربعة ألوان، وجهان"),
            ("الحد الأدنى", "٢٠ نسخة"), ("مدة التنفيذ", "٥ أيام عمل"),
            ("التحديث", "الأسعار تُراجع كل ٣ أشهر")]
    tr = "".join(f"""<div style="display:flex;justify-content:space-between;align-items:baseline;padding:13px 0;border-bottom:1px solid rgba(28,26,23,.12)">
        {ar(k,14,INK,'700',1.4)}{ar(v,14,"rgba(28,26,23,.65)",'400',1.4)}</div>""" for k, v in rows)
    return page(f"""
  {head_band('ORDER', 'الطلب والتحديث', 8, 'ما تحصل عليه، وكيف يُطلب، وكم يستغرق.')}
  <div style="position:absolute;left:64px;right:64px;top:318px">{tr}</div>
  <div style="position:absolute;left:64px;right:64px;top:790px;background:{INK};padding:30px 32px;display:flex;justify-content:space-between;align-items:center">
    <div>
      {lat('REORDER', 9, "rgba(245,236,222,.5)", .24)}
      {ar('إعادة الطلب بنفس الملف', 22, "#F5ECDE", '800', 1.4, "margin-top:8px")}
      {body('الملف يُحفظ لنا، فإعادة الطلب لا تحتاج تصميماً جديداً — تغيير الأسعار فقط.', 12.5, "rgba(245,236,222,.7)", 1.8, "margin-top:8px")}
    </div>
    <div style="text-align:left">{ar('٥ أيام', 34, "#F5ECDE", '900', 1.2)}</div>
  </div>
""", n=8)

def build():
    css = """
    @page{size:210mm 297mm;margin:0}
    @page wide{size:420mm 297mm;margin:0}
    *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    html,body{margin:0;padding:0;background:#F5ECDE}
    .page{position:relative;width:794px;height:1123px;overflow:hidden;page-break-after:always;break-after:page}
    .page.wide{page:wide;width:1588px;height:1123px;background:#DED3C4}
    .page:last-child{page-break-after:auto;break-after:auto}
    img{display:block}
    """
    pages = "".join([p_cover(), p_spread_roomy(), p_spread_packed(), p_product(), p_cats(), p_order()])
    html = ('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">'
            '<link rel="stylesheet" href="../fonts.css"><style>' + css + '</style></head><body>'
            + pages + '</body></html>')
    p = os.path.join("/workspace/seera-brand/html", "catalog-mazag.html")
    open(p, "w", encoding="utf-8").write(html)
    return p

if __name__ == "__main__":
    p = build()
    out = "/downloads/seera-brand/07-mazag-catalog-sample.pdf"
    cmd = ["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
           "--disable-dev-shm-usage", "--user-data-dir=/tmp/catprof1",
           "--no-pdf-header-footer", "--virtual-time-budget=9000",
           f"--print-to-pdf={out}", f"file://{os.path.abspath(p)}"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print("pdf:", os.path.exists(out), os.path.getsize(out) // 1024 if os.path.exists(out) else 0, "KB")
    if r.stderr.strip(): print(r.stderr[-300:])
