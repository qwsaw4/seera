/* Assemble the static site for GitHub Pages.
   Pages serves this repo under /seera/, so every root-absolute link is rewritten to that base.
   Output: _site/ */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, '_site');
const BASE = '/seera';
const PARTS = 'index.html portfolio designs menu demo gym clinic store gym-en clinic-en store-en gym-sell demos sites assets img previews gig-img film business buy'.split(' ');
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
console.log('pages build: ' + fs.readdirSync(OUT).length + ' top-level parts, ' + files + ' files rewritten to ' + BASE + '/');
