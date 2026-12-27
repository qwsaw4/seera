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


/* Every picture on these pages is drawn here, in SVG, by us.
   No photograph, no stock, nothing that belongs to anyone else. */
const ICONS = {
  bread: '<path d="M4 14c0-4 3.6-7 8-7s8 3 8 7v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 10.5v6M12 9.5v7M16 10.5v6"/>',
  milk: '<path d="M9 3h6l1 4v12a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V7z"/><path d="M9 7h6M8.5 11h7"/>',
  bottle: '<path d="M10 3h4v3l2 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9l2-3z"/><path d="M9.5 13h5"/>',
  detergent: '<path d="M8 8h8l1 3v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9z"/><path d="M11 3h4l1 5h-6z"/><path d="M10 14h4"/>',
  pastry: '<path d="M3 15c3-5 6-7 9-7s6 2 9 7"/><path d="M3 15h18"/><path d="M7 15v3M12 15v3M17 15v3"/>',
  coffee: '<path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 9h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M6 4v2M10 3.5v2.5M14 4v2"/>',
  dumbbell: '<path d="M3 9h2v6H3zM19 9h2v6h-2z"/><path d="M6 7h3v10H6zM15 7h3v10h-3z"/><path d="M9 12h6"/>',
  mat: '<rect x="3" y="9" width="18" height="6" rx="3"/><path d="M7 12h10"/>',
  shower: '<path d="M12 3v5"/><path d="M8 11h8a4 4 0 0 0-8 0z"/><path d="M9 15v2M12 15v3M15 15v2"/>',
  locker: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 3v18"/><path d="M9 9v3M15 9v3"/>',
  tag: '<path d="M20 12.5 12.5 20a2 2 0 0 1-2.8 0L4 14.3V4h10.3l5.7 5.7a2 2 0 0 1 0 2.8z"/><circle cx="9" cy="9" r="1.4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  cart: '<path d="M3 5h2l2.2 9.5A2 2 0 0 0 9.2 16h8.3"/><path d="M6.5 8h13l-1.6 6H8"/><circle cx="10" cy="19.5" r="1.3"/><circle cx="17.5" cy="19.5" r="1.3"/>',
  whatsapp: '<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.4-1.2A8.5 8.5 0 1 0 12 3.5z"/><path d="M9 8.8c0 3 2.2 5.2 5.2 5.2.5 0 .9-.4.9-.9v-.7l-1.7-.6-.8.8c-1-.4-1.8-1.2-2.2-2.2l.8-.8-.6-1.7h-.7c-.5 0-.9.4-.9.9z"/>',
};
function icon(name, cls) {
  const d = ICONS[name];
  if (!d) return '';
  return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}
/* A drawn pattern behind the hero: an awning for a shop, plates for a gym. */
function heroPattern(kind) {
  if (kind === 'awning') {
    let stripes = '';
    for (let i = -2; i < 14; i++) stripes += `<rect x="${i * 44}" y="0" width="22" height="120" rx="11" fill="rgba(255,255,255,.10)"/>`;
    return `<svg class="hero-art" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">${stripes}</svg>`;
  }
  let rings = '';
  for (let i = 0; i < 6; i++) rings += `<circle cx="${60 + i * 100}" cy="${i % 2 ? 30 : 88}" r="${34 + (i % 3) * 10}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/>`;
  return `<svg class="hero-art" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">${rings}</svg>`;
}

