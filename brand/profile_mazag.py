# -*- coding: utf-8 -*-
"""بروفايل شركة — sample document on the mazag identity. A4, 8 pages, print."""
import os, subprocess
RLM = "\u200f"
from gen_common import P, write

d = P["mazag"]
INK, C1, C2, BG, C3 = d["ink"], d["c1"], d["c2"], d["bg"], d["c3"]
IMG = "file:///downloads/seera-brand"

AR = d["arfont"]; ARW = d["arw"]

def ar(t, s, c, w=None, lh=1.55, extra=""):
    return (f'<div style="font-family:\'{AR}\';font-weight:{w or ARW};font-size:{s}px;color:{c};'
            f'line-height:{lh};{extra}">{t}</div>')

def body(t, s=15.5, c="rgba(28,26,23,.72)", lh=1.95, extra=""):
    return (f'<div style="font-family:\'Cairo\';font-weight:400;font-size:{s}px;color:{c};'
            f'line-height:{lh};{extra}">{t}</div>')

def lat(t, s, c, ls=.22, w=600, extra=""):
    return (f'<div style="font-family:Inter;font-weight:{w};font-size:{s}px;letter-spacing:{ls}em;'
            f'color:{c};{extra}" dir="ltr">{t}</div>')

def rule(c="rgba(28,26,23,.14)", m="0"):
    return f'<div style="height:1px;background:{c};margin:{m}"></div>'

def sample_foot(n):
    return (f'<div style="position:absolute;left:64px;right:64px;bottom:34px;display:flex;'
            f'justify-content:space-between;align-items:center">'
            f'<div style="font-family:Cairo;font-size:10.5px;color:rgba(28,26,23,.42)">'
            f'نموذج تجريبي — الشركة والأرقام وهمية، أُعدّ لعرض شكل البروفايل فقط</div>'
            f'<div style="font-family:Inter;font-size:9.5px;letter-spacing:.2em;color:rgba(28,26,23,.32)" dir="ltr">'
            f'SAMPLE · {n:02d}</div></div>')

def head_band(kicker, title, n, sub=""):
    return f"""
  <div style="position:absolute;left:64px;right:64px;top:64px">
    <div style="display:flex;justify-content:space-between;align-items:baseline">
      {lat(kicker, 10, "rgba(28,26,23,.45)", .26)}
      {lat("MAZAG · COMPANY PROFILE", 9.5, "rgba(28,26,23,.3)", .22)}
    </div>
    <div style="height:1px;background:rgba(28,26,23,.16);margin-top:14px"></div>
    {ar(title, 40, INK, None, 1.2, "margin-top:26px")}
    {body(sub, 14.5, "rgba(28,26,23,.58)", 1.8, "margin-top:12px") if sub else ""}
  </div>"""

def page(inner, bg=BG, n=1, foot=True):
    f = sample_foot(n) if foot else ""
    return f'<div class="page" style="background:{bg}">{inner}{f}</div>'

