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
/* the workers are code too: a change there has to move the stamp, or a fixed worker would keep
   the cache name of the broken one */
['gym', 'clinic', 'store'].forEach((t) => {
  const f = path.join(root, t, 'sw.js');
  if (!fs.existsSync(f)) return;
  h.update(t + '/sw.js\n');
  h.update(fs.readFileSync(f).toString().replace(/seera-[a-z]+-[0-9A-Za-z_]{4,}/, 'seera-' + t + '-STAMP'));
});
const stamp = h.digest('hex').slice(0, 10);

let pages = 0, tokens = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === '_site') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith('.html') && e.name !== 'sw.js') continue;
    const t = fs.readFileSync(p, 'utf8');
    /* the worker's cache name carries the stamp too, so an old cache can never outlive a build */
    const out = e.name === 'sw.js'
      ? t.replace(/seera-(gym|clinic|store)-[0-9A-Za-z_]{4,}/g, (m, k) => 'seera-' + k + '-' + stamp)
      : t.replace(/\?v=[0-9a-f]{6,}/g, '?v=' + stamp);
    if (out === t) continue;
    const n = e.name === 'sw.js' ? 1 : (t.match(/\?v=[0-9a-f]{6,}/g) || []).length;
    fs.writeFileSync(p, out); pages++; tokens += n;
  }
}
walk(root);
console.log(stamp);
console.error('stamp ' + stamp + ' -> ' + pages + ' pages, ' + tokens + ' tokens');
