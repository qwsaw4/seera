/* Coverage report per locale: customer-visible vs internal-admin.
   Fails only when a SHIPPED locale is missing a customer-visible key or has an empty value. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'locales');
const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'locales.json'), 'utf8'));
const groups = JSON.parse(fs.readFileSync(path.join(dir, 'groups.json'), 'utf8'));
const cust = groups['customer-visible'];
const intern = groups['internal-admin'];
const all = cfg.ship.concat(cfg.pending);
const load = (c) => {
  const f = path.join(dir, c + '.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
};
const rows = [];
const problems = [];
for (const c of all) {
  const cat = load(c);
  const doneC = cust.filter((k) => cat[k] != null && String(cat[k]).trim()).length;
  const doneI = intern.filter((k) => cat[k] != null && String(cat[k]).trim()).length;
  const shipped = cfg.ship.includes(c);
  rows.push(
    c.padEnd(6) + ' customer ' + String(doneC).padStart(3) + '/' + cust.length +
    '  internal ' + String(doneI).padStart(2) + '/' + intern.length +
    '  pending ' + (cust.length - doneC) + ' customer, ' + (intern.length - doneI) + ' internal' +
    (shipped ? '  [shipped]' : '  [pending]')
  );
  if (shipped && doneC !== cust.length) problems.push(c + ' ships with ' + (cust.length - doneC) + ' customer-visible keys missing');
  const empty = cust.filter((k) => cat[k] != null && !String(cat[k]).trim());
  if (shipped && empty.length) problems.push(c + ' has empty customer-visible values: ' + empty.slice(0, 5).join(','));
}
console.log('locale coverage (customer-visible = what a gym owner or member reads; internal-admin = settings, backup, import/export)');
rows.forEach((r) => console.log('  ' + r));
if (problems.length) { console.error('I18N COVERAGE FAILED\n  ' + problems.join('\n  ')); process.exit(1); }
