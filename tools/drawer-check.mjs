/* The drawer must move by every payment taken after the shift opened, and the by-method card must
   show one cash line, not two. This check takes a real payment and a real sale through the UI and
   asserts both, because the bug it guards against (one method stored two ways) shipped once and
   made every in-app sale invisible in the till.

     node tools/drawer-check.mjs                      # against the live host
     DRAWER_BASE=http://127.0.0.1:8130 node tools/drawer-check.mjs   # against a built folder
*/
import { spawn } from 'node:child_process';
const BASE = process.env.DRAWER_BASE || 'https://seera-deploy.vercel.app';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];

async function withPage(trade, fn) {
  const port = 9500 + Math.floor(Math.random() * 300);
  const chrome = spawn('google-chrome', ['--headless=new', '--remote-debugging-port=' + port,
    '--user-data-dir=/tmp/dc-' + port + '-' + Date.now(), '--no-first-run', '--disable-gpu',
    '--window-size=390,1000', BASE + '/' + trade + '/?demo=1'], { stdio: 'ignore' });
  let tg = null;
  for (let i = 0; i < 80 && !tg; i++) {
    try { const j = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json(); tg = j.find((x) => x.type === 'page'); } catch (e) {}
    if (!tg) await sleep(250);
  }
  const ws = new WebSocket(tg.webSocketDebuggerUrl);
  let id = 0; const pend = new Map();
  const send = (m, p = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
  await new Promise((r) => (ws.onopen = r));
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 1000, deviceScaleFactor: 1, mobile: true });
  await sleep(4000);
  const ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return (r && r.result && r.result.value !== undefined) ? r.result.value : ''; };
  try { await fn(ev, send); } finally { ws.close(); chrome.kill('SIGKILL'); }
}

const kpis = `(()=>{const o={};document.querySelectorAll('.kpi').forEach(k=>{const t=k.innerText.replace(/\\n/g,' ');const m=t.match(/([\\d,]+)\\s*ج\\.م/);if(m)o[t.split(' ')[0]+'_'+t.split(' ')[1]]=Number(m[1].replace(/,/g,''))});return JSON.stringify(o)})()`;
const rowsOf = `(()=>[...document.querySelectorAll('tbody tr')].map(r=>r.innerText.replace(/\\s+/g,' ').trim()))()`;
const openShift = async (ev, amount) => {
  await ev(`location.hash='#shift'`); await sleep(800);
  await ev(`(()=>{const i=document.querySelector('#sh-open'); if(i){i.value='${amount}'; i.dispatchEvent(new Event('input',{bubbles:true}));} const b=document.querySelector('[data-shift-open]'); if(b) b.click(); return 1})()`);
  await sleep(900);
};
const readDrawer = async (ev) => {
  await ev(`location.hash='#shift'`); await sleep(700);
  const t = String(await ev(`(()=>{const m=document.querySelector('.main'); return m?m.innerText.replace(/\\s+/g,' '):''})()`) || '');
  const cash = Number((t.match(/كاش اليوم ([\d,]+)/) || [])[1]?.replace(/,/g, '') || 0);
  const exp = Number((t.match(/المتوقع في الدرج ([\d,]+)/) || [])[1]?.replace(/,/g, '') || 0);
  const rows = await ev(rowsOf);
  const cashRows = rows.filter((r) => /كاش\s*[\d,]+\s*ج\.م/.test(r) && !/فودافون|انستاباي|فيزا/.test(r)).length;
  /* the float the drawer actually opened with: the demo now arrives with a shift already open, so a
     check that assumes its own 1,000 was the float reads a false failure */
  const open = Number((t.match(/كاش البداية ([\d,]+)/) || [])[1]?.replace(/,/g, '') || 0);
  return { cash, exp, cashRows, open };
};