function page(shop) {
  const accent = shop.color || '#0f766e';
  const sample = shop.sample !== false;
  const url = BASE + shop.slug + '/';
  const wa = shop.whatsapp ? 'https://wa.me/' + String(shop.whatsapp).replace(/\D/g, '') : '';
  const tel = shop.phone ? 'tel:' + String(shop.phone).replace(/\s/g, '') : '';
  const maps = shop.maps === '' ? '' : (shop.maps || (shop.address ? 'https://maps.google.com/?q=' + encodeURIComponent(shop.address) : ''));
  const sections = (shop.sections || []).map((sec) => `
    <section class="sec">
      <h2>${sec.icon ? `<span class="h2-ico">${icon(sec.icon)}</span>` : ''}${esc(sec.title)}</h2>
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
          <div class="it-main"><span class="it-head"><span class="it-name">${esc(it.name)}</span>${it.badge ? `<span class="tag">${esc(it.badge)}</span>` : ''}</span>${(it.note || it.unit) ? `<span class="it-note">${esc(it.note || '')}${it.note && it.unit ? ' · ' : ''}${it.unit ? esc(it.unit) : ''}</span>` : ''}</div>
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
  ${shop.cover ? '' : heroPattern(shop.pattern || 'awning')}
  <div class="hero-in">
    <div class="badge">${esc(shop.trade || '')}</div>
    <h1>${esc(shop.name)}</h1>
    ${shop.tagline ? `<p class="tag">${esc(shop.tagline)}</p>` : ''}
    ${shop.hours ? `<p class="hours">${esc(shop.hours)}</p>` : ''}
  </div>
</header>

<div class="actions">
  ${wa ? `<a class="act primary" href="${esc(wa)}">اطلب على واتساب</a>` : ''}
  ${shop.demoCta ? `<div class="demo-cta-wrap"><button class="act demo-cta" type="button">${icon('whatsapp')}<span class="cta-l">${esc(shop.demoCta.label || 'اطلب على واتساب')}</span><span class="cta-s">${esc(shop.demoCta.note || 'رقمك هنا')}</span></button></div>` : ''}
  ${tel ? `<a class="act" href="${esc(tel)}">اتصل</a>` : ''}
  ${maps ? `<a class="act" href="${esc(maps)}">الوصول لنا</a>` : ''}
</div>

<main>
  ${shop.delivery ? `<p class="delivery">${esc(shop.delivery)}</p>` : ''}
  ${(shop.cards || []).length ? `<div class="cards">${shop.cards.map((c) => `<div class="card-mini"><span class="card-ico">${icon(c.icon)}</span><span class="card-name">${esc(c.name)}</span>${c.note ? `<span class="card-note">${esc(c.note)}</span>` : ''}</div>`).join('')}</div>` : ''}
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
${(wa || tel || maps || shop.demoCta) ? `<div class="dock">${wa ? `<a class="act primary" href="${esc(wa)}">اطلب على واتساب</a>` : ''}${shop.demoCta ? `<button class="act demo-cta" type="button">${icon('whatsapp')}<span class="cta-l">${esc(shop.demoCta.label || 'اطلب على واتساب')}</span><span class="cta-s">${esc(shop.demoCta.note || 'رقمك هنا')}</span></button>` : ''}${tel ? `<a class="act" href="${esc(tel)}">اتصل</a>` : ''}${maps ? `<a class="act" href="${esc(maps)}">الوصول</a>` : ''}</div>` : ''}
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

.hero{position:relative;overflow:hidden}
.hero-art{position:absolute;inset:0;width:100%;height:100%;display:block}
.hero-in{position:relative;z-index:1}
.ico{width:20px;height:20px;display:inline-block;vertical-align:-4px}
.h2-ico{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:6px;background:color-mix(in srgb,var(--accent) 12%,#fff);color:var(--accent);margin-inline-end:8px;vertical-align:-6px}
.h2-ico .ico{width:16px;height:16px}
.sec h2{display:flex;align-items:center;gap:2px;background:color-mix(in srgb,var(--accent) 6%,#fff);border-bottom:2px solid var(--accent);padding:8px 10px;border-radius:6px 6px 0 0}
.sec .items{border-top:0;border-radius:0 0 6px 6px}
.sec .feats{border-top:0;border-radius:0 0 6px 6px}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 18px}
.card-mini{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border:1px solid #e2e5ea;border-radius:8px;background:#fff;text-align:center}
.card-ico{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:color-mix(in srgb,var(--accent) 12%,#fff);color:var(--accent)}
.card-ico .ico{width:20px;height:20px}
.card-name{font-size:13px;font-weight:700}
.card-note{font-size:11px;color:#6b7b8c}
.tag{white-space:nowrap}
.demo-cta-wrap{display:flex;flex-direction:column;gap:4px;flex:1 1 140px}
.demo-cta{width:100%;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;font-family:inherit;cursor:default;background:#25d366;color:#fff;flex-wrap:wrap}
.demo-cta .cta-l{font-weight:800}
.demo-cta .cta-s{font-size:11px;font-weight:600;opacity:.9;background:rgba(0,0,0,.18);border-radius:3px;padding:0 6px}
.items li{flex-wrap:wrap}
.it-main{min-width:0;display:flex;flex-direction:column;gap:2px}
.it-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.tag{display:inline-block;flex:0 0 auto;white-space:nowrap;padding:2px 13px;border-radius:5px;line-height:1.6;font-size:11px;font-weight:700;color:#fff;background:var(--accent);margin:0}
.demo-cta .ico{width:18px;height:18px}
.demo-cta-note{font-size:11px;color:#6b7b8c;text-align:center}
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
