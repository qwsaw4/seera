# -*- coding: utf-8 -*-
import subprocess, os
from gen_common import P, write
import gen_logos

IMG = "file:///tmp/prev"

BRANDS = [
 dict(k="mazag", num="01", arn="مزاج", latin="MAZAG", trade="عصير وقهوة", place="المعادي، القاهرة",
      pal=[("#F5ECDE","كريمي"),("#C0562F","طوبي"),("#E9A13B","كهرماني"),("#5E6B45","زيتوني"),("#1C1A17","حبري")],
      idea="حرف الميم علامةً وحدها، ولوحة مستوحاة من العصير الطازة والقهوة.",
      apps=[("01-mazag-sign","واجهة المحل"),("01-mazag-cup","الكوب"),("01-mazag-post","منشور انستجرام")]),
 dict(k="bayad", num="02", arn="بياض", latin="BAYAD", trade="عيادة أسنان", place="التجمع الخامس، القاهرة",
      pal=[("#F6F2EA","عاجي"),("#2C7A73","أخضر مزرق"),("#CFE3DC","نعناعي"),("#C08A3E","ذهبي"),("#0F3B3F","أخضر داكن")],
      idea="قوس الضرس مرسوم بخط واحد، وأخضر هادئ يطمئن قبل أي كلمة.",
      apps=[("02-bayad-door","مدخل العيادة"),("02-bayad-card","كرت المواعيد"),("02-bayad-phone","شاشة الحجز")]),
 dict(k="kheet", num="03", arn="خيط", latin="KHEET", trade="أزياء نسائية", place="الزمالك، القاهرة",
      pal=[("#F1EAE1","بيج"),("#D9A6A0","وردي"),("#B08D57","نحاسي"),("#221A1F","أسود بنفسجي"),("#3A2233","بنفسجي")],
      idea="خط عربي حرّ كالخيط، وبنفسجي دافئ لعلامة أزياء نسائية.",
      apps=[("03-kheet-shop","واجهة المحل"),("03-kheet-bag","شنطة الورق"),("03-kheet-post","منشور انستجرام")]),
 dict(k="zero", num="04", arn="زيرو", latin="ZERO", trade="حلاقة رجالي", place="وسط البلد، القاهرة",
      pal=[("#EFEBE3","عاجي"),("#B5342A","أحمر"),("#6E7378","رمادي"),("#121110","أسود")],
      idea="مشط حلاقة مبسّط وأحمر واحد على أسود: حِدّة بلا ضجيج.",
      apps=[("04-zero-shop","واجهة المحل"),("04-zero-receipt","قائمة الأسعار والفاتورة"),("04-zero-phone","شاشة الحجز")]),
]

def swatch(hexv, name):
    light = hexv.upper() in ("#F5ECDE","#F6F2EA","#F1EAE1","#EFEBE3","#CFE3DC")
    return (f'<div style="width:104px"><div style="width:104px;height:104px;background:{hexv};'
            f'border:1px solid rgba(20,18,16,{"0.10" if light else "0.06"})"></div>'
            f'<div style="font-family:Inter;font-size:11.5px;letter-spacing:.04em;color:#2A2622;margin-top:8px">{hexv.upper()}</div>'
            f'<div style="font-family:Cairo;font-size:13px;color:rgba(42,38,34,.55);margin-top:3px">{name}</div></div>')

def typeblock(d):
    return (f'<div style="display:flex;gap:34px;align-items:flex-end">'
            f'<div><div style="font-family:\'{d["arfont"]}\';font-weight:{d["arw"]};font-size:52px;color:#1C1A17;line-height:1">أ ب ت</div>'
            f'<div style="font-family:Inter;font-size:11.5px;letter-spacing:.06em;color:rgba(42,38,34,.55);margin-top:10px">'
            f'{d["arfont"].upper()} · {d["arw"]}</div></div>'
            f'<div><div style="font-family:\'{d["latfont"]}\';font-weight:{d["latw"]};font-size:44px;color:#1C1A17;line-height:1" dir="ltr">Aa Bb</div>'
            f'<div style="font-family:Inter;font-size:11.5px;letter-spacing:.06em;color:rgba(42,38,34,.55);margin-top:10px">'
            f'{d["latfont"].upper()}</div></div></div>')

