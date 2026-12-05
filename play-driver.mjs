// CDP live-play driver: opens the game in the headed Chrome under Xvfb,
// launches it with Enter, clicks a site to set autopilot, holds Space to
// scan, and reports the game state and any console errors.
//
// The keys and clicks are the real input path. The clock is driven with the
// game's own __stepFor hook (pause the automatic scheduler, then step the
// real update/draw code synchronously): under Xvfb this Chrome delivers
// almost no animation frames, its timers are throttled, and the machine is
// shared with three other mission coordinators, so wall-clock waits make
// game time advance at an erratic ~0.03-0.4x. Stepping keeps the test fast
// and deterministic without touching the game's rules.
// Usage: node play-driver.mjs [url]
// Exits 0 when a full scan completed end to end, 1 otherwise.
const url = process.argv[2] || 'file:///home/hatch/workspace/make-fun/space-exploration-game/game/index.html?seed=7';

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
  }
};
await new Promise((resolve) => { ws.onopen = resolve; });
await send('Page.enable');
await send('Runtime.enable');
await send('Page.bringToFront');
await send('Page.navigate', { url });
await new Promise((r) => setTimeout(r, 2500));

const evalJs = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true });
  return r && r.result ? r.result.value : undefined;
};
const key = async (type, code, keyName, vk) => {
  await send('Input.dispatchKeyEvent', { type, code, key: keyName, windowsVirtualKeyCode: vk });
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

console.log('screen at load:', await evalJs('window.__game.screen'));
// Launch with Enter.
await key('keyDown', 'Enter', 'Enter', 13);
await key('keyUp', 'Enter', 'Enter', 13);
await sleep(500);
console.log('screen after Enter:', await evalJs('window.__game.screen'));
// Pause the automatic scheduler; the driver steps the clock from here.
await evalJs('window.__pauseLoop()');
// Click Ember Cinder (120, 170) to set autopilot, then step 12 game-seconds.
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 120, y: 170, button: 'left', clickCount: 1 });
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 120, y: 170, button: 'left', clickCount: 1 });
console.log('after 12s stepped flight:', await evalJs('JSON.stringify(window.__stepFor(12))'));
console.log('ship on arrival:', await evalJs('JSON.stringify({x: Math.round(window.__game.state.ship.x), y: Math.round(window.__game.state.ship.y), distToEmber: Math.round(Math.hypot(window.__game.state.ship.x - 120, window.__game.state.ship.y - 170)), fuel: Math.round(window.__game.fuel)})'));
// Hold Space to scan, then step 5 game-seconds (a scan takes 3).
await key('keyDown', 'Space', ' ', 32);
console.log('after 5s stepped scan:', await evalJs('JSON.stringify(window.__stepFor(5))'));
await key('keyUp', 'Space', ' ', 32);
const after = await evalJs('JSON.stringify({screen: window.__game.screen, surveyed: window.__game.surveyed, salvage: window.__game.salvage, fuel: Math.round(window.__game.fuel), hull: Math.round(window.__game.hull), log: window.__game.state.log.entries.map(e => e.text)})');
console.log('after scan:', after);
if (after) {
  // Close the discovery modal with Enter.
  await key('keyDown', 'Enter', 'Enter', 13);
  await key('keyUp', 'Enter', 'Enter', 13);
  await sleep(400);
  console.log('screen after closing discovery:', await evalJs('window.__game.screen'));
}
await evalJs('window.__resumeLoop()');
console.log(`errors: ${consoleErrors.length ? `\n${consoleErrors.join('\n')}` : 'none'}`);
const ok = after && JSON.parse(after).surveyed >= 1 && JSON.parse(after).screen === 'discovery';
console.log(ok ? 'PLAY TEST PASS: a full scan completed end to end.' : 'PLAY TEST FAIL: no scan completed.');
process.exit(ok && consoleErrors.length === 0 ? 0 : 1);
