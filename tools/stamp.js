/* One version token for the whole site.
   The stamp is a hash of the app sources (assets/*.js, assets/*.css). Every `?v=` on every
   page is rewritten to it, so a browser can never keep old JS under a token that did not
   move when the JS did. Run it on the repo before a commit and on the site folder during a
   deploy; the number it prints is the deploy stamp. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = process.argv[2] || path.join(__dirname, '..');
const assets = path.join(__dirname, '..', 'assets');

const h = crypto.createHash('sha1');
fs.readdirSync(assets).sort().forEach((f) => {
  if (!/\.(js|css)$/.test(f)) return;
  h.update(f + '\n');
  h.update(fs.readFileSync(path.join(assets, f)));
});
const stamp = h.digest('hex').slice(0, 10);

let pages = 0, tokens = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === '_site') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    const t = fs.readFileSync(p, 'utf8');
    const n = (t.match(/\?v=[0-9a-f]{6,}/g) || []).length;
    if (!n) continue;
    const out = t.replace(/\?v=[0-9a-f]{6,}/g, '?v=' + stamp);
    if (out !== t) { fs.writeFileSync(p, out); pages++; tokens += n; }
  }
}
walk(root);
console.log(stamp);
console.error('stamp ' + stamp + ' -> ' + pages + ' pages, ' + tokens + ' tokens');
