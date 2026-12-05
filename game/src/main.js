// SABLE REACH — game loop, screen flow, and rules wiring.
// Screens: title → playing ⇄ discovery → victory | gameover. R restarts.
import { W, H, LOG_W, STATION, REPAIR_COST, REPAIR_AMOUNT, UPGRADE_COST, RESCUE_COST, FUEL_DRAIN_PER_S, FUEL_IDLE_DRAIN_PER_S, HULL_FLARE_DAMAGE, HULL_ASTEROID_DAMAGE, STARS_3 } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createParticles } from './particles.js';
import { createShip, updateShip, distanceTo } from './ship.js';
import { createMap, updateMap, sheltered } from './map.js';
import { nearestScannable, updateScan, surveyedCount } from './scan.js';
import { createLog, addLog } from './log.js';
import * as render from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shotName = params.get('shot');

const audio = createAudio();
const particles = createParticles();
let input;

function newGame() {
  const map = createMap(seed);
  return {
    screen: 'title',
    time: 0,
    fuel: 100,
    hull: 100,
    salvage: 0,
    ship: createShip(),
    map,
    log: createLog(),
    particles,
    discovery: null,
    stars: 0,
    gameOverReason: '',
    upgraded: false,
    invuln: 0,
    scanSite: null,
    flareWarn: false,
    rescued: false,
  };
}

let g = newGame();
let lastTs = 0;
let thrustSoundAt = 0;

function setStatus(text) { statusEl.textContent = text; }

function viewModel() {
  return {
    fuel: g.fuel, hull: g.hull, salvage: g.salvage,
    surveyed: surveyedCount(g.map), time: g.time,
    log: g.log, docked: g.ship.docked, upgraded: g.upgraded,
    flareWarn: g.flareWarn, map: g.map, discovery: g.discovery,
    stars: g.stars, gameOverReason: g.gameOverReason,
  };
}

function launch() {
  audio.unlock();
  g.screen = 'playing';
  addLog(g.log, g.time, 'Launched from Haven Anchorage.', 'info');
  setStatus('Launched. Fly to a site and hold Space to scan it.');
}

function restart() {
  g = newGame();
  g.screen = 'playing';
  addLog(g.log, g.time, 'Launched from Haven Anchorage.', 'info');
  setStatus('Launched. Fly to a site and hold Space to scan it.');
}

function closeDiscovery() {
  audio.unlock();
  g.discovery = null;
  if (surveyedCount(g.map) >= 12) {
    g.screen = 'victory';
    g.stars = g.time <= STARS_3[0].time && g.hull >= STARS_3[0].hull ? 3 : g.time <= STARS_3[1].time ? 2 : 1;
    audio.victory();
    addLog(g.log, g.time, `Survey complete — ${g.stars} star${g.stars === 1 ? '' : 's'}.`, 'discovery');
    setStatus(`Survey complete. ${g.stars} stars. Press R to fly again.`);
  } else {
    g.screen = 'playing';
  }
}

function gameOver(reason) {
  g.screen = 'gameover';
  g.gameOverReason = reason;
  audio.defeat();
  addLog(g.log, g.time, reason, 'warn');
  setStatus(`${reason} Press R to try again.`);
}

function doRefuel() {
  if (!g.ship.docked || g.fuel >= 100) return;
  g.fuel = 100;
  addLog(g.log, g.time, 'Refuelled at Haven Anchorage. Tanks full.', 'info');
  audio.coin();
}

function doRepair() {
  if (!g.ship.docked || g.salvage < REPAIR_COST || g.hull >= 100) return;
  g.salvage -= REPAIR_COST;
  g.hull = Math.min(100, g.hull + REPAIR_AMOUNT);
  addLog(g.log, g.time, `Hull patched (+${REPAIR_AMOUNT}) for ${REPAIR_COST} salvage.`, 'info');
  audio.coin();
}

function doUpgrade() {
  if (!g.ship.docked || g.salvage < UPGRADE_COST || g.upgraded) return;
  g.salvage -= UPGRADE_COST;
  g.upgraded = true;
  addLog(g.log, g.time, 'Scanner upgraded — scans run twice as fast.', 'info');
  audio.coin();
}

function onKey(code) {
  audio.unlock();
  if (code === 'KeyM') { audio.toggleMute(); return; }
  if (g.screen === 'title' && (code === 'Enter' || code === 'Space')) { launch(); return; }
  if (g.screen === 'discovery' && (code === 'Enter' || code === 'Space')) { closeDiscovery(); return; }
  if ((g.screen === 'victory' || g.screen === 'gameover') && code === 'KeyR') { restart(); return; }
  if (g.screen !== 'playing') return;
  if (code === 'KeyF') doRefuel();
  if (code === 'KeyH') doRepair();
  if (code === 'KeyU') doUpgrade();
}

