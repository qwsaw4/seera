/* Assemble the static site for GitHub Pages.
   Pages serves this repo under /seera/, so every root-absolute link is rewritten to that base.
   Output: _site/ */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, '_site');
const BASE = '/seera';
/* vercel.json is a deploy setting, not a page: it has no business on the Pages host */
const PARTS = require('./site-parts').publicParts().filter((p) => p !== 'vercel.json');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const part of PARTS) {
  const src = path.join(ROOT, part);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(OUT, part), { recursive: true });
}
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
/* rewrite root-absolute references (href/src/url) to the project base, once, idempotently */
const exts = new Set(['.html', '.css', '.js', '.json', '.svg', '.md']);
let files = 0, hits = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!exts.has(path.extname(e.name))) continue;
    let t = fs.readFileSync(p, 'utf8');
    if (t.indexOf('"/') < 0 && t.indexOf("'/") < 0) continue;
    const before = t;
    t = t.replace(/(href|src|action)="\/(?!\/)(seera\/)?/g, (m, attr, already) => attr + '="' + BASE + '/' + (already ? '' : ''));
    t = t.replace(/(href|src|action)='\/(?!\/)(seera\/)?/g, (m, attr, already) => attr + "='" + BASE + '/' + (already ? '' : ''));
    t = t.replace(/url\("\/(?!\/)(seera\/)?/g, (m, already) => 'url("' + BASE + '/' + (already ? '' : ''));
    if (t !== before) { fs.writeFileSync(p, t); files++; hits += (t.match(new RegExp(BASE + '/', 'g')) || []).length; }
  }
}
walk(OUT);
/* the build reads what it just produced: a template token that survives to a page is a dead link
   for whoever taps it, and the Pages host has no second chance to notice */
let tokens = 0;
(function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { scan(p); continue; }
    if (path.extname(e.name) !== '.html') continue;
    const t = fs.readFileSync(p, 'utf8');
    const m = t.match(/__[A-Z][A-Z0-9_]*__/g);
    if (m) { tokens++; console.error('unsubstituted placeholder: ' + path.relative(OUT, p) + ' -> ' + [...new Set(m)].join(', ')); }
  }
})(OUT);
if (tokens) { console.error('pages build refused: ' + tokens + ' page(s) carry a template placeholder'); process.exit(1); }
console.log('pages build: ' + fs.readdirSync(OUT).length + ' top-level parts, ' + files + ' files rewritten to ' + BASE + '/');