# ---------------------------------------------------------------- 1 cover
def p_cover():
    return page(f"""
  <div style="position:absolute;inset:0;background:{BG}"></div>
  <div style="position:absolute;left:0;right:0;top:0;height:14px;background:{C1}"></div>
  <div style="position:absolute;left:64px;right:64px;top:96px;display:flex;justify-content:space-between;align-items:flex-start">
    <div>
      {ar('مزاج', 74, INK, '900', 1.32)}
      {lat('MAZAG', 15, C1, .42, 600, "margin-top:10px")}
      {body('عصير طازة · قهوة مختصة', 14, "rgba(28,26,23,.6)", 1.6)}
    </div>
    <div style="text-align:left">
      {lat('EST. 2019', 10, "rgba(28,26,23,.45)", .24)}
      {body('المعادي، القاهرة', 13, "rgba(28,26,23,.55)", 1.6)}
    </div>
  </div>

  <div style="position:absolute;left:64px;right:64px;top:392px">
    <div style="width:64px;height:4px;background:{C2}"></div>
    {ar('بروفايل الشركة', 88, INK, '900', 1.12, "margin-top:34px")}
    {body('من نحن، وما نقدمه، وكيف نعمل. وثيقة تعريف واحدة للعميل والشريك.', 18, "rgba(28,26,23,.62)", 1.85, "margin-top:22px;max-width:560px")}
  </div>

  <div style="position:absolute;left:64px;right:64px;top:720px;height:2px;background:rgba(28,26,23,.16)"></div>
  <div style="position:absolute;left:64px;right:64px;top:744px;display:flex;justify-content:space-between">
    <div>{body('إصدار ٢٠٢٧', 13, "rgba(28,26,23,.55)", 1.6)}{lat('VERSION 2027', 9.5, "rgba(28,26,23,.4)", .22, 600, "margin-top:8px")}</div>
    <div style="text-align:left">{body('ثمانِ صفحات', 13, "rgba(28,26,23,.55)", 1.6)}{lat('8 PAGES', 9.5, "rgba(28,26,23,.4)", .22, 600, "margin-top:8px")}</div>
  </div>

  <div style="position:absolute;left:64px;right:64px;bottom:92px;background:{INK};padding:22px 26px;display:flex;align-items:center;gap:16px">
    <div style="width:9px;height:9px;border-radius:50%;background:{C2};flex:none"></div>
    <div style="font-family:Cairo;font-size:13.5px;color:rgba(245,236,222,.86);line-height:1.7">
      نموذج تجريبي. «مزاج» شركة متخيّلة، وكل الأرقام والعناوين هنا للعرض فقط — ليست بيانات حقيقية.</div>
  </div>
""", bg=BG, n=1, foot=False)

# ---------------------------------------------------------------- 2 about
def p_about():
    return page(f"""
  {head_band('ABOUT US', 'من نحن', 2,
    'بدأت مزاج بعربية عصير واحدة على ناصية شارع ٩ في المعادي، وبقيت الفكرة نفسها: فاكهة تُعصر أمام العميل، وقهوة تُوزن وتُطحن في نفس المكان.')}
  <div style="position:absolute;left:64px;right:64px;top:286px;display:flex;gap:34px">
    <div style="flex:1">
      {body('في ٢٠١٩ كان لدينا ستة أصناف وثلاثة كراسي. اليوم لدينا أربعة وثلاثون صنفاً وثلاثة فروع، لكن القرارات الصغيرة لم تتغيّر: لا شراب مركّز، ولا سكر مخفي، ولا عصير معصور قبل ساعته.', 15.5)}
      {body('نشتري الفاكهة من سوق الفجر مرتين أسبوعياً، ونكتب تاريخ العصير على الكوب بخط اليد. ما لا يُشرب في اليوم يُسحب، حتى لو كان الطلب عالياً.', 15.5, "rgba(28,26,23,.72)", 1.95, "margin-top:16px")}
      <div style="margin-top:34px;display:flex;flex-direction:column;gap:18px">
        <div style="display:flex;gap:14px;align-items:flex-start">
          <div style="width:6px;height:6px;border-radius:50%;background:{C1};margin-top:11px;flex:none"></div>
          <div>{ar('طازة كل يوم', 17, INK, '700', 1.5)}{body('عصر عند الطلب، وتاريخ على الكوب.', 13.5, "rgba(28,26,23,.62)", 1.7)}</div>
        </div>
        <div style="display:flex;gap:14px;align-items:flex-start">
          <div style="width:6px;height:6px;border-radius:50%;background:{C1};margin-top:11px;flex:none"></div>
          <div>{ar('سعر واحد واضح', 17, INK, '700', 1.5)}{body('لا رسوم إضافية على الإضافات أو الحجم.', 13.5, "rgba(28,26,23,.62)", 1.7)}</div>
        </div>
        <div style="display:flex;gap:14px;align-items:flex-start">
          <div style="width:6px;height:6px;border-radius:50%;background:{C1};margin-top:11px;flex:none"></div>
          <div>{ar('قهوة مختصة', 17, INK, '700', 1.5)}{body('تحميص محلي، وتاريخ تحميص على الكيس.', 13.5, "rgba(28,26,23,.62)", 1.7)}</div>
        </div>
      </div>
    </div>
    <div style="width:296px;flex:none">
      <img src="{IMG}/01-mazag-cup-sq.png" style="width:296px;height:296px;object-fit:cover;display:block">
      {body('الكوب الورقي، مقاس ٤٠٠ مل.', 11.5, "rgba(28,26,23,.5)", 1.6, "margin-top:10px")}
      <div style="margin-top:26px;background:{INK};padding:20px 22px">
        {ar('٣٤', 44, "#F5ECDE", '900', 1)}
        {body('صنفاً على القائمة', 12.5, "rgba(245,236,222,.7)", 1.6)}
        <div style="height:1px;background:rgba(245,236,222,.22);margin:14px 0"></div>
        {ar('٣', 44, "#F5ECDE", '900', 1)}
        {body('فروع في القاهرة', 12.5, "rgba(245,236,222,.7)", 1.6)}
      </div>
    </div>
  </div>
""", n=2)

