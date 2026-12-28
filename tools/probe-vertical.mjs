/* Rendered-string gate for every vertical.
   Loads the built page for a vertical, enters the demo, walks every sidebar screen and reads the
   text a person actually sees. Fails if a word from that trade's banned list appears.
   Usage: node tools/probe-vertical.mjs <clinic|store|gym> [ar|en] */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const KIND = process.argv[2] || 'clinic';
const lang = process.argv[3] || 'ar';
/* an optional 4th argument renders the app in any shipped locale: the strings come from
   locales/<code>.json at runtime, so a locale nobody renders is a locale nobody has checked. */
const LOCALE = process.argv[4] || null;
/* the tree this script lives in, not a checkout somewhere else: a probe pointed at another
   directory reports on code nobody deployed. SEERA_ROOT overrides it for a deliberate reason. */
const ROOT = process.env.SEERA_ROOT || path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const cfgPath = path.join(ROOT, 'locales', 'vertical-' + KIND + '.json');
const cfgAll = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const banned = (cfgAll.banned || []).concat(cfgAll.banned_rendered || []);
if (!banned.length) { console.error('no banned list for ' + KIND); process.exit(1); }
const file = path.join(ROOT, KIND + (lang === 'en' ? '-en' : ''), 'index.html');
const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn('google-chrome', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=/tmp/pv-' + port,
  '--window-size=1440,900', '--hide-scrollbars', '--allow-file-access-from-files', '--no-first-run', '--disable-gpu', 'file://' + file], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tg = null;
for (let i = 0; i < 40 && !tg; i++) { try { const j = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json(); tg = j.find((x) => x.type === 'page'); } catch (e) {} if (!tg) await sleep(250); }
const ws = new WebSocket(tg.webSocketDebuggerUrl);
let id = 0; const pend = new Map();
const send = (m, p = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
await new Promise((r) => (ws.onopen = r));
await send('Runtime.enable');
await sleep(1700);
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r && r.result ? r.result.value : undefined; };
if (LOCALE) { await ev(`localStorage.setItem('seera:lang:'+${JSON.stringify(KIND)}, ${JSON.stringify(LOCALE)})`); await send('Page.reload', {}); }
await ev(`window.__BANNED__=${JSON.stringify(banned)};(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/تجريبية|demo|démo/i.test(x.textContent)); if(b)b.click(); return !!b;})()`);
await sleep(1900);
const scan = `(()=>{const t=document.body.innerText; return window.__BANNED__.filter(w=>t.includes(w));})()`;
/* a dash is not a banned trade word, but it is a banned character: the strings live in locale files
   and reach the screen through the runtime, so the only place it can be caught is here, on the text
   a person reads. A static gate reads the HTML, and the HTML carries no strings at all. */
const dashScan = `(()=>{const t=document.body.innerText; const n=(t.match(/\u2014/g)||[]).length; return n?t.split('\n').filter(l=>l.includes('\u2014')).slice(0,3):[];})()`;
const readScreens = async () => (await ev("(()=>[...document.querySelectorAll('#nav a')].map(a=>a.getAttribute('data-go')).filter(Boolean))()")) || [];
// Zero screens means the app never finished loading, not that a trade's words leaked. Left alone it
// reports a vocabulary breach and fails the whole deploy, which is how a flake teaches people to
// ignore the gate. Retry once, and say which attempt produced the verdict.
let attempt = 1;
let screens = await readScreens();
if (!screens.length) {
  attempt = 2;
  console.error('probe: 0 screens on attempt 1 for ' + KIND + ' ' + lang + ' - reloading once before judging');
  await send('Page.reload', {}); await sleep(1700);
  await ev(`window.__BANNED__=${JSON.stringify(banned)};(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/تجريبية|demo|démo/i.test(x.textContent)); if(b)b.click(); return !!b;})()`);
  await sleep(1900);
  screens = await readScreens();
}
const hits = {};
const dashes = [];
const dh = await ev(dashScan); if (dh && dh.length) dashes.push(...dh);
const here = await ev(scan);
if (here && here.length) hits.current = [...new Set(here)];
for (const s of screens) {
  await ev(`location.hash='#${s}'`); await sleep(650);
  const h = await ev(scan);
  if (h && h.length) hits[s] = [...new Set(h)];
  const d = await ev(dashScan); if (d && d.length) dashes.push(...d);
}
const bad = Object.keys(hits);
console.log(JSON.stringify({ kind: KIND, lang, banned: banned.length, screens: screens.length, hits }, null, 1));
if (!screens.length) { console.error('VERTICAL RENDER FAILED: ' + KIND + ' ' + lang + ' never loaded - 0 screens on attempt ' + attempt + (attempt > 1 ? ' (both attempts), so this is not a flake' : '')); process.exitCode = 1; }
if (dashes.length) { console.error('VERTICAL RENDER FAILED: ' + KIND + ' ' + lang + ' shows an em dash in text from the locale files: ' + dashes.slice(0,3).join(' | ')); process.exitCode = 1; }
else if (bad.length) { console.error('VERTICAL RENDER FAILED: ' + KIND + ' shows banned words on ' + bad.join(', ') + ' (attempt ' + attempt + ')'); process.exitCode = 1; }
else console.log('render clean: ' + KIND + ' - none of ' + banned.length + ' banned words on ' + (screens.length + 1) + ' screens' + (attempt > 1 ? ' (after one retry)' : ''));
ws.close(); chrome.kill('SIGKILL');