// Station service buttons live in the log panel; same layout as render.js.
function stationButtons() {
  const py = H - 196;
  const x = W - LOG_W + 24;
  return [
    { id: 'refuel', x, y: py + 56, w: 120, h: 26 },
    { id: 'repair', x, y: py + 88, w: 120, h: 26 },
    { id: 'upgrade', x, y: py + 120, w: 120, h: 26 },
  ];
}

function onClick(mx, my) {
  audio.unlock();
  if (g.screen === 'title') { launch(); return; }
  if (g.screen === 'discovery') { closeDiscovery(); return; }
  if (g.screen === 'victory' || g.screen === 'gameover') return;
  // Station buttons first.
  if (g.ship.docked && mx >= W - LOG_W) {
    for (const b of stationButtons()) {
      if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
        if (b.id === 'refuel') doRefuel();
        if (b.id === 'repair') doRepair();
        if (b.id === 'upgrade') doUpgrade();
        return;
      }
    }
  }
  // Click on the chart sets an autopilot course.
  if (mx < W - LOG_W && my > 64) {
    g.ship.autopilot = { x: mx, y: my };
  }
}

input = createInput(canvas, onKey, onClick);

function update(dt) {
  if (g.screen !== 'playing') return;
  g.time += dt;
  const ship = g.ship;

  // Thrust + fuel.
  const wasThrusting = ship.thrusting;
  updateShip(ship, input, dt, null);
  if (ship.thrusting) {
    g.fuel = Math.max(0, g.fuel - FUEL_DRAIN_PER_S * dt);
    if (g.time - thrustSoundAt > 0.4) { thrustSoundAt = g.time; audio.thrust(); }
    // Engine trail.
    const bx = ship.x - Math.cos(ship.angle) * 14;
    const by = ship.y - Math.sin(ship.angle) * 14;
    particles.spawn(bx, by, -Math.cos(ship.angle) * 40 + (Math.random() - 0.5) * 20, -Math.sin(ship.angle) * 40 + (Math.random() - 0.5) * 20, 0.35, 2.5, '#ffb347');
  } else {
    g.fuel = Math.max(0, g.fuel - FUEL_IDLE_DRAIN_PER_S * dt);
  }

  // Docked: free slow trickle is not a thing — refuel is a button (F). But
  // docking itself tops a stranded ship's tank to 5% so it can always leave.
  if (ship.docked && g.fuel < 5) g.fuel = 5;

  // Scanning.
  const scanning = input.held('Space');
  const res = updateScan(ship, g.map, scanning, dt, g.upgraded);
  g.scanSite = res && res.site ? res.site : null;
  if (res && res.kind === 'scanning' && Math.random() < 0.3) {
    particles.spawn(res.site.x + (Math.random() - 0.5) * 30, res.site.y + (Math.random() - 0.5) * 30, 0, -20, 0.4, 2, '#5fd3c8');
    if (Math.random() < 0.2) audio.scanTick();
  }
  if (res && res.kind === 'done') {
    const site = res.site;
    g.salvage += site.salvage;
    g.discovery = { site };
    g.screen = 'discovery';
    particles.burst(site.x, site.y, '#e8b64c', 26, 120);
    audio.scanDone();
    // Log the short form (the full discovery text shows in the modal); the
    // log column fits ~44 characters before it truncates.
    addLog(g.log, g.time, `${site.name}: ${site.discovery.split(' — ')[0]} (+${site.salvage})`, 'discovery');
    setStatus(`Discovery: ${site.name}. Press Enter to keep flying.`);
    return;
  }

  // Asteroid collisions.
  if (g.invuln > 0) g.invuln -= dt;
  for (const a of g.map.asteroids) {
    const d = Math.hypot(ship.x - a.x, ship.y - a.y);
    if (d < a.r + 10 && g.invuln <= 0) {
      g.invuln = 1.0;
      g.hull = Math.max(0, g.hull - HULL_ASTEROID_DAMAGE);
      const push = Math.atan2(ship.y - a.y, ship.x - a.x);
      ship.vx += Math.cos(push) * 120; ship.vy += Math.sin(push) * 120;
      particles.burst(ship.x, ship.y, '#ff6b5e', 16, 100);
      audio.bump();
      addLog(g.log, g.time, `Struck an asteroid — hull ${Math.round(g.hull)}%.`, 'warn');
      if (g.hull <= 0) { gameOver('Your hull gave out in the asteroid belt.'); return; }
    }
  }

  // Solar flares.
  const flareEvent = updateMap(g.map, dt);
  if (flareEvent === 'flare-warn') {
    g.flareWarn = true;
    audio.flareWarn();
    addLog(g.log, g.time, 'Solar flare incoming — shelter near a site!', 'warn');
  } else if (flareEvent === 'flare-start') {
    g.flareWarn = false;
    if (sheltered(ship, g.map)) {
      const near = g.map.sites.find((s) => Math.hypot(ship.x - s.x, ship.y - s.y) < s.r + 40);
      addLog(g.log, g.time, `Flare weathered in the shadow of ${near ? near.name : 'a site'}.`, 'info');
    } else {
      g.hull = Math.max(0, g.hull - HULL_FLARE_DAMAGE);
      particles.burst(ship.x, ship.y, '#ff7a3c', 20, 110);
      audio.bump();
      addLog(g.log, g.time, `Solar flare hit the open void — hull ${Math.round(g.hull)}%.`, 'warn');
      if (g.hull <= 0) { gameOver('A solar flare tore the ship apart in open space.'); return; }
    }
  } else if (flareEvent === 'flare') {
    // active flare: nothing more to do each frame.
  }

  // Out of fuel: rescue tug if the player can pay, otherwise lost.
  if (g.fuel <= 0 && !ship.docked) {
    if (g.salvage >= RESCUE_COST) {
      g.salvage -= RESCUE_COST;
      g.fuel = 50;
      ship.vx = 0; ship.vy = 0;
      addLog(g.log, g.time, `Rescue tug refuelled you (−${RESCUE_COST} salvage).`, 'warn');
      audio.coin();
    } else {
      gameOver('Out of fuel, adrift too far from home.');
      return;
    }
  }

  particles.update(dt);
}

