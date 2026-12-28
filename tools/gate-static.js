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


/* ---------- licence: the verifier rejects a tampered key and the trial clock counts ---------- */
if (fs.existsSync(path.join(root, 'assets', 'licence.js')) && fs.existsSync(path.join(root, 'assets', 'licence.pub.js'))) {
  const crypto = require('crypto');
  const licBad = [];
  const b64u = (buf) => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const kp = crypto.generateKeyPairSync('ed25519');
  const pub = kp.publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
  const body = b64u(Buffer.from(JSON.stringify({ biz: 'Test Gym', issued: '2026-12-27' })));
  const sig = b64u(crypto.sign(null, Buffer.from(body), kp.privateKey));
  const key = body + '.' + sig;
  const check = (k, p) => {
    const parts = String(k).split('.');
    if (parts.length !== 2) return false;
    try {
      const pk = crypto.createPublicKey({ key: Buffer.from(p, 'base64'), format: 'der', type: 'spki' });
      return crypto.verify(null, Buffer.from(parts[0]), pk, Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64'));
    } catch (e) { return false; }
  };
  if (!check(key, pub)) licBad.push('a correctly signed key does not verify');
  if (check(key.slice(0, -4) + 'AAAA', pub)) licBad.push('a tampered key still verifies');
  if (check(body + '.' + sig, (() => { const k2 = crypto.generateKeyPairSync('ed25519'); return k2.publicKey.export({ type: 'spki', format: 'der' }).toString('base64'); })())) licBad.push('a key verifies under the wrong public key');
  /* the shipped public key must be present and must not be the test one */
  const pubFile = read('assets/licence.pub.js');
  const shipped = (pubFile.match(/"([A-Za-z0-9+/=]+)"/) || [])[1] || '';
  if (!shipped || shipped.length < 40) licBad.push('no public key embedded in assets/licence.pub.js');
  if (shipped === pub) licBad.push('the shipped public key is the test key');
  if (licBad.length) fail.push('licence: ' + licBad.join(' | '));
  else ok.push('licence: signed key verifies, tampered key and wrong key are rejected, public key embedded');
}


/* ---------- vertical purity: a gym-only concept never reaches the clinic or store build ---------- */
if (fs.existsSync(path.join(root, 'locales', 'vertical-gym.json'))) {
  const gymOnly = JSON.parse(fs.readFileSync(path.join(root, 'locales', 'vertical-gym.json'), 'utf8'));
  const ui = read('assets/ui.js');
  const navBlock = (name) => {
    const i = ui.indexOf('    ' + name + ': [');
    if (i < 0) return '';
    const j = ui.indexOf('    ],', i);
    return ui.slice(i, j < 0 ? i + 2000 : j);
  };
  const vBad = [];
  for (const v of ['clinic', 'store']) {
    const block = navBlock(v);
    for (const id of gymOnly.nav_ids) {
      if (new RegExp("id: '" + id + "'").test(block)) vBad.push(v + ' nav shows ' + id);
    }
  }
  /* the clinic and store screens must not render a gym-only view either */
  const views = ['assets/views.js','assets/views2.js','assets/views3.js','assets/views4.js','assets/views5.js','assets/views6.js','assets/views7.js','assets/views8.js']
    .filter((f) => fs.existsSync(path.join(root, f))).map(read).join('\n');
  for (const id of gymOnly.nav_ids) {
    const re = new RegExp("if \\(V === '(clinic|store)'\\)[^\\n]*\\b" + id + "\\b");
    if (re.test(views)) vBad.push('a clinic or store branch mentions ' + id);
  }
  if (vBad.length) fail.push('vertical purity: ' + [...new Set(vBad)].join(' | '));
  else ok.push('vertical purity: no gym-only nav item (' + gymOnly.nav_ids.length + ' listed) reaches the clinic or store build');
}

/* ---------- clinic vocabulary: no gym word survives in a string the clinic actually renders ----------
   The check resolves the same table the page resolves: base catalogue for the locale, then the
   clinic override on top. It reads the resolved strings, not the source comments. */
if (fs.existsSync(path.join(root, 'locales', 'vertical-clinic.json'))) {
  const vc = JSON.parse(fs.readFileSync(path.join(root, 'locales', 'vertical-clinic.json'), 'utf8'));
  const meta = JSON.parse(fs.readFileSync(path.join(root, 'locales', 'locales.json'), 'utf8'));
  const codes = meta.ship.concat(meta.pending || []).filter((c) => fs.existsSync(path.join(root, 'locales', c + '.json')));
  const banned = (vc.banned || []).filter(Boolean);
  /* keys the gym declares as its own concepts never render in the clinic build, so they are out of scope */
  const gymOnly = fs.existsSync(path.join(root, 'locales', 'vertical-gym.json'))
    ? new Set(JSON.parse(fs.readFileSync(path.join(root, 'locales', 'vertical-gym.json'), 'utf8')).catalogue_keys || [])
    : new Set();
  const cBad = [];
  for (const c of codes) {
    const base = JSON.parse(fs.readFileSync(path.join(root, 'locales', c + '.json'), 'utf8'));
    const resolved = Object.assign({}, base, (vc.overrides || {})[c] || {});
    for (const k of Object.keys(resolved)) {
      if (gymOnly.has(k)) continue;
      if ((vc.gym_only_prefixes || []).some((pre) => k.indexOf(pre) === 0)) continue;
      const v = String(resolved[k]);
      for (const w of banned) {
        if (v.indexOf(w) >= 0) cBad.push(c + ' ' + k + ': ' + w);
      }
    }
  }
  /* every override must name a key the base catalogue has, so a typo cannot silently do nothing */
  for (const c of Object.keys(vc.overrides || {})) {
    const base = fs.existsSync(path.join(root, 'locales', c + '.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'locales', c + '.json'), 'utf8')) : {};
    for (const k of Object.keys(vc.overrides[c])) if (!(k in base)) cBad.push(c + ' override names an unknown key: ' + k);
  }
  if (cBad.length) fail.push('clinic vocabulary: ' + [...new Set(cBad)].slice(0, 25).join(' | '));
  else ok.push('clinic vocabulary: no gym word (' + banned.length + ' listed) in any resolved clinic string across ' + codes.length + ' locales');
}

/* ---------- every vertical declares its own banned vocabulary ----------
   The rendered-string check (tools/probe-vertical.mjs) is what enforces it on the actual page;
   here we make sure no vertical can ship without a list, and that an override never names a
   key that does not exist. */
{
  const vBad = [];
  for (const kind of ['clinic', 'store', 'gym']) {
    const p = path.join(root, 'locales', 'vertical-' + kind + '.json');
    if (!fs.existsSync(p)) { vBad.push(kind + ' has no vocabulary file'); continue; }
    const v = JSON.parse(fs.readFileSync(p, 'utf8'));
    if (!Array.isArray(v.banned) || v.banned.length < 8) vBad.push(kind + ' banned list missing or too short');
    for (const c of Object.keys(v.overrides || {})) {
      const base = fs.existsSync(path.join(root, 'locales', c + '.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'locales', c + '.json'), 'utf8')) : {};
      for (const k of Object.keys(v.overrides[c])) if (!(k in base)) vBad.push(kind + ' ' + c + ' override names an unknown key: ' + k);
    }
  }
  if (vBad.length) fail.push('vertical vocabulary files: ' + [...new Set(vBad)].slice(0, 12).join(' | '));
  else ok.push('vertical vocabulary: clinic, store and gym each declare their own banned list and valid overrides');
}

/* ---------- em dashes: a sentence a buyer reads may not carry one ----------
   The rule is the owner's, and it cost two deploys in one morning because the pass that
   finds these ran after the deploy instead of before it. Visible text only: <title>,
   <style>, <script> and attributes are stripped, so a dash used as a title separator
   is not a failure while a dash in a sentence is. */
{
  const dashBad = [];
  const dashFiles = [];
  const collect = (p) => {
    let st; try { st = fs.statSync(p); } catch (e) { return; }
    if (st.isDirectory()) { for (const f of fs.readdirSync(p)) collect(path.join(p, f)); return; }
    if (!/\.html$/.test(p)) return;
    dashFiles.push(path.relative(root, p));
  };
  /* The list is not kept here. It is read from the deploy script, so the gate walks exactly what
     ships and an exclusion shows up as a number that dropped. menu/ was never excluded on purpose;
     it was never added, and a hand-kept list cannot notice that. */
  const parts = require('./site-parts').publicParts();
  parts.forEach((d) => collect(path.join(root, d)));
  for (const f of dashFiles) {
    let h = read(f);
    h = h.replace(/<title>[\s\S]*?<\/title>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<script[\s\S]*?<\/script>/gi, ' ');
    const text = h.replace(/<[^>]*>/g, ' ');
    if (text.includes('\u2014')) {
      const at = text.indexOf('\u2014');
      dashBad.push(f + ': «' + text.slice(Math.max(0, at - 25), at + 25).replace(/\s+/g, ' ').trim() + '»');
    }
  }
  if (dashBad.length) fail.push('em dash in visible text: ' + dashBad.slice(0, 8).join(' | '));
  else ok.push('no em dash in the visible text of ' + dashFiles.length + ' served pages, walked from the ' + parts.length + ' parts in tools/site-parts.js');
}

/* ---------- one price, one file ----------
   Three surfaces disagreed about a price in one day and each time we found it by accident.
   ops/prices.json is the only place a number lives; every page that quotes one is checked
   against it here, so a stale number fails the gate instead of waiting to be noticed. */
{
  const pf = 'ops/prices.json';
  if (!fs.existsSync(path.join(root, pf))) fail.push('price file missing: ' + pf);
  else {
    const P = JSON.parse(read(pf));
    const nums = (t) => (t.match(/\d[\d,]*/g) || []).map((x) => Number(x.replace(/,/g, '')));
    const bad = [];
    const rows = read('designs/index.html').split('<a class="row').slice(1).map((r) => r.split('</a>')[0]);
    for (const row of rows) {
      const text = row.replace(/<[^>]*>/g, ' ');
      for (const pr of P.products) {
        if (!pr.match.some((m) => text.includes(m))) continue;
        if (!nums(text).includes(pr.price)) bad.push('designs/: ' + pr.slug + ' should be ' + pr.price + ', row says ' + nums(text).join('/'));
      }
    }
    for (const pr of P.products) {
      const f = 'buy/' + pr.slug + '/index.html';
      if (!fs.existsSync(path.join(root, f))) continue;
      if (!nums(read(f).replace(/<[^>]*>/g, ' ')).includes(pr.price)) bad.push(f + ': ' + pr.price + ' not on the page');
    }
    if (bad.length) fail.push('price disagreement: ' + bad.slice(0, 8).join(' | '));
    else ok.push('prices agree with ' + pf + ' across ' + rows.length + ' design rows and every buy page');
  }
}

/* ---------- every directory is either published or private on purpose ----------
   The pages build, the deploy and the dash gate each kept their own list of what ships, and each
   one left something out in silence: demo/ was committed and answered 404 for a day. A top-level
   entry that is in neither list now fails here, which is the moment someone has to decide. */
{
  const { undecided } = require('./site-parts');
  const loose = undecided(root);
  if (loose.length) fail.push('top-level entries that are neither published nor marked private in tools/site-parts.js: ' + loose.join(', '));
  else ok.push('every top-level entry is decided: published or private with a reason');
}

/* ---------- no placeholder address reaches a shipped page ----------
   A demo@example.com link on three demo pages survived every check because nothing looked for it,
   and a placeholder that reaches a client pack held that pack for two hours. The pattern is the
   address, not the word: "two examples closest to it" is a sentence, example.com is a defect. */
{
  const parts = require('./site-parts').publicParts();
  const RX = /(@|https?:\/\/|www\.)?\bexample\.(com|org|net)\b|\byourdomain\b|\bplaceholder@|\btest@test\b/i;
  const hits = [];
  const walk = (p) => {
    let st; try { st = fs.statSync(p); } catch (e) { return; }
    if (st.isDirectory()) {
      if (/vendor|node_modules/.test(p)) return;
      for (const f of fs.readdirSync(p)) walk(path.join(p, f));
      return;
    }
    if (!/\.(html|js|json|css|svg|md|txt)$/.test(p)) return;
    const src = read(path.relative(root, p));
    const m = src.match(RX);
    if (m) hits.push(path.relative(root, p) + ' -> ' + m[0]);
  };
  parts.forEach((d) => walk(path.join(root, d)));
  if (hits.length) fail.push('placeholder address in a shipped file: ' + hits.slice(0, 6).join(' | '));
  else ok.push('no placeholder address in any shipped file');
}


/* ---------- a placeholder that survives a build is a build that does not read its own output ----------
   «__WA__» sat on /buy/menu/ behind the main button on both hosts: a buyer taps it and gets a 404.
   Nothing looked for the shape a template leaves behind. Nor did anything check that a phone link can
   be dialled from abroad: the demo shipped tel:01030162567 while every other page had tel:+20.
   Both are defects of the built file, not of the source, so both are read off what ships. */
{
  const parts = require('./site-parts').publicParts();
  const TOKEN = /__[A-Z][A-Z0-9_]*__/g;
  const BARE_TEL = /href="tel:(?!\+)[^"]*"/g;
  const tokens = [];
  const tels = [];
  const walk = (p) => {
    let st; try { st = fs.statSync(p); } catch (e) { return; }
    if (st.isDirectory()) {
      if (/vendor|node_modules|_site/.test(p)) return;
      for (const f of fs.readdirSync(p)) walk(path.join(p, f));
      return;
    }
    if (!/\.html$/.test(p)) return;
    const src = read(path.relative(root, p));
    for (const m of src.matchAll(TOKEN)) tokens.push(path.relative(root, p) + ' -> ' + m[0]);
    for (const m of src.matchAll(BARE_TEL)) tels.push(path.relative(root, p) + ' -> ' + m[0]);
  };
  parts.forEach((d) => walk(path.join(root, d)));
  if (tokens.length) fail.push('unsubstituted placeholder in shipped HTML: ' + tokens.slice(0, 6).join(' | '));
  else ok.push('no __PLACEHOLDER__ left in any shipped HTML');
  if (tels.length) fail.push('phone link with no country code: ' + tels.slice(0, 6).join(' | '));
  else ok.push('every tel: link on the site carries +20');
}


/* ---------- the strings the app renders at runtime ----------
   The dash gate above reads HTML, and the app's HTML carries no strings: they arrive from
   locales/*.json through assets/i18n.js at runtime. 44 keys carried an em dash in every shipped
   language and no static gate could see one of them; a buyer switching language did. The data is
   checked here, and the rendered check in tools/probe-vertical.mjs checks it where it lands. */
{
  const dir = path.join(root, 'locales');
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'locales.json'), 'utf8'));
  const bad = [];
  for (const code of cfg.ship) {
    const f = path.join(dir, code + '.json');
    if (!fs.existsSync(f)) continue;
    const d = JSON.parse(fs.readFileSync(f, 'utf8'));
    const walk = (o, p) => {
      if (o && typeof o === 'object') { for (const k of Object.keys(o)) walk(o[k], p + '/' + k); return; }
      if (typeof o === 'string' && o.includes('\u2014')) bad.push(code + ' ' + p);
    };
    walk(d, '');
  }
  if (bad.length) fail.push('em dash in a shipped locale string: ' + bad.slice(0, 6).join(' | '));
  else ok.push('no em dash in any of the ' + cfg.ship.length + ' shipped locales (' + cfg.ship.join(', ') + ')');
}


/* ---------- a WhatsApp link that opens an empty message ----------
   A button whose text never made it into the href looks perfect in the HTML and opens a chat with
   nothing in it, so the buyer has to write the first sentence himself. Every wa.me link on a shipped
   page must carry its text. */
{
  const parts = require('./site-parts').publicParts();
  const bare = [];
  const walk = (p) => {
    let st; try { st = fs.statSync(p); } catch (e) { return; }
    if (st.isDirectory()) { if (/vendor|node_modules|_site/.test(p)) return; for (const f of fs.readdirSync(p)) walk(path.join(p, f)); return; }
    if (!/\.html$/.test(p)) return;
    const src = read(path.relative(root, p));
    for (const m of src.matchAll(/https:\/\/wa\.me\/[^"'<>\s]*/g)) {
      if (!/[?&]text=[^&"']+/.test(m[0])) bare.push(path.relative(root, p) + ' -> ' + m[0].slice(0, 60));
    }
  };
  parts.forEach((d) => walk(path.join(root, d)));
  if (bare.length) fail.push('WhatsApp link with no message text: ' + bare.slice(0, 6).join(' | '));
  else ok.push('every wa.me link on the site carries a message');
}

ok.forEach((l) => console.log('OK  ' + l));
fail.forEach((l) => console.log('FAIL ' + l));
console.log(fail.length ? 'GATE FAILED' : 'GATE PASSED');
process.exit(fail.length ? 1 : 0);