await withPage('store', async (ev, send) => {
  await openShift(ev, 1000);
  const before = await readDrawer(ev);
  await ev(`location.hash='#sell'`); await sleep(800);
  await ev(`(()=>{document.querySelector('[data-addcart]').click(); return 1})()`); await sleep(400);
  await ev(`(()=>{document.querySelector('[data-checkout]').click(); return 1})()`); await sleep(700);
  const total = await ev(`(()=>{const h=document.querySelector('.modal-head'); const m=h?h.innerText.match(/([\\d,]+)\\s*ج/):null; return m?Number(String(m[1]).replace(/,/g,'')):0})()`);
  await ev(`(()=>{const s=document.querySelector('#coform select[name=method]'); if(s) s.value='cash'; document.querySelector('[data-docheckout]').click(); return 1})()`);
  await sleep(1200);
  await send('Page.reload', { ignoreCache: false }); await sleep(4000);
  const after = await readDrawer(ev);
  const ok = after.cash === before.cash + total && after.exp === before.exp + total && after.cashRows === 1;
  results.push({ trade: 'store', sale: total, before, after, ok });
});

await withPage('gym', async (ev, send) => {
  await openShift(ev, 1000);
  const before = await readDrawer(ev);
  const collect = async (amount, method) => {
    await ev(`location.hash='#payments'`); await sleep(800);
    await ev(`(()=>{const b=document.querySelector('[data-paytab="debt"]'); if(b) b.click(); return 1})()`); await sleep(600);
    await ev(`(()=>{const b=document.querySelector('[data-collect]'); if(b) b.click(); return 1})()`); await sleep(700);
    await ev(`(()=>{const i=document.querySelector('.modal input[name=amount]'); if(i){i.value='${amount}'; i.dispatchEvent(new Event('input',{bubbles:true}));} const s=document.querySelector('.modal select[name=method]'); if(s) s.value='${method}'; const b=document.querySelector('[data-dopay]'); if(b) b.click(); return 1})()`);
    await sleep(900);
    await ev(`(()=>{const b=document.querySelector('[data-dopay-force]'); if(b) b.click(); return 1})()`); await sleep(700);
  };
  await collect(100, 'cash');
  await collect(200, 'wallet');
  await send('Page.reload', { ignoreCache: false }); await sleep(4000);
  const after = await readDrawer(ev);
  const rows = await ev(rowsOf);
  const oneCash = rows.filter((r) => /كاش\s*[\d,]+\s*ج\.م/.test(r) && !/فودافون|انستاباي|فيزا/.test(r)).length;
  const walletRow = rows.some((r) => /فودافون/.test(r));
  const expectedOk = after.exp === after.open + after.cash;
  /* the snapshot: closing must record the same expected the screen showed, not a second opinion */
  await ev(`(()=>{const i=document.querySelector('#sh-counted'); if(i){i.value=String(${after.exp}); i.dispatchEvent(new Event('input',{bubbles:true}));} const b=document.querySelector('[data-shift-close]'); if(b) b.click(); return 1})()`);
  await sleep(1200);
  const snap = await ev(`(()=>{const d=JSON.parse(localStorage.getItem('seera:gym:v2')); const sh=(d.shifts||[]).filter(x=>x.closedAt).slice(-1)[0]; return sh? JSON.stringify({expected:sh.snap&&sh.snap.expected, diff:sh.snap&&sh.snap.diff, cash:sh.snap&&sh.snap.cash}) : 'none'})()`);
  let snapOk = false;
  try { const o = JSON.parse(snap); snapOk = o.expected === after.exp && o.diff === 0; } catch (e) {}
  const ok = after.cash === before.cash + 100 && oneCash === 1 && walletRow && expectedOk && snapOk;
  results.push({ trade: 'gym', before, after, oneCash, walletRow, expectedOk, snap, snapOk, ok });
});

let bad = 0;
for (const r of results) {
  if (!r.ok) bad++;
  console.log((r.ok ? 'PASS ' : 'FAIL ') + JSON.stringify(r));
}
console.log(bad ? 'drawer check FAILED' : 'drawer check passed - the till moves by every payment, one cash row');
process.exit(bad ? 1 : 0);
