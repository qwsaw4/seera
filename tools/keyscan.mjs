/* A raw key on a screen is a defect, not a cosmetic issue: a buyer reads "d_welcome" and knows
   nobody checked. This walks the demo of each trade in a headless browser, screen by screen, and
   fails when a rendered string looks like an i18n key (two words joined by an underscore).
   Run after a deploy:  node tools/keyscan.mjs [dashboard]   (dashboard = first screen only) */
import { spawn } from 'node:child_process';
const BASE = process.env.KEYS_BASE || 'https://seera-deploy.vercel.app';
const quick = process.argv[2] === 'dashboard';
const KEY = /\b[a-z][a-z0-9]*_[a-z0-9_]+\b/g;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scan(trade) {
  const port = 9900 + Math.floor(Math.random() * 90);
  const chrome = spawn('google-chrome', ['--headless=new', '--remote-debugging-port=' + port,
    '--user-data-dir=/tmp/ksc-' + port + '-' + Date.now(), '--no-first-run', '--disable-gpu',
    '--window-size=390,900', BASE + '/' + trade + '/?demo=1'], { stdio: 'ignore' });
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
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 900, deviceScaleFactor: 1, mobile: true });
  await sleep(3600);
  const ev = async (x) => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); return r && r.result ? r.result.value : ''; };
  const bad = [];
  const check = (where, text) => {
    const hits = String(text || '').match(KEY);
    if (hits) bad.push(trade + ' ' + where + ': ' + [...new Set(hits)].slice(0, 8).join(' '));
  };
  check('login', await ev(`(()=>{const a=document.querySelector('.auth-card');return a?a.innerText:''})()`));
  const navs = await ev(`(()=>[...document.querySelectorAll('.nav-item')].map(a=>a.dataset.go))()`);
  const list = quick ? (Array.isArray(navs) ? navs.slice(0, 1) : []) : (Array.isArray(navs) ? navs : []);
  check('dashboard', await ev(`(()=>{const m=document.querySelector('.main');return m?m.innerText:''})()`));
  for (const v of list.slice(1)) {
    await ev(`location.hash='#${v}'`); await sleep(550);
    check(v, await ev(`(()=>{const m=document.querySelector('.main');return m?m.innerText:''})()`));
  }
  ws.close(); chrome.kill('SIGKILL');
  return bad;
}
const out = [];
for (const t of ['gym', 'clinic', 'store']) out.push(...(await scan(t)));
if (out.length) { console.error('RAW KEYS ON SCREEN:\n  ' + out.join('\n  ')); process.exit(1); }
console.log('keyscan: no raw i18n key on any scanned screen');
