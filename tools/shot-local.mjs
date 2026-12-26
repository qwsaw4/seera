/* Render a local build file in headless Chrome, run a click script, and save a screenshot.
   Usage: node tools/shot-local.mjs <file-url> <out.png> [js-expression] */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [url, out, expr, size] = process.argv.slice(2);
const [W, H] = (size || '1440x900').split('x');
const port = 9222 + Math.floor(Math.random() * 400);
const prof = '/tmp/cprof-' + port;
const chrome = spawn('google-chrome', ['--headless=new', '--remote-debugging-port=' + port,
  '--user-data-dir=' + prof, '--window-size=' + W + ',' + H, '--hide-scrollbars', '--allow-file-access-from-files',
  '--no-first-run', '--disable-gpu', url], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function targets() {
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch('http://127.0.0.1:' + port + '/json/list'); const j = await r.json(); if (j.length) return j; } catch (e) {}
    await sleep(250);
  }
  throw new Error('chrome did not start');
}
const t = (await targets()).find((x) => x.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
await new Promise((r) => (ws.onopen = r));
await send('Runtime.enable'); await send('Page.enable');
await sleep(1800);
if (expr) { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r && r.result) console.log('eval:', JSON.stringify(r.result.value ?? r.result.description ?? '').slice(0, 400)); }
await sleep(1500);
const shot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('wrote', out, fs.statSync(out).size);
ws.close(); chrome.kill('SIGKILL');