# ---------------------------------------------------------------- 3 offer
def p_offer():
    items = [
        ("عصائر طازة", "JUICE", "برتقال، مانجو، جوافة، ليمون بالنعناع، وخلطات الموسم. تُعصر عند الطلب في ٩٠ ثانية.", "١٢ صنفاً"),
        ("قهوة مختصة", "COFFEE", "إسبريسو، فلات وايت، V60، وقهوة مثلجة. تحميص محلي كل أسبوعين.", "٩ أصناف"),
        ("ساندويتشات", "SANDWICH", "جبن حلوم، أفوكادو، ودجاج مشوي على خبز بلدي. تُحضّر من ١١ صباحاً.", "٧ أصناف"),
        ("حلويات صغيرة", "SWEET", "بسبوسة بالقشطة، وكوكيز شوكولاتة، وكيك تمر بلا سكر مضاف.", "٦ أصناف"),
    ]
    cards = "".join(f"""
      <div style="width:calc(50% - 11px);background:#FBF5EA;border:1px solid rgba(28,26,23,.10);padding:26px 26px 24px">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          {ar(t, 23, INK, '800', 1.3)}
          {lat(k, 9, C1, .18, 600)}
        </div>
        {body(s, 13.5, "rgba(28,26,23,.66)", 1.85, "margin-top:12px")}
        <div style="height:1px;background:rgba(28,26,23,.12);margin:18px 0 12px"></div>
        <div style="font-family:Cairo;font-size:12px;color:{C3}">{c}</div>
      </div>""" for t, k, s, c in items)
    return page(f"""
  {head_band('WHAT WE DO', 'ما نقدمه', 3, 'أربع فئات فقط. القائمة تُراجع مرتين في السنة، ويُحذف أي صنف لا يُطلب في أسبوعين.')}
  <div style="position:absolute;left:64px;right:64px;top:318px;display:flex;flex-wrap:wrap;gap:22px">{cards}</div>
  <div style="position:absolute;left:64px;right:64px;top:838px;background:{C1};padding:24px 26px;display:flex;justify-content:space-between;align-items:center">
    <div style="font-family:Cairo;font-size:15px;color:#F7EDE2;line-height:1.7;max-width:520px">
      كل صنف يُسعّر على أساس تكلفة المواد فقط، ثم يُضاف هامش ثابت ٦٥٪ — لا تسعير حسب الطلب.</div>
    {ar('٦٥٪', 40, "#F7EDE2", '900', 1)}
  </div>
""", n=3)

