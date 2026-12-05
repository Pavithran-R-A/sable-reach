// Probe autopilot: launch, click Ember Cinder, sample ship state every 2s.
// Usage: node probe-auto.mjs <url>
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
await send('Page.bringToFront');
await send('Page.navigate', { url });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2000);
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result.value;
await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Enter', key: 'Enter', windowsVirtualKeyCode: 13 });
await send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'Enter', key: 'Enter', windowsVirtualKeyCode: 13 });
await sleep(500);
console.log('screen:', await ev('window.__game.screen'));
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 120, y: 170, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 120, y: 170, button: 'left', clickCount: 1 });
for (let i = 0; i < 6; i++) {
  await sleep(2000);
  console.log(`t+${(i + 1) * 2}s:`, await ev('JSON.stringify({time: window.__game.time.toFixed(2), x: Math.round(window.__game.state.ship.x), y: Math.round(window.__game.state.ship.y), vx: Math.round(window.__game.state.ship.vx), vy: Math.round(window.__game.state.ship.vy), thrust: window.__game.state.ship.thrusting, ap: !!window.__game.state.ship.autopilot, fuel: Math.round(window.__game.fuel)})'));
}
console.log('errors:', errors.length ? errors.join('\n') : 'none');
process.exit(0);
