/* Static gates that catch the two regressions that reached the test team:
   1) a view file that exists but the built pages never load
   2) the same delegated action bound twice in bind.js
   3) a nav item with no view behind it                                          */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const fail = [];
const ok = [];

const viewFiles = fs.readdirSync(path.join(root, 'assets')).filter((f) => /^views\d*\.js$/.test(f));
const gen = read('tools/gen_apps.py');
viewFiles.forEach((f) => { if (!gen.includes(f)) fail.push('page generator does not load ' + f); });
ok.push('views files loaded by the generator: ' + viewFiles.join(', '));

const bind = read('assets/bind.js');
const names = [...bind.matchAll(/\['(data-[a-z0-9-]+)'/g)].map((m) => m[1]);
const dupes = names.filter((n, i) => names.indexOf(n) !== i);
if (dupes.length) fail.push('duplicate bind actions: ' + [...new Set(dupes)].join(', '));
ok.push('bind actions: ' + names.length + ' entries, ' + new Set(names).size + ' distinct');

const ui = read('assets/ui.js');
const navIds = [...ui.matchAll(/\{ id: '([a-z]+)', label: 'nav_/g)].map((m) => m[1]);
const viewSources = ['assets/views.js','assets/views2.js','assets/views3.js','assets/views4.js','assets/views5.js','assets/views6.js','assets/views7.js','assets/views8.js','assets/qr.js']
  .filter((f) => fs.existsSync(path.join(root, f))).map(read).join('\n');
const special = ['dashboard', 'sell', 'scan'];
const missing = [...new Set(navIds)].filter((id) => {
  if (special.includes(id)) return false;
  const re = new RegExp('SEERA_VIEWS\\.' + id + '\\b|SEERA_VIEWS\\s*\\[[^\\]]*' + id + '|\\b' + id + ':\\s*view');
  return !re.test(viewSources);
});
if (missing.length) fail.push('nav items with no view: ' + missing.join(', '));
ok.push('nav ids checked: ' + new Set(navIds).size);


/* ---------- link check: every internal href must resolve on the built site ---------- */
const marketing = ['index.html','portfolio/index.html'];
const bad = [];
for (const page of marketing) {
  if (!fs.existsSync(path.join(root, page))) continue;
  const html = read(page);
  const dir = path.posix.dirname(page) === '.' ? '' : path.posix.dirname(page);
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const h = m[1];
    if (/^(https?:|mailto:|tel:|#|data:|javascript:)/.test(h)) continue;
    const rel = h.startsWith('/') ? h.slice(1) : path.posix.join(dir, h);
    const target = rel.replace(/[?#].*$/, '');
    const asFile = path.join(root, target);
    const asDir = path.join(root, target, 'index.html');
    if (!fs.existsSync(asFile) && !fs.existsSync(asDir)) bad.push(page + ' -> ' + h);
  }
}
if (bad.length) fail.push('dead internal links: ' + [...new Set(bad)].join(' | '));
else ok.push('internal links resolve: ' + marketing.join(', '));


/* ---------- retired host: no page may point at the old GitHub Pages site ---------- */
const scanDirs = ['index.html','portfolio','gym','clinic','store','gym-en','clinic-en','store-en','demos','gym-sell','assets','film'];
const oldHost = [];
function walk(p) {
  let st; try { st = fs.statSync(p); } catch (e) { return; }
  if (st.isDirectory()) { for (const f of fs.readdirSync(p)) walk(path.join(p, f)); return; }
  if (!/\.(html|js|json|css)$/.test(p)) return;
  if (/node_modules|vendor/.test(p)) return;
  if (read(path.relative(root, p)).includes('qwsaw4.github.io')) oldHost.push(path.relative(root, p));
}
scanDirs.forEach((d) => walk(path.join(root, d)));
if (oldHost.length) fail.push('retired host qwsaw4.github.io referenced in: ' + oldHost.join(', '));
else ok.push('no references to the retired GitHub Pages host');


/* ---------- locale coverage: shipped locales complete for customer-visible keys ---------- */
if (fs.existsSync(path.join(root, 'locales'))) {
  const { execFileSync } = require('child_process');
  try {
    const out = execFileSync(process.execPath, [path.join(root, 'tools', 'i18n-report.js')], { encoding: 'utf8' });
    out.trim().split('\n').forEach((l) => ok.push('i18n ' + l.trim()));
  } catch (e) {
    fail.push('locale coverage: ' + String((e.stdout || '') + (e.stderr || '')).split('\n').filter((l) => /missing|empty|FAILED/.test(l)).join(' | '));
  }
}


/* ---------- plural gate: a count never interpolates a bare noun ---------- */
const countNouns = ['p_debtors','p_ops','i_item','c_wait','r_churn','day','members_count','visits','b_overdue','unpaid_rest','nav_invoices','status_expiring'];
const codeFiles = ['assets/views.js','assets/views2.js','assets/views3.js','assets/views4.js','assets/views5.js','assets/views6.js','assets/views7.js','assets/views8.js','assets/ui.js','assets/bind.js']
  .filter((f) => fs.existsSync(path.join(root, f)));
const badPlural = [];
for (const f of codeFiles) {
  const src = read(f);
  for (const key of countNouns) {
    const re = new RegExp('\\$\\{[^}]*\\}\\s*\\$\\{(?:esc\\()?tr\\(\'' + key + '\'\\)', 'g');
    let m;
    while ((m = re.exec(src))) {
      const line = src.slice(0, m.index).split('\n').length;
      badPlural.push(f + ':' + line + ' interpolates a count with ' + key);
    }
  }
}
if (badPlural.length) fail.push('plural: ' + [...new Set(badPlural)].join(' | '));
else ok.push('plural: no count interpolates a bare noun (' + countNouns.length + ' nouns checked)');


/* ---------- name slots: a data name never comes from the catalogue ---------- */
const nameSlots = [];
for (const f of codeFiles) {
  const src = read(f);
  /* brand and person slots carry a data name, never a catalogue key */
  const re = /class="(?:brand-name|brand-sub|person|cell-strong)"[^>]*>\$\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(src))) {
    if (/tr\(/.test(m[1]) && !/brand_sub_/.test(m[1])) {
      nameSlots.push(f + ':' + src.slice(0, m.index).split('\n').length + ' name slot fed by tr()');
    }
  }
  /* a page subtitle may be a translated line, but never a nav label standing in for a name */
  const re2 = /class="page-sub"[^>]*>\$\{([^}]*)\}/g;
  while ((m = re2.exec(src))) {
    if (/tr\('nav_/.test(m[1])) nameSlots.push(f + ':' + src.slice(0, m.index).split('\n').length + ' page subtitle fed by a nav label');
  }
}
if (nameSlots.length) fail.push('name slot fed by a catalogue key: ' + [...new Set(nameSlots)].join(' | '));
else ok.push('name slots: no data name slot is fed by a catalogue key');


/* ---------- price table: every market priced, nothing converted ---------- */
if (fs.existsSync(path.join(root, 'locales', 'prices.json')) && fs.existsSync(path.join(root, 'locales', 'countries.json'))) {
  const prices = JSON.parse(fs.readFileSync(path.join(root, 'locales', 'prices.json'), 'utf8'));
  const countries = JSON.parse(fs.readFileSync(path.join(root, 'locales', 'countries.json'), 'utf8'));
  const markets = Object.keys(countries).filter((c) => c !== '_note');
  if (!prices._rule) pBad = pBad || [];
  const pBad = [];
  if (!prices._rule || String(prices._rule).length < 40) pBad.push('no pricing rule at the top of prices.json');
  for (const m of markets) {
    const p = prices[m];
    if (!p) { pBad.push(m + ' has no price entry'); continue; }
    for (const v of ['gym', 'clinic', 'store']) {
      const val = p[v];
      if (typeof val !== 'number' || !(val > 0)) pBad.push(m + ' ' + v + ' price is not a positive number');
      if (!p.why || String(p.why).trim().length < 20) pBad.push(m + ' has no reasoning next to the price');
    }
  }
  for (const k of Object.keys(prices)) {
    if (k.startsWith('_')) continue;
    if (!countries[k]) pBad.push(k + ' is priced but not a market in countries.json');
  }
  /* no arithmetic: a price value must be a literal number, never an expression or a reference */
  const raw = fs.readFileSync(path.join(root, 'locales', 'prices.json'), 'utf8');
  if (/"(gym|clinic|store)"\s*:\s*[^0-9\s]/.test(raw)) pBad.push('a price is not a literal number');
  if (pBad.length) fail.push('price table: ' + [...new Set(pBad)].join(' | '));
  else ok.push('price table: ' + markets.length + ' markets priced, each with reasoning, no conversions');
}


/* ---------- money fixture: a displayed total always equals the stored total ---------- */
if (fs.existsSync(path.join(root, 'assets', 'money.js')) && fs.existsSync(path.join(root, 'locales', 'countries.json'))) {
  const MONEY = require(path.join(root, 'assets', 'money.js'));
  const countries = JSON.parse(fs.readFileSync(path.join(root, 'locales', 'countries.json'), 'utf8'));
  const num = (s) => { const m = String(s).match(/[0-9][0-9,]*(\.[0-9]+)?/); return m ? Number(m[0].split(',').join('')) : NaN; };
  const fixture = [3, 95];            /* 3 items at 95 */
  const stored = fixture[0] * fixture[1];   /* 285 */
  const paid = 500;
  const moneyBad = [];
  for (const m of Object.keys(countries).filter((c) => c !== '_note')) {
    const market = countries[m];
    for (const lang of ['ar', 'fr']) {
      const shownTotal = num(MONEY.fmt(stored, market, lang));
      const shownChange = num(MONEY.change(paid, stored, market, lang));
      if (shownTotal !== stored) moneyBad.push(m + '/' + lang + ' total shows ' + shownTotal + ' but stores ' + stored);
      if (shownChange !== paid - stored) moneyBad.push(m + '/' + lang + ' change shows ' + shownChange + ' but is ' + (paid - stored));
    }
  }
  if (moneyBad.length) fail.push('money fixture: ' + moneyBad.join(' | '));
  else ok.push('money fixture: 3 x 95 paid with 500 in 13 markets x 2 languages - total and change match the stored figures');
}

ok.forEach((l) => console.log('OK  ' + l));
fail.forEach((l) => console.log('FAIL ' + l));
console.log(fail.length ? 'GATE FAILED' : 'GATE PASSED');
process.exit(fail.length ? 1 : 0);
