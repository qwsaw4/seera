#!/usr/bin/env python3
"""سيرة (Seera) — static one-page personal site generator.

Usage:  python3 build.py clients/demo-dev.json dist/demo-dev
Every client site is one JSON file + this generator, so a delivery is
minutes of work and the output is plain static HTML that runs anywhere.
"""
import json, sys, html, pathlib

def e(s):
    return html.escape(str(s), quote=True)

def render(data):
    lang = data.get("lang", "ar")
    rtl = lang == "ar"
    d = "rtl" if rtl else "ltr"
    accent = data.get("accent", "#2563eb")
    name = e(data["name"])
    role = e(data.get("role", ""))
    tag = e(data.get("tagline", ""))
    loc = e(data.get("location", ""))
    c = data.get("contact", {}) or {}

    about = "".join(f"<p>{e(p)}</p>" for p in data.get("about", []))

    projects = ""
    for p in data.get("projects", []):
        tags = "".join(f'<span class="chip chip-s">{e(t)}</span>' for t in p.get("tags", []))
        link = p.get("link")
        link_html = f'<a class="card-link" href="{e(link)}" target="_blank" rel="noopener">{e(p.get("linkLabel", "زيارة"))} ←</a>' if link else ""
        projects += f"""<article class="card">
  <h3>{e(p.get("title",""))}</h3>
  <p>{e(p.get("desc",""))}</p>
  <div class="chips">{tags}</div>
  {link_html}
</article>"""

    skills = "".join(f'<span class="chip">{e(s)}</span>' for s in data.get("skills", []))

    tl = ""
    for t in data.get("timeline", []):
        tl += f"""<li>
  <span class="when">{e(t.get("when",""))}</span>
  <span class="what"><strong>{e(t.get("what",""))}</strong>{(' — ' + e(t.get("where"))) if t.get("where") else ''}</span>
</li>"""

    contact_bits = []
    if c.get("email"):
        contact_bits.append(f'<a class="btn" href="mailto:{e(c["email"])}">{e(c.get("emailLabel","راسلني"))}</a>')
    if c.get("linkedin"):
        contact_bits.append(f'<a class="btn btn-ghost" href="{e(c["linkedin"])}" target="_blank" rel="noopener">LinkedIn</a>')
    if c.get("github"):
        contact_bits.append(f'<a class="btn btn-ghost" href="{e(c["github"])}" target="_blank" rel="noopener">GitHub</a>')
    if c.get("whatsapp"):
        contact_bits.append(f'<a class="btn btn-ghost" href="https://wa.me/{e(c["whatsapp"])}" target="_blank" rel="noopener">WhatsApp</a>')

    badge = ""
    if data.get("demo"):
        badge = f'<a class="demo-badge" href="{e(data.get("badgeUrl","https://seera-deploy.vercel.app/"))}">{e(data.get("badgeText","نموذج تجريبي — سيرة"))}</a>'

    title = f'{data["name"]} — {data.get("role","")}'.strip(" —")
    return f"""<!doctype html>
<html lang="{lang}" dir="{d}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{tag}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{tag}">
<meta property="og:type" content="profile">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>{e(data['name'][0])}</text></svg>">
<style>
:root{{--ink:#0d1117;--muted:#5a6472;--line:#e7eaef;--soft:#f7f8fa;--accent:{accent};--radius:16px}}
*{{box-sizing:border-box}}
html{{scroll-behavior:smooth}}
body{{margin:0;background:#fff;color:var(--ink);
font-family:"Segoe UI","Noto Sans Arabic","Noto Kufi Arabic",Tahoma,system-ui,-apple-system,sans-serif;
line-height:1.8;-webkit-font-smoothing:antialiased}}
.wrap{{max-width:960px;margin:0 auto;padding:0 22px}}
a{{color:inherit}}
/* hero */
.hero{{position:relative;padding:76px 0 46px;overflow:hidden}}
.hero:before{{content:"";position:absolute;inset:-40% 30% 40% -20%;background:radial-gradient(closest-side,color-mix(in srgb,var(--accent) 14%,transparent),transparent);pointer-events:none}}
.kicker{{display:inline-block;font-size:13px;letter-spacing:.06em;color:var(--accent);font-weight:700;
background:color-mix(in srgb,var(--accent) 10%,#fff);border:1px solid color-mix(in srgb,var(--accent) 22%,#fff);
padding:6px 12px;border-radius:999px;margin-bottom:18px}}
h1{{font-size:clamp(34px,7vw,60px);line-height:1.15;margin:0 0 10px;letter-spacing:-.02em;font-weight:800}}
.role{{font-size:clamp(17px,2.6vw,22px);color:var(--accent);font-weight:700;margin:0 0 14px}}
.tag{{font-size:clamp(16px,2.4vw,19px);color:var(--muted);max-width:56ch;margin:0 0 26px}}
.cta{{display:flex;flex-wrap:wrap;gap:10px}}
.btn{{display:inline-flex;align-items:center;gap:8px;background:var(--ink);color:#fff;text-decoration:none;
padding:13px 22px;border-radius:12px;font-weight:700;font-size:15px;border:1px solid var(--ink);transition:.18s}}
.btn:hover{{transform:translateY(-1px);opacity:.92}}
.btn-ghost{{background:#fff;color:var(--ink);border-color:var(--line)}}
.meta{{margin-top:22px;color:var(--muted);font-size:14px;display:flex;gap:16px;flex-wrap:wrap}}
/* sections */
section{{padding:44px 0;border-top:1px solid var(--line)}}
h2{{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin:0 0 20px;font-weight:700}}
p{{margin:0 0 14px}}
.about{{font-size:17px;max-width:66ch}}
/* projects */
.grid{{display:grid;gap:16px;grid-template-columns:1fr}}
@media(min-width:720px){{.grid{{grid-template-columns:1fr 1fr}}}}
.card{{border:1px solid var(--line);border-radius:var(--radius);padding:22px;background:#fff;transition:.18s}}
.card:hover{{border-color:color-mix(in srgb,var(--accent) 40%,#fff);box-shadow:0 6px 24px rgba(13,17,23,.06)}}
.card h3{{margin:0 0 8px;font-size:18px}}
.card p{{color:var(--muted);font-size:15px;margin-bottom:14px}}
.chips{{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px}}
.chip{{font-size:13px;background:var(--soft);border:1px solid var(--line);border-radius:999px;padding:5px 12px;color:#2b3340}}
.chip-s{{font-size:12px;padding:3px 10px}}
.card-link{{font-size:14px;font-weight:700;color:var(--accent);text-decoration:none}}
/* timeline */
.tl{{list-style:none;margin:0;padding:0}}
.tl li{{display:grid;gap:4px;padding:14px 0;border-bottom:1px dashed var(--line)}}
@media(min-width:720px){{.tl li{{grid-template-columns:150px 1fr;align-items:baseline;gap:18px}}}}
.when{{color:var(--accent);font-weight:700;font-size:14px}}
.what{{font-size:16px}}
/* contact */
.contact{{background:var(--soft);border-radius:var(--radius);padding:30px;border:1px solid var(--line)}}
.contact h2{{color:var(--ink);letter-spacing:0;text-transform:none;font-size:24px;margin-bottom:8px}}
.contact p{{color:var(--muted)}}
footer{{padding:30px 0 60px;color:var(--muted);font-size:13px;text-align:center}}
.demo-badge{{position:fixed;inset-inline-start:14px;bottom:14px;background:#0d1117;color:#fff;text-decoration:none;
font-size:12px;padding:8px 13px;border-radius:999px;opacity:.9;z-index:9}}
@media print{{.demo-badge{{display:none}}}}
</style>
</head>
<body>
{badge}
<header class="hero"><div class="wrap">
  {f'<span class="kicker">{e(data["kicker"])}</span>' if data.get("kicker") else ''}
  <h1>{name}</h1>
  <p class="role">{role}</p>
  <p class="tag">{tag}</p>
  <div class="cta">{''.join(contact_bits)}</div>
  {f'<div class="meta"><span>{loc}</span></div>' if loc else ''}
</div></header>
<main class="wrap">
{ f'<section><h2>{"نبذة" if rtl else "About"}</h2><div class="about">{about}</div></section>' if about else '' }
{ f'<section><h2>{"شغل مختار" if rtl else "Selected work"}</h2><div class="grid">{projects}</div></section>' if projects else '' }
{ f'<section><h2>{"مهارات" if rtl else "Skills"}</h2><div class="chips">{skills}</div></section>' if skills else '' }
{ f'<section><h2>{"الخبرة والتعليم" if rtl else "Experience"}</h2><ul class="tl">{tl}</ul></section>' if tl else '' }
<section><div class="contact">
  <h2>{e(data.get("contactHeading","خلّينا نتكلم"))}</h2>
  <p>{e(data.get("contactNote",""))}</p>
  <div class="cta">{''.join(contact_bits)}</div>
</div></section>
</main>
<footer>© <span id="y"></span> {name}</footer>
<script>document.getElementById('y').textContent=new Date().getFullYear()</script>
</body></html>
"""

def main():
    src, out = sys.argv[1], sys.argv[2]
    data = json.loads(pathlib.Path(src).read_text(encoding="utf-8"))
    html_out = render(data)
    p = pathlib.Path(out)
    p.mkdir(parents=True, exist_ok=True)
    (p / "index.html").write_text(html_out, encoding="utf-8")
    print(f"built {out}/index.html  ({len(html_out)} bytes)  lang={data.get('lang','ar')}  projects={len(data.get('projects',[]))}")

if __name__ == "__main__":
    main()
