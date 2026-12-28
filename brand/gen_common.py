# -*- coding: utf-8 -*-
import os
OUT = "/workspace/seera-brand/html"

P = {
 "mazag": dict(
   key="mazag", num="01", ar="مزاج", latin="MAZAG", desc="عصير طازة · قهوة مختصة", trade="juice bar / café",
   arfont="Cairo", arw="900", latfont="Inter", latw="600",
   ink="#1C1A17", c1="#C0562F", c2="#BE731E", bg="#F5ECDE", c3="#5E6B45",
   place="المعادي، القاهرة", tag="عصير طازة · قهوة مختصة",
 ),
 "bayad": dict(
   key="bayad", num="02", ar="بياض", latin="BAYAD", desc="طب وتجميل الأسنان", trade="dental clinic",
   arfont="Almarai", arw="800", latfont="Archivo", latw="600",
   ink="#0F3B3F", c1="#2C7A73", c2="#CFE3DC", bg="#F6F2EA", c3="#C08A3E",
   place="التجمع الخامس، القاهرة", tag="طب وتجميل الأسنان",
 ),
 "kheet": dict(
   key="kheet", num="03", ar="خيط", latin="KHEET", desc="أزياء نسائية", trade="women's clothing",
   arfont="Amiri", arw="700", latfont="Inter", latw="600",
   ink="#3A2233", c1="#B5655C", c2="#B08D57", bg="#F1EAE1", c3="#221A1F",
   place="الزمالك، القاهرة", tag="قطع مختارة",
 ),
 "zero": dict(
   key="zero", num="04", ar="زيرو", latin="ZERO", desc="قص شعر · دقن · حلاقة", trade="barbershop",
   arfont="Tajawal", arw="900", latfont="Bebas Neue", latw="400",
   ink="#121110", c1="#B5342A", c2="#EFEBE3", bg="#EFEBE3", c3="#6E7378",
   place="وسط البلد، القاهرة", tag="قص شعر · دقن · حلاقة",
 ),
}

GRAIN = ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'>"
         "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/>"
         "</filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")")

BASE = """
*{box-sizing:border-box;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
html,body{margin:0;padding:0;background:#000}
.board{position:relative;width:1600px;height:1200px;overflow:hidden;isolation:isolate}
.grain{position:absolute;inset:0;pointer-events:none;opacity:.05;background-image:%(grain)s;mix-blend-mode:multiply;z-index:60}
.vig{position:absolute;inset:0;pointer-events:none;z-index:59;
  background:radial-gradient(125%% 95%% at 50%% 42%%,rgba(0,0,0,0) 52%%,rgba(0,0,0,.10) 100%%)}
.lat{font-feature-settings:"kern" 1;unicode-bidi:isolate}
""" % {"grain": GRAIN}

def head(extra_css=""):
    return ('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">'
            '<link rel="stylesheet" href="../fonts.css"><style>' + BASE + extra_css + '</style></head><body>')

def write(name, html):
    p = os.path.join(OUT, name + ".html")
    open(p, "w", encoding="utf-8").write(html)
    return p