# ---------------------------------------------------------------- 4 menu
def p_menu():
    rows = [
        ("برتقال طازة", "عصير", "٢٥"),
        ("مانجو باللبن", "عصير", "٣٥"),
        ("ليمون بالنعناع", "عصير", "٢٥"),
        ("خلطة الموسم", "عصير", "٤٠"),
        ("إسبريسو مزدوج", "قهوة", "٣٠"),
        ("فلات وايت", "قهوة", "٤٥"),
        ("V60 إثيوبيا", "قهوة", "٦٠"),
        ("حلوم وأفوكادو", "ساندويتش", "٧٥"),
        ("دجاج مشوي", "ساندويتش", "٨٥"),
        ("كوكيز شوكولاتة", "حلويات", "٣٠"),
    ]
    trs = "".join(f"""
      <div style="display:flex;align-items:center;padding:9px 0;border-bottom:1px solid rgba(28,26,23,.10)">
        <div style="flex:1">{ar(n, 17, INK, '700', 1.4)}</div>
        <div style="width:110px;text-align:center"><span style="font-family:Cairo;font-size:11.5px;color:{C3};background:rgba(94,107,69,.10);padding:4px 10px;border-radius:2px">{k}</span></div>
        <div style="width:104px;text-align:left;white-space:nowrap"><span style="font-family:'{AR}';font-weight:800;font-size:18px;color:{INK}">{p}</span><span style="font-family:Cairo;font-size:11px;color:rgba(28,26,23,.5)"> ج.م</span></div>
      </div>""" for n, k, p in rows)
    return page(f"""
  {head_band('SELECTED MENU', 'القائمة المختارة', 4, 'عشرة أصناف من أصل أربعة وثلاثين. الأسعار بالجنيه المصري وتشمل الضريبة.')}
  <div style="position:absolute;left:64px;right:64px;top:352px">{trs}</div>
  <div style="position:absolute;left:64px;right:64px;bottom:96px;display:flex;gap:16px">
    <div style="flex:1;border:1px dashed rgba(28,26,23,.24);padding:16px 18px">
      {body('الإضافات: زنجبيل، نعناع، عسل، بروتين — ٥ ج.م للواحدة.', 13, "rgba(28,26,23,.66)", 1.7)}
    </div>
    <div style="flex:1;border:1px dashed rgba(28,26,23,.24);padding:16px 18px">
      {body('اللبن النباتي بديل متاح في القهوة كلها بلا فرق سعر.', 13, "rgba(28,26,23,.66)", 1.7)}
    </div>
  </div>
""", n=4)

# ---------------------------------------------------------------- 5 in place
def p_place():
    return page(f"""
  {head_band('IN PLACE', 'الهوية في المكان', 5, 'اللوحة الخارجية والمنشور. الكوب يتبع نفس القاعدة: طبعة واحدة بلون واحد، ولا تُطبع العلامة على الغطاء.')}
  <div style="position:absolute;left:64px;right:64px;top:318px;display:flex;gap:18px">
    <img src="{IMG}/01-mazag-sign.png" style="width:calc(58% - 9px);height:444px;object-fit:cover;display:block">
    <img src="{IMG}/01-mazag-post.png" style="width:calc(42% - 9px);height:444px;object-fit:cover;display:block">
  </div>
  <div style="position:absolute;left:64px;right:64px;top:786px;display:flex;gap:34px">
    <div style="width:calc(58% - 17px)">
      {ar('لوحة الواجهة', 18, INK, '800', 1.4)}
      {body('الطوبي على الحديد المطفي، والكريمي للكلمة. تُصنع اللوحة عند مقاس ٣٢٠ × ٩٠ سم، وتُضاء من الخلف بلا إطار.', 13.5, "rgba(28,26,23,.66)", 1.85, "margin-top:8px")}
    </div>
    <div style="width:calc(42% - 17px)">
      {ar('المنشور', 18, INK, '800', 1.4)}
      {body('مقاس ١٠٨٠ × ١٣٥٠. العلامة أعلى اليمين دائماً، والمساحة السفلية تُترك للصورة.', 13.5, "rgba(28,26,23,.66)", 1.85, "margin-top:8px")}
    </div>
  </div>
""", n=5)

# ---------------------------------------------------------------- 6 numbers
def p_numbers():
    stats = [("٣", "فروع"), ("٣٤", "صنفاً"), ("١٢", "موظفاً"), ("٦", "سنوات")]
    cells = "".join(f"""
      <div style="width:calc(50% - 12px);background:{INK};padding:30px 28px">
        {ar(v, 64, "#F5ECDE", '900', 1)}
        {body(l, 13.5, "rgba(245,236,222,.66)", 1.6, "margin-top:6px")}
      </div>""" for v, l in stats)
    return page(f"""
  {head_band('BY THE NUMBERS', 'أرقام', 6, 'أرقام آخر سنة مالية. تُراجع كل يناير وتُنشر في هذا الملف.')}
  <div style="position:absolute;left:64px;right:64px;top:380px;display:flex;flex-wrap:wrap;gap:24px">{cells}</div>
  <div style="position:absolute;left:64px;right:64px;top:700px">
    {rule()}
    <div style="display:flex;gap:34px;margin-top:26px">
      <div style="flex:1">
        {ar('متوسط وقت التحضير', 15, INK, '700', 1.4)}
        {body('٤ دقائق و١٠ ثوانٍ من الطلب إلى التسليم، في ساعات الذروة.', 13.5, "rgba(28,26,23,.66)", 1.85, "margin-top:6px")}
      </div>
      <div style="flex:1">
        {ar('نسبة إعادة الطلب', 15, INK, '700', 1.4)}
        {body('٥٨٪ من العملاء يعودون خلال أسبوعين.', 13.5, "rgba(28,26,23,.66)", 1.85, "margin-top:6px")}
      </div>
      <div style="flex:1">
        {ar('هدر يومي', 15, INK, '700', 1.4)}
        {body('أقل من ٣٪ من الفاكهة المشتراة، بعد سحب العصير غير المباع.', 13.5, "rgba(28,26,23,.66)", 1.85, "margin-top:6px")}
      </div>
    </div>
    <div style="margin-top:34px;border-right:3px solid {C2};padding:6px 18px 6px 0">
      {body('هذه الأرقام جزء من نموذج العرض ولا تمثّل شركة حقيقية.', 12.5, "rgba(28,26,23,.5)", 1.7)}
    </div>
  </div>
""", n=6)

