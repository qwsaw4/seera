/* One-page shop site generator.
   Input:  shops/<slug>/shop.json  (+ photos next to it)
   Output: sites/<slug>/index.html (+ copied photos)
   Usage:  node tools/shopgen.js <slug> | node tools/shopgen.js --all
   The page is a pitch sample: noindex, unlisted, and it carries a visible demo line
   until the owner buys, at which point `"sample": false` removes the line and the QR caption. */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SHOPS = path.join(ROOT, 'shops');
const OUT = path.join(ROOT, 'sites');
const BASE = 'https://seera-deploy.vercel.app/sites/';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = (n) => {
  const v = Number(n);
  if (!isFinite(v)) return '';
  return v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

function page(shop) {
  const accent = shop.color || '#0f766e';
  const sample = shop.sample !== false;
  const url = BASE + shop.slug + '/';
  const wa = shop.whatsapp ? 'https://wa.me/' + String(shop.whatsapp).replace(/\D/g, '') : '';
  const tel = shop.phone ? 'tel:' + String(shop.phone).replace(/\s/g, '') : '';
  const maps = shop.maps === '' ? '' : (shop.maps || (shop.address ? 'https://maps.google.com/?q=' + encodeURIComponent(shop.address) : ''));
  const sections = (shop.sections || []).map((sec) => `
    <section class="sec">
      <h2>${esc(sec.title)}</h2>
      ${sec.note ? `<p class="sec-note">${esc(sec.note)}</p>` : ''}
      ${(sec.items || []).every((i) => i.plain) ? `<ul class="feats">${sec.items.map((i) => `<li>${esc(i.name)}</li>`).join('')}</ul>` : `<ul class="items">
        ${(sec.items || []).map((it) => {
          const cur = esc(shop.currency || 'ج.م');
          if (it.variants && it.variants.length) {
            return `<li class="has-vars">
            <div class="it-main"><span class="it-name">${esc(it.name)}</span>${it.note ? `<span class="it-note">${esc(it.note)}</span>` : ''}</div>
            <div class="vars">${it.variants.map((v) => `<span class="var"><span class="var-l">${esc(v.label)}</span><b>${money(v.price)}</b><span class="cur">${cur}</span></span>`).join('')}</div>
          </li>`;
          }
          return `<li${it.img ? ' class="with-thumb"' : ''}>
          ${it.img ? `<img class="thumb" src="${esc(it.img)}" alt="${esc(it.name)}" loading="lazy" />` : ''}
          <div class="it-main"><span class="it-name">${esc(it.name)}${it.badge ? ` <span class="tag">${esc(it.badge)}</span>` : ''}</span>${(it.note || it.unit) ? `<span class="it-note">${esc(it.note || '')}${it.note && it.unit ? ' · ' : ''}${it.unit ? esc(it.unit) : ''}</span>` : ''}</div>
          <div class="it-price">${it.price == null ? '<span class="ask">اسأل</span>' : `${money(it.price)}<span class="cur">${cur}</span>`}</div>
        </li>`;
        }).join('')}
      </ul>`}
    </section>`).join('');
  const photos = (shop.photos || []).filter((p) => p !== shop.cover);
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="robots" content="${sample ? 'noindex,nofollow' : 'index,follow'}" />
<title>${esc(shop.name)}${shop.trade ? ' — ' + esc(shop.trade) : ''}</title>
<meta name="description" content="${esc(shop.tagline || shop.name)}" />
<meta property="og:title" content="${esc(shop.name)}" />
<meta property="og:description" content="${esc(shop.tagline || '')}" />
<meta property="og:type" content="website" />
<link rel="stylesheet" href="page.css" />
<style>:root{--accent:${esc(accent)}}</style>
</head>
<body>
${sample ? `<div class="sample-bar">${shop.demo ? `صفحة مثال من سيرة — الاسم والأسعار هنا أمثلة، والصور والأسعار بتتبدّل بتاعتك` : `عرض تجريبي من سيرة — الصفحة دي معروضة على صاحب ${esc(shop.name)}، مش موقعهم الرسمي`}</div>` : ''}
<header class="hero${shop.cover ? ' with-photo' : ''}"${shop.cover ? ` style="background-image:linear-gradient(180deg,rgba(6,12,18,.45),rgba(6,12,18,.88)),url('${esc(shop.cover)}')"` : ''}>
  <div class="hero-in">
    <div class="badge">${esc(shop.trade || '')}</div>
    <h1>${esc(shop.name)}</h1>
    ${shop.tagline ? `<p class="tag">${esc(shop.tagline)}</p>` : ''}
    ${shop.hours ? `<p class="hours">${esc(shop.hours)}</p>` : ''}
  </div>
</header>

<div class="actions">
  ${wa ? `<a class="act primary" href="${esc(wa)}">اطلب على واتساب</a>` : ''}
  ${tel ? `<a class="act" href="${esc(tel)}">اتصل</a>` : ''}
  ${maps ? `<a class="act" href="${esc(maps)}">الوصول لنا</a>` : ''}
</div>

<main>
  ${shop.delivery ? `<p class="delivery">${esc(shop.delivery)}</p>` : ''}
  ${sections}
  ${photos.length ? `<section class="sec"><h2>من المكان</h2><div class="strip">${photos.map((p) => `<img src="${esc(p)}" alt="${esc(shop.name)}" loading="lazy" />`).join('')}</div></section>` : ''}
  <section class="sec contact">
    <h2>العنوان</h2>
    ${shop.address ? `<p>${esc(shop.address)}</p>` : ''}
    ${shop.hours ? `<p class="muted">${esc(shop.hours)}</p>` : ''}
    ${shop.phone ? `<p class="muted" dir="ltr">${esc(shop.phone)}</p>` : ''}
  </section>
</main>

<footer>
  ${sample ? `<div class="qr" id="qrwrap"><div id="qrbox" class="qr-code"></div><div class="qr-cap">امسح الكود تفتح الصفحة<br/><span dir="ltr">${esc(url)}</span></div></div>` : ''}
  <div class="foot-note">${sample ? 'صفحة من سيرة' : esc(shop.name)}</div>
</footer>
${(wa || tel || maps) ? `<div class="dock">${wa ? `<a class="act primary" href="${esc(wa)}">اطلب على واتساب</a>` : ''}${tel ? `<a class="act" href="${esc(tel)}">اتصل</a>` : ''}${maps ? `<a class="act" href="${esc(maps)}">الوصول</a>` : ''}</div>` : ''}
${sample ? `<script src="qrcode.min.js"></script><script>(function(){try{var q=qrcode(0,'M');q.addData(${JSON.stringify(url)});q.make();document.getElementById('qrbox').innerHTML=q.createSvgTag({cellSize:3,margin:2});}catch(e){var w=document.getElementById('qrwrap');if(w)w.style.display='none';}})();</script>` : ''}
</body>
</html>`;
}

const CSS = `@font-face{font-family:'Cairo';font-style:normal;font-weight:400;font-display:swap;src:url('fonts/cairo-400-0.woff2') format('woff2')}
@font-face{font-family:'Cairo';font-style:normal;font-weight:700;font-display:swap;src:url('fonts/cairo-700-6.woff2') format('woff2')}
@font-face{font-family:'Cairo';font-style:normal;font-weight:800;font-display:swap;src:url('fonts/cairo-800-10.woff2') format('woff2')}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:'Cairo',system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;color:#141a1f;background:#fbfbfa;line-height:1.6}
.sample-bar{background:#111;color:#fff;font-size:12px;text-align:center;padding:8px 12px}
.hero{background:var(--accent);color:#fff;background-size:cover;background-position:center;padding:34px 18px 26px}
.hero.with-photo{background-image:linear-gradient(180deg,rgba(8,14,20,.35),rgba(8,14,20,.82))}
.hero.with-photo h1,.hero.with-photo .tag,.hero.with-photo .hours,.hero.with-photo .badge{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}
.hero-in{max-width:680px;margin:0 auto}
.badge{display:inline-block;font-size:12px;border:1px solid rgba(255,255,255,.6);border-radius:4px;padding:1px 8px;margin-bottom:8px}
.hero h1{margin:0;font-size:28px;font-weight:800;letter-spacing:-.4px}
.tag{margin:6px 0 0;font-size:15px;opacity:.95}
.hours{margin:6px 0 0;font-size:13px;opacity:.85}
.actions{display:flex;gap:8px;max-width:680px;margin:-16px auto 0;padding:0 18px;flex-wrap:wrap;position:relative;z-index:2}
.act{flex:1 1 140px;text-align:center;text-decoration:none;font-weight:700;font-size:15px;padding:12px 10px;border-radius:6px;border:1px solid #e2e5ea;background:#fff;color:#141a1f}
.act.primary{background:var(--accent);border-color:var(--accent);color:#fff}
main{max-width:680px;margin:0 auto;padding:18px}
.delivery{margin:0 0 14px;font-size:13px;color:#4b5f72;background:#f0f3f8;border:1px solid #e2e5ea;border-radius:6px;padding:8px 10px}
.sec{margin:0 0 22px}
.sec h2{font-size:15px;font-weight:700;margin:0 0 8px;padding-bottom:6px;border-bottom:2px solid var(--accent)}
.sec-note{margin:0 0 8px;font-size:13px;color:#6b7b8c}
.items{list-style:none;margin:0;padding:0;border:1px solid #e2e5ea;border-radius:6px;background:#fff;overflow:hidden}
.items li{display:flex;align-items:baseline;gap:10px;justify-content:space-between;padding:10px 12px;border-bottom:1px solid #eef1f4}
.items li:last-child{border-bottom:0}
.it-name{font-weight:600;font-size:15px}
.it-note{display:block;font-size:12px;color:#6b7b8c;font-weight:400}
.it-price{font-weight:700;font-size:16px;font-variant-numeric:tabular-nums;white-space:nowrap}
.it-price .cur{font-size:12px;font-weight:600;margin-inline-start:3px;color:#4b5f72}
li.with-thumb{align-items:center}
.thumb{width:44px;height:44px;object-fit:contain;border:1px solid #eef1f4;border-radius:4px;background:#fff;flex:0 0 auto}
.tag{display:inline-block;font-size:11px;font-weight:700;color:#fff;background:var(--accent);border-radius:3px;padding:0 5px;margin-inline-start:6px;vertical-align:middle}
.feats{list-style:none;margin:0;padding:0;border:1px solid #e2e5ea;border-radius:6px;background:#fff}
.feats li{padding:10px 12px;border-bottom:1px solid #eef1f4;font-weight:600;font-size:15px}
.feats li:last-child{border-bottom:0}
.feats li::before{content:'✓';color:var(--accent);font-weight:800;margin-inline-end:8px}
.ask{font-size:13px;color:#6b7b8c;font-weight:600}
.strip{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.strip img{width:100%;height:96px;object-fit:cover;border-radius:6px;border:1px solid #e2e5ea}
.contact p{margin:0 0 4px;font-size:14px}
.muted{color:#6b7b8c;font-size:13px}
@media(max-width:719px){body{padding-bottom:110px}footer{padding-bottom:150px}.actions{display:none}.dock{position:fixed;inset-inline:0;bottom:0;display:flex;gap:8px;padding:10px 14px;background:#fff;border-top:1px solid #e2e5ea;z-index:9}.dock .act{flex:1;padding:13px 8px}.dock .act.primary{flex:2}}
.vars{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
.var{display:inline-flex;align-items:baseline;gap:3px;border:1px solid #e2e5ea;border-radius:4px;padding:2px 8px;font-size:13px;background:#fbfcfe}
.var-l{color:#4b5f72;font-size:12px}
.var b{font-variant-numeric:tabular-nums}
li.has-vars{flex-wrap:wrap}
footer{max-width:680px;margin:0 auto;padding:10px 18px 30px;border-top:1px solid #e2e5ea}
.qr{display:flex;gap:10px;align-items:center;margin:10px 0}
.qr-code{width:120px;height:120px;flex:0 0 auto}.qr-code svg{width:120px;height:120px;display:block;border:1px solid #e2e5ea;border-radius:4px;background:#fff}
.qr-cap{font-size:12px;color:#4b5f72;line-height:1.5}
.foot-note{font-size:12px;color:#8a97a4;margin-top:8px}
@media(min-width:720px){.hero{padding:54px 18px 40px}.hero h1{font-size:36px}.items li{padding:12px 14px}.strip img{height:130px}}`;

function build(slug) {
  const dir = path.join(SHOPS, slug);
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'shop.json'), 'utf8'));
  cfg.slug = cfg.slug || slug;
  const outDir = path.join(OUT, cfg.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), page(cfg));
  fs.writeFileSync(path.join(outDir, 'page.css'), CSS);
  const fontDir = path.join(outDir, 'fonts');
  fs.mkdirSync(fontDir, { recursive: true });
  for (const f of fs.readdirSync(path.join(ROOT, 'assets', 'fonts')).filter((f) => /^cairo-(400|700|800)-\d+\.woff2$/.test(f))) {
    fs.copyFileSync(path.join(ROOT, 'assets', 'fonts', f), path.join(fontDir, f));
  }
  if (cfg.sample !== false) fs.copyFileSync(path.join(ROOT, 'assets', 'vendor', 'qrcode.min.js'), path.join(outDir, 'qrcode.min.js'));
  const itemImgs = (cfg.sections || []).flatMap((sec) => (sec.items || []).map((i) => i.img).filter(Boolean));
  for (const p of [...(cfg.photos || []), ...itemImgs, ...(cfg.cover ? [cfg.cover] : [])]) {
    const src = path.join(dir, p);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(outDir, p));
    else console.log('  missing photo: ' + p);
  }
  console.log('built ' + BASE + cfg.slug + '/  (' + ((cfg.sections || []).reduce((n, s) => n + (s.items || []).length, 0)) + ' items, ' + (cfg.photos || []).length + ' photos)');
}

const args = process.argv.slice(2);
const slugs = args[0] === '--all'
  ? fs.readdirSync(SHOPS).filter((d) => fs.existsSync(path.join(SHOPS, d, 'shop.json')))
  : args;
if (!slugs.length) { console.log('usage: node tools/shopgen.js <slug> | --all'); process.exit(1); }
slugs.forEach(build);
