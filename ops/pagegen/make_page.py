#!/usr/bin/env python3
"""Build a one-page site for a shop from a small JSON file.

Usage: python3 ops/pagegen/make_page.py ops/pagegen/example.json

Reads:  {slug, name, tagline, phone, whatsapp, address, hours, about,
         items:[{name, price}], photos:[urls], theme: "green"|"amber"|"blue"}
Writes: clients/<slug>/index.html and clients/<slug>/qr.png
"""
import json, os, sys, html
import qrcode

BASE = "https://seera-deploy.vercel.app"

def e(s): return html.escape(str(s or ""), quote=True)

def build(cfg):
    slug = cfg["slug"]
    out = os.path.join("clients", slug)
    os.makedirs(out, exist_ok=True)
    url = f"{BASE}/clients/{slug}/"
    wa = (cfg.get("whatsapp") or "").lstrip("+").replace(" ", "")
    theme = cfg.get("theme", "green")
    colors = {"green": ("#0f6b57", "#0b3d33"), "amber": ("#a86412", "#4a2c07"), "blue": ("#1f5f8b", "#0d2f45")}[theme]
    items = cfg.get("items") or []
    photos = cfg.get("photos") or []
    qr_path = os.path.join(out, "qr.png")
    qrcode.make(url).save(qr_path)
    item_rows = "".join(
        f'<li><span>{e(i.get("name"))}</span><b>{e(i.get("price"))}</b></li>' for i in items
    ) or '<li><span>أضف أصنافك هنا</span><b>—</b></li>'
    photo_html = "".join(f'<img src="{e(p)}" alt="" loading="lazy">' for p in photos[:6])
    page = f"""<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(cfg.get('name'))} — {e(cfg.get('tagline'))}</title>
<meta name="description" content="{e(cfg.get('about'))[:150]}">
<style>
:root{{--brand:{colors[0]};--dark:{colors[1]}}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;background:#f7f8f7;color:#16211d;line-height:1.6}}
header{{background:linear-gradient(160deg,var(--dark),var(--brand));color:#fff;padding:38px 20px 30px;text-align:center}}
header h1{{margin:0 0 6px;font-size:28px}}
header p{{margin:0;opacity:.9;font-size:15px}}
.cta{{display:inline-block;margin-top:18px;background:#fff;color:var(--dark);padding:12px 22px;border-radius:999px;font-weight:700;text-decoration:none}}
main{{max-width:640px;margin:0 auto;padding:18px}}
section{{background:#fff;border-radius:16px;padding:18px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,.06)}}
h2{{font-size:18px;margin:0 0 12px;color:var(--dark)}}
ul{{list-style:none;padding:0;margin:0}}
li{{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #eef1ef;font-size:15px}}
li:last-child{{border:0}}
li b{{color:var(--brand)}}
.gallery{{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}}
.gallery img{{width:100%;height:130px;object-fit:cover;border-radius:12px}}
.qr{{display:flex;gap:16px;align-items:center}}
.qr img{{width:120px;height:120px;border-radius:10px}}
.qr small{{color:#5a6b64}}
footer{{text-align:center;color:#6b7a74;font-size:13px;padding:18px}}
a.tel{{color:var(--brand);font-weight:700;text-decoration:none}}
</style></head>
<body>
<header>
  <h1>{e(cfg.get('name'))}</h1>
  <p>{e(cfg.get('tagline'))}</p>
  <a class="cta" href="https://wa.me/{e(wa)}">احجز على واتساب</a>
</header>
<main>
  <section><h2>عن المكان</h2><p>{e(cfg.get('about'))}</p></section>
  <section><h2>الأسعار</h2><ul>{item_rows}</ul></section>
  <section><h2>صور</h2><div class="gallery">{photo_html}</div></section>
  <section><h2>الوصول والمواعيد</h2>
    <p>{e(cfg.get('address'))}<br>المواعيد: {e(cfg.get('hours'))}<br>
    تليفون: <a class="tel" href="tel:{e(cfg.get('phone'))}">{e(cfg.get('phone'))}</a></p>
  </section>
  <section class="qr"><img src="qr.png" alt="QR">
    <div><b>امسح الكود</b><br><small>افتح الصفحة على موبايلك واحفظها، أو اطبع الكود وحطه على الطربيزة.</small></div>
  </section>
</main>
<footer>صفحة من سيرة — {e(url)}</footer>
</body></html>
"""
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)
    return url

if __name__ == "__main__":
    cfg = json.load(open(sys.argv[1], encoding="utf-8"))
    print(build(cfg))