# ---------------------------------------------------------------- 7 how we work
def p_work():
    steps = [
        ("١", "نختار الفاكهة", "سوق الفجر، مرتين أسبوعياً، بكميات محسوبة على مبيعات الأسبوع السابق."),
        ("٢", "نعصر عند الطلب", "لا عصير معصور مسبقاً. ما يتبقى آخر اليوم يُسحب ويُسجّل."),
        ("٣", "نوزن القهوة", "كل جرعة تُوزن على ميزان رقمي، والطحن يُعاير كل صباح."),
        ("٤", "نسلّم في ٤ دقائق", "الطلب يمر على شاشة واحدة، والوقت يُقاس من الدفع لا من الاستلام."),
    ]
    rows = "".join(f"""
      <div style="display:flex;gap:22px;padding:22px 0;border-bottom:1px solid rgba(28,26,23,.10)">
        <div style="width:44px;flex:none">{ar(n, 30, C2, '900', 1)}</div>
        <div style="width:190px;flex:none">{ar(t, 18, INK, '800', 1.5)}</div>
        <div style="flex:1">{body(s, 13.5, "rgba(28,26,23,.66)", 1.85)}</div>
      </div>""" for n, t, s in steps)
    return page(f"""
  {head_band('HOW WE WORK', 'كيف نعمل', 7, 'أربع خطوات ثابتة في كل فرع، مكتوبة على حائط المطبخ لا في دليل داخلي.')}
  <div style="position:absolute;left:64px;right:64px;top:376px">{rows}</div>
  <div style="position:absolute;left:64px;right:64px;top:820px;background:rgba(192,86,47,.10);border:1px solid rgba(192,86,47,.24);padding:22px 24px">
    {ar('التوصيل', 18, INK, '800', 1.4)}
    {body('متاح من الفرعين الرئيسيين عبر تطبيقات التوصيل، ومن ١٠ صباحاً إلى ١١ مساءً. الطلبات الكبيرة (أكثر من ١٠ أكواب) تُطلب قبل يوم.', 13.5, "rgba(28,26,23,.7)", 1.85, "margin-top:6px")}
  </div>
""", n=7)

