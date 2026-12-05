// CDP screenshot driver: navigates the headed Chrome under Xvfb to a URL,
// waits for window.__shotReady, captures a PNG, and reports console errors.
// Usage: node shot-driver.mjs <url> <out.png> [timeoutMs]
import { writeFileSync } from 'node:fs';

const [,, url, out, timeoutArg] = process.argv;
const timeoutMs = Number(timeoutArg) || 20000;

const list = await (await fetch('http://127.0.0.1:9225/json/list')).json();
const page = list.find((t) => t.type === 'page');
if (!page) throw new Error('no page target');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const consoleErrors = [];
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const mid = ++id;
  pending.set(mid, { resolve, reject });
  ws.send(JSON.stringify({ id: mid, method, params }));
});
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id).resolve(msg.result);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(`EXCEPTION: ${JSON.stringify(msg.params.exceptionDetails).slice(0, 600)}`);
  } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    consoleErrors.push(`CONSOLE ERROR: ${msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
  } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
    consoleErrors.push(`LOG ERROR: ${msg.params.entry.text} ${msg.params.entry.url || ''}`);
  }
};
await new Promise((resolve) => { ws.onopen = resolve; });
await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
const deadline = Date.now() + timeoutMs;
let ready = false;
while (Date.now() < deadline) {
  const r = await send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
  if (r && r.result && r.result.value) { ready = true; break; }
  await new Promise((resolve) => setTimeout(resolve, 200));
}
console.log(`shotReady: ${ready}`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log(`saved ${out}`);
console.log(`errors: ${consoleErrors.length ? `\n${consoleErrors.join('\n')}` : 'none'}`);
process.exit(0);
