// Probe: is the game loop ticking, and do held keys register?
// Usage: node probe-driver.mjs <url>
const [,, url] = process.argv;
const list = await (await fetch('http://127.0.0.1:9225/json/list')).json();
const page = list.find((t) => t.type === 'page');
if (!page) throw new Error('no page target');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const errors = [];
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const mid = ++id;
  pending.set(mid, { resolve, reject });
  ws.send(JSON.stringify({ id: mid, method, params }));
});
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id).resolve(msg.result); pending.delete(msg.id); }
  else if (msg.method === 'Runtime.exceptionThrown') errors.push(JSON.stringify(msg.params.exceptionDetails).slice(0, 400));
  else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
};
await new Promise((resolve) => { ws.onopen = resolve; });
await send('Page.enable');
await send('Runtime.enable');
await send('Page.navigate', { url });
await send('Page.bringToFront');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2000);
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result.value;
console.log('game defined:', await ev('typeof window.__game'));
console.log('screen:', await ev('window.__game.screen'));
console.log('visibility:', await ev('document.visibilityState'), 'hasFocus:', await ev('document.hasFocus()'));
console.log('raf test:', await send('Runtime.evaluate', { expression: `new Promise((resolve) => { let n = 0; const tick = () => { n++; if (n < 10) requestAnimationFrame(tick); else resolve('raf fired 10x'); }; requestAnimationFrame(tick); setTimeout(() => resolve('timeout, raf fired ' + n + 'x in 2s'), 2000); })`, awaitPromise: true, returnByValue: true }).then((r) => r.result.value));
await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Enter', key: 'Enter', windowsVirtualKeyCode: 13 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'Enter', key: 'Enter', windowsVirtualKeyCode: 13 });
await sleep(500);
console.log('screen after Enter:', await ev('window.__game.screen'));
console.log('time t0:', await ev('window.__game.time'));
await sleep(2000);
console.log('time t0+2s:', await ev('window.__game.time'));
await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'ArrowUp', key: 'ArrowUp', windowsVirtualKeyCode: 38 });
await sleep(1500);
console.log('keys held check:', await ev('JSON.stringify({t: window.__game.time, x: Math.round(window.__game.state.ship.x), y: Math.round(window.__game.state.ship.y), vy: window.__game.state.ship.vy.toFixed(1)})'));
await send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'ArrowUp', key: 'ArrowUp', windowsVirtualKeyCode: 38 });
console.log('errors:', errors.length ? errors.join('\n') : 'none');
process.exit(0);
