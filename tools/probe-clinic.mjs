/* Render the local clinic build in headless Chrome and read the rendered text of every screen.
   Fails loudly if a gym word is on a clinic screen. Usage: node tools/probe-clinic.mjs [ar|en|fr] */
import { spawn } from 'node:child_process';
const lang = process.argv[2] || 'ar';
const file = '/workspace/seera-work/clinic' + (lang === 'en' ? '-en' : '') + '/index.html';
const port = 9600 + Math.floor(Math.random() * 300);
const chrome = spawn('google-chrome', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=/tmp/pc-' + port,
  '--window-size=1440,900', '--hide-scrollbars', '--allow-file-access-from-files', '--no-first-run', '--disable-gpu', 'file://' + file], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tg = null;
for (let i = 0; i < 40 && !tg; i++) { try { const j = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json(); tg = j.find((x) => x.type === 'page'); } catch (e) {} if (!tg) await sleep(250); }
const ws = new WebSocket(tg.webSocketDebuggerUrl);
let id = 0; const pend = new Map();
const send = (m, p = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
await new Promise((r) => (ws.onopen = r));
await send('Runtime.enable'); await sleep(1800);
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r && r.result ? r.result.value : undefined; };
await ev("(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/تجريبية|demo|démo/i.test(x.textContent)); if(b)b.click(); return !!b;})()");
await sleep(1800);
const bad = await ev(`(()=>{const banned=${JSON.stringify(["حضور","مرتجع","استرجاع","مرتجعات","باقة","باقات","تجميد","عضوي","عضويات","عضو","أعضاء","اشتراك","اشتراكات","مدرب","كلاس","حصة","حصص","فرع","QR","refund","attendance","membership","package","freeze","trainer"])};
const out={}; const links=[...document.querySelectorAll('#nav a')];
const scan=(label)=>{const t=document.body.innerText; const hit=[]; for(const w of banned){ if(t.includes(w)) hit.push(w);} if(hit.length) out[label]=[...new Set(hit)];};
scan('current');
return {nav:links.length, hits:out, text:document.body.innerText.slice(0,200)};})()`);
const screens = await ev("(()=>[...document.querySelectorAll('#nav a')].map(a=>a.getAttribute('data-go')).filter(Boolean))()");
const all = { nav: bad && bad.nav, hits: Object.assign({}, bad && bad.hits) };
for (const s of screens || []) {
  await ev(`(()=>{location.hash='#${s}'; return 1;})()`); await sleep(700);
  const h = await ev(`(()=>{const banned=${JSON.stringify(["حضور","مرتجع","استرجاع","مرتجعات","باقة","باقات","تجميد","عضوي","عضويات","عضو","أعضاء","اشتراك","اشتراكات","مدرب","كلاس","حصة","حصص","فرع","QR","refund","attendance","membership","package","freeze","trainer"])};
    const t=document.body.innerText; return banned.filter(w=>t.includes(w));})()`);
  if (h && h.length) all.hits[s] = [...new Set(h)];
}
const hitScreens = Object.keys(all.hits || {});
console.log(JSON.stringify(all, null, 1));
if (hitScreens.length) { console.error('CLINIC RENDER FAILED: gym words on ' + hitScreens.join(', ')); process.exitCode = 1; }
else console.log('clinic render: clean - no gym word on any of ' + ((screens || []).length + 1) + ' screens');
ws.close(); chrome.kill('SIGKILL');