# ---------------------------------------------------------------- 8 contact
def p_contact():
    return page(f"""
  <div style="position:absolute;inset:0;background:{INK}"></div>
  <div style="position:absolute;left:64px;right:64px;top:96px">
    {lat('CONTACT', 10, "rgba(245,236,222,.45)", .26)}
    <div style="height:1px;background:rgba(245,236,222,.18);margin-top:14px"></div>
    {ar('تواصل معنا', 62, "#F5ECDE", '900', 1.15, "margin-top:34px")}
  </div>
  <div style="position:absolute;left:64px;right:64px;top:340px;display:flex;gap:40px">
    <div style="flex:1">
      {body('العنوان', 12.5, "rgba(245,236,222,.5)", 1.6)}
      {ar('شارع ' + RLM + '٩' + RLM + '، المعادي', 22, "#F5ECDE", '700', 1.5, "margin-top:6px")}
      {ar('القاهرة، مصر', 16, "rgba(245,236,222,.7)", '400', 1.6, "margin-top:2px")}
      <div style="height:1px;background:rgba(245,236,222,.18);margin:26px 0"></div>
      {body('الهاتف', 12.5, "rgba(245,236,222,.5)", 1.6)}
      <div dir="ltr" style="font-family:Cairo;font-size:22px;color:#F5ECDE;font-weight:700;line-height:1.5;margin-top:6px;text-align:right;unicode-bidi:isolate">010 2233 4455</div>
      <div style="height:1px;background:rgba(245,236,222,.18);margin:26px 0"></div>
      {body('المواعيد', 12.5, "rgba(245,236,222,.5)", 1.6)}
      {ar('يومياً من ٨ ص إلى ١٢ م', 22, "#F5ECDE", '700', 1.5, "margin-top:6px")}
    </div>
    <div style="flex:1">
      {body('الفروع', 12.5, "rgba(245,236,222,.5)", 1.6)}
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:14px">
        <div style="display:flex;justify-content:space-between;border-bottom:1px solid rgba(245,236,222,.14);padding-bottom:12px">
          {ar('المعادي', 17, "#F5ECDE", '700', 1.4)}{ar('الفرع الرئيسي', 12.5, "rgba(245,236,222,.55)", '400', 1.4)}</div>
        <div style="display:flex;justify-content:space-between;border-bottom:1px solid rgba(245,236,222,.14);padding-bottom:12px">
          {ar('الزمالك', 17, "#F5ECDE", '700', 1.4)}{ar('فرع', 12.5, "rgba(245,236,222,.55)", '400', 1.4)}</div>
        <div style="display:flex;justify-content:space-between;border-bottom:1px solid rgba(245,236,222,.14);padding-bottom:12px">
          {ar('التجمع الخامس', 17, "#F5ECDE", '700', 1.4)}{ar('فرع', 12.5, "rgba(245,236,222,.55)", '400', 1.4)}</div>
      </div>
      <div style="margin-top:34px">
        {body('البريد', 12.5, "rgba(245,236,222,.5)", 1.6)}
        {ar('hello@mazag.example', 17, "#F5ECDE", '700', 1.5, "margin-top:6px;direction:ltr;text-align:right")}
      </div>
    </div>
  </div>
  <div style="position:absolute;left:64px;right:64px;bottom:96px;display:flex;justify-content:space-between;align-items:flex-end">
    <div>
      {ar('مزاج', 44, "#F5ECDE", '900', 1)}
      {lat('MAZAG', 11, "rgba(245,236,222,.5)", .4, 600, "margin-top:10px")}
    </div>
    <div style="font-family:Cairo;font-size:11.5px;color:rgba(245,236,222,.45);text-align:left;line-height:1.7;max-width:320px">
      نموذج تجريبي أُعدّ لعرض شكل بروفايل الشركة. العنوان والهاتف والبريد وهمية.</div>
  </div>
""", bg=INK, n=8, foot=False)

def build():
    css = """
    @page{size:210mm 297mm;margin:0}
    *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    html,body{margin:0;padding:0;background:#F5ECDE}
    .page{position:relative;width:794px;height:1123px;overflow:hidden;page-break-after:always;break-after:page}
    .page:last-child{page-break-after:auto;break-after:auto}
    img{display:block}
    """
    pages = "".join([p_cover(), p_about(), p_offer(), p_menu(), p_place(), p_numbers(), p_work(), p_contact()])
    html = ('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">'
            '<link rel="stylesheet" href="../fonts.css"><style>' + css + '</style></head><body>'
            + pages + '</body></html>')
    p = os.path.join("/workspace/seera-brand/html", "profile-mazag.html")
    open(p, "w", encoding="utf-8").write(html)
    return p

if __name__ == "__main__":
    p = build()
    out = "/downloads/seera-brand/06-mazag-profile-sample.pdf"
    cmd = ["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
           "--disable-dev-shm-usage", "--user-data-dir=/tmp/pfprof1",
           "--no-pdf-header-footer", "--virtual-time-budget=9000",
           f"--print-to-pdf={out}", f"file://{os.path.abspath(p)}"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print("pdf:", os.path.exists(out), os.path.getsize(out) // 1024 if os.path.exists(out) else 0, "KB")
    if r.stderr.strip(): print(r.stderr[-400:])