def page_brand(b):
    d = P[b["k"]]
    sw = "".join(swatch(h, n) for h, n in b["pal"])
    apps = "".join(
        f'<div><img src="{IMG}/{f}.png" style="width:480px;height:360px;object-fit:cover;display:block;'
        f'box-shadow:0 10px 26px rgba(20,18,16,.14)">'
        f'<div style="font-family:Cairo;font-size:14px;color:rgba(42,38,34,.6);margin-top:12px">{cap}</div></div>'
        for f, cap in b["apps"])
    strip = (
        f'<div style="margin:40px 70px 0;height:300px;background:{d["ink"]};display:flex;align-items:center;'
        f'justify-content:center;gap:44px">'
        f'<div style="width:112px;height:112px;display:flex;align-items:center;justify-content:center">{gen_logos.mark(b["k"], "#F7F3EC", 112)}</div>'
        f'<div style="width:1px;height:96px;background:rgba(247,243,236,.28)"></div>'
        f'<div style="font-family:\'{d["arfont"]}\';font-weight:{d["arw"]};font-size:104px;color:#F7F3EC;line-height:1">{b["arn"]}</div>'
        f'<div style="width:1px;height:96px;background:rgba(247,243,236,.28)"></div>'
        f'<div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start">'
        f'<div style="font-family:\'{d["latfont"]}\';font-weight:{d["latw"]};font-size:26px;letter-spacing:.34em;color:#F7F3EC" dir="ltr">{b["latin"]}</div>'
        f'<div style="font-family:Cairo;font-size:20px;color:rgba(247,243,236,.7)">{b["trade"]}</div>'
        f'</div></div>')
    return f"""
<div class="page">
  <div style="padding:58px 70px 0">
    <div style="display:flex;justify-content:space-between;align-items:flex-start">
      <div>
        <div style="font-family:Inter;font-size:12px;letter-spacing:.22em;color:rgba(42,38,34,.45)" dir="ltr">{b['num']} / 04</div>
        <div style="font-family:'{d['arfont']}';font-weight:{d['arw']};font-size:104px;color:{d['ink']};line-height:1;margin-top:14px">{b['arn']}</div>
        <div style="font-family:'{d['latfont']}';font-weight:{d['latw']};font-size:22px;letter-spacing:.34em;color:{d['c1']};margin-top:16px" dir="ltr">{b['latin']}</div>
        <div style="font-family:Cairo;font-size:19px;color:rgba(42,38,34,.62);margin-top:14px">{b['trade']} · {b['place']}</div>
      </div>
      <div style="display:flex;gap:16px;margin-top:6px">{sw}</div>
      <div style="margin-top:6px">{typeblock(d)}</div>
    </div>
    <div style="height:1px;background:rgba(42,38,34,.14);margin:40px 0 34px"></div>
    <div style="display:flex;gap:30px">{apps}</div>
    <div style="display:flex;align-items:center;gap:14px;margin-top:36px">
      <div style="width:7px;height:7px;border-radius:50%;background:{d['c1']}"></div>
      <div style="font-family:Cairo;font-size:19px;color:rgba(42,38,34,.75)">{b['idea']}</div>
    </div>
  </div>
  {strip}
</div>"""

def page_cover():
    marks = "".join(
        f'<div style="display:flex;flex-direction:column;align-items:center;gap:18px">'
        f'<div style="height:150px;display:flex;align-items:center;justify-content:center">'
        f'<div style="font-family:\'{P[b["k"]]["arfont"]}\';font-weight:{P[b["k"]]["arw"]};font-size:86px;'
        f'color:{P[b["k"]]["ink"]};line-height:1">{b["arn"]}</div></div>'
        f'<div style="font-family:Inter;font-size:11px;letter-spacing:.24em;color:rgba(42,38,34,.5)" dir="ltr">{b["latin"]}</div>'
        f'<div style="font-family:Cairo;font-size:14px;color:rgba(42,38,34,.55)">{b["trade"]}</div></div>'
        for b in BRANDS)
    return f"""
<div class="page" style="background:#F7F3EC">
  <div style="padding:110px 90px 0;display:flex;flex-direction:column;height:100%">
    <div style="font-family:Inter;font-size:12px;letter-spacing:.28em;color:rgba(42,38,34,.45)" dir="ltr">LOGO &amp; VISUAL IDENTITY · PORTFOLIO 2027</div>
    <div style="font-family:Cairo;font-weight:900;font-size:96px;color:#1C1A17;line-height:1.15;margin-top:34px">أربع هويات بصرية</div>
    <div style="font-family:Cairo;font-size:26px;color:rgba(42,38,34,.6);margin-top:22px;line-height:1.6">
      لوجو، لوحة ألوان بخمس درجات، اقتران خطوط عربي ولاتيني،<br>وثلاثة تطبيقات مطبوعة ورقمية لكل علامة.</div>
    <div style="display:flex;justify-content:space-between;margin-top:120px">{marks}</div>
    <div style="margin-top:auto;padding-bottom:70px;display:flex;justify-content:space-between;align-items:flex-end">
      <div style="font-family:Cairo;font-size:16px;color:rgba(42,38,34,.5)">كل التطبيقات مصمّمة ومصوّرة رقمياً</div>
      <div style="font-family:Inter;font-size:11px;letter-spacing:.24em;color:rgba(42,38,34,.45)" dir="ltr">04 IDENTITIES</div>
    </div>
  </div>
</div>"""

def build():
    css = """
    @page{size:1600px 1200px;margin:0}
    *{box-sizing:border-box}
    html,body{margin:0;padding:0;background:#F7F3EC}
    .page{position:relative;width:1600px;height:1200px;background:#F7F3EC;overflow:hidden;page-break-after:always;break-after:page}
    .page:last-child{page-break-after:auto;break-after:auto}
    """
    html = ('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">'
            '<link rel="stylesheet" href="../fonts.css"><style>' + css + '</style></head><body>'
            + page_cover() + "".join(page_brand(b) for b in BRANDS) + '</body></html>')
    p = os.path.join("/workspace/seera-brand/html", "portfolio.html")
    open(p, "w", encoding="utf-8").write(html)
    return p

if __name__ == "__main__":
    p = build()
    out = "/downloads/seera-brand/portfolio-seera.pdf"
    cmd = ["google-chrome","--headless=new","--disable-gpu","--no-sandbox","--hide-scrollbars",
           "--disable-dev-shm-usage","--user-data-dir=/tmp/pcprof1",
           "--no-pdf-header-footer","--print-to-pdf-no-header",
           f"--print-to-pdf={out}", f"file://{os.path.abspath(p)}"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print("pdf exists:", os.path.exists(out), os.path.getsize(out)//1024 if os.path.exists(out) else 0, "KB")
    if r.stderr: print(r.stderr[-500:])
