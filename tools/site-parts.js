/* What ships, decided once.
 *
 * Three things used to keep their own list of the parts that get published: the Pages build, the
 * Vercel deploy script and the em-dash gate. Every one of them silently left something out, and a
 * committed directory answered nothing for days. A directory can no longer exist without someone
 * deciding what it is: it is either in PUBLIC or in PRIVATE with the reason it stays home. The
 * gate fails on any top-level directory that is in neither, which is the moment the decision has
 * to be made.
 */
const fs = require('fs');
const path = require('path');

/* published: served to the world on both hosts */
const PUBLIC = [
  'index.html', 'vercel.json',
  'portfolio', 'designs', 'menu', 'demo', 'buy', 'software',
  'gym', 'clinic', 'store', 'gym-en', 'clinic-en', 'store-en', 'gym-sell', 'demos',
  'sites', 'previews', 'assets', 'img', 'gig-img', 'film', 'business',
];

/* not published, and why */
const PRIVATE = {
  '.git': 'the repository itself',
  '.github': 'the Pages workflow',
  '.gitignore': 'git’s own file',
  '_site': 'build output, written by tools/pages-build.js',
  'tools': 'build and check scripts, never served',
  'ops': 'the operator\u2019s notes, prices and ad copy: internal',
  'pipeline': 'generators, they produce the pages rather than being one',
  'brand': 'the designer\u2019s tree, mirrored for checks',
  'tests': 'test fixtures, not pages',
  'clients': 'client material: private until a client agrees to it being public',
  'outbox': 'things waiting to be sent',
  'delivery': 'delivery working files',
  'desktop': 'working files',
  'shops': 'working files',
  'locales': 'translation sources for the app, not a page',
  'build.py': 'a script',
  'README.md': 'the repo\u2019s own readme',
};

function publicParts() { return PUBLIC.slice(); }
function deployParts() { return PUBLIC.slice(); }   // same set on both hosts

/* every top-level entry must be decided: this is what a hand-kept list cannot do */
function undecided(root) {
  const seen = new Set([...PUBLIC, ...Object.keys(PRIVATE)]);
  return fs.readdirSync(root).filter((n) => !seen.has(n)).sort();
}

module.exports = { publicParts, deployParts, undecided, PUBLIC, PRIVATE };

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const flag = process.argv[2];
  if (flag === '--deploy' || flag === '--pages') console.log(deployParts().join(' '));
  else if (flag === '--undecided') console.log(undecided(root).join('\n'));
  else console.log(JSON.stringify({ public: PUBLIC.length, private: Object.keys(PRIVATE).length, undecided: undecided(root) }, null, 1));
}