function draw(time) {
  const vm = viewModel();
  render.drawChart(ctx, g.map, time);
  for (const s of g.map.sites) render.drawSite(ctx, s, time);
  render.drawAsteroids(ctx, g.map);
  render.drawStation(ctx, time, g.ship.docked);
  if (g.scanSite && !g.scanSite.scanned) render.drawScanBeam(ctx, g.ship, g.scanSite, time);
  render.drawShip(ctx, g.ship, time);
  render.drawFlareOverlay(ctx, g.map.flare, time);
  for (const p of particles.list) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  render.drawHUD(ctx, vm, time);
  render.drawLogPanel(ctx, vm);
  if (g.screen === 'title') render.drawTitle(ctx, vm, time);
  if (g.screen === 'discovery') render.drawDiscovery(ctx, vm);
  if (g.screen === 'victory') render.drawVictory(ctx, vm);
  if (g.screen === 'gameover') render.drawGameOver(ctx, vm);
  if (g.screen === 'playing' && g.scanSite && !g.scanSite.scanned) render.drawScanHint(ctx, g.scanSite);
}

// Frame scheduling: requestAnimationFrame first, with a timer watchdog.
// Some environments never deliver animation frames (a compositor with no
// vsync signal, e.g. Chrome under Xvfb without a window manager): the page
// is visible and focused, yet rAF fires ~0 times a second. The watchdog
// steps the game from a timer when a frame is overdue — but only while the
// page is visible, so a hidden tab still pauses the game instead of draining
// the player's fuel. The generation counter stops a late rAF callback and
// the watchdog from both stepping the same frame.
let gen = 0;
let loopPaused = false;
function schedule() {
  if (loopPaused) return;
  const myGen = ++gen;
  requestAnimationFrame((ts) => { if (myGen === gen) frame(ts); });
  setTimeout(() => {
    if (myGen === gen && document.visibilityState === 'visible') frame(performance.now());
  }, 100);
}

function frame(ts) {
  if (loopPaused) return;
  const dt = Math.min(0.25, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  update(dt);
  draw(ts / 1000);
  schedule();
}

// Driver hooks (test only; real players never touch these). __stepFor runs
// the real update/draw code synchronously for a given number of game
// seconds, so a play test can drive the clock deterministically on a loaded
// or throttled machine instead of waiting on wall time. __pauseLoop stops
// the automatic scheduler while a driver steps, so frames are never
// double-counted.
function stepFor(seconds, dt = 1 / 60) {
  const n = Math.max(0, Math.round(seconds / dt));
  for (let i = 0; i < n; i++) {
    update(dt);
    draw(performance.now() / 1000);
  }
  return { screen: g.screen, surveyed: surveyedCount(g.map), salvage: g.salvage, time: g.time };
}

// Staged screenshots: ?shot=start|play|discovery|end&seed=N builds the scene
// deterministically and flags window.__shotReady when the frame is drawn.
if (shotName) {
  stageShot(g, shotName);
  draw(0);
  window.__shotReady = true;
} else {
  schedule();
}

// Test/driver hooks.
window.__game = {
  get state() { return g; },
  get screen() { return g.screen; },
  get surveyed() { return surveyedCount(g.map); },
  get salvage() { return g.salvage; },
  get fuel() { return g.fuel; },
  get hull() { return g.hull; },
  get time() { return g.time; },
  launch, restart,
};
window.__stepFor = stepFor;
window.__pauseLoop = () => { loopPaused = true; gen++; };
window.__resumeLoop = () => { if (!loopPaused) return; loopPaused = false; schedule(); };
