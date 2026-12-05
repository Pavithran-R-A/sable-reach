// Deterministic staged screenshots (?shot=start|play|discovery|end&seed=N).
// Each shot builds its scene directly from the config values, so the four
// shots are exact, reproducible, and mutually consistent (salvage totals are
// the sums of the scanned sites' values; the log matches the scanned sites).
import { SITES, STATION } from './config.js';
import { addLog } from './log.js';

const SALVAGE = Object.fromEntries(SITES.map((s) => [s.id, s.salvage]));

function markScanned(g, ids) {
  for (const id of ids) {
    const site = g.map.sites.find((s) => s.id === id);
    if (site) { site.scanned = true; site.scan = 1; }
  }
}

function logDiscovery(g, id, clock) {
  const site = g.map.sites.find((s) => s.id === id);
  addLog(g.log, clock, `${site.name}: ${site.discovery.split(' — ')[0]} (+${site.salvage})`, 'discovery');
}

export function stageShot(g, name) {
  g.log.entries.length = 0;
  if (name === 'start') {
    // Title over the untouched chart; ship parked by the station.
    g.screen = 'title';
    g.ship.x = STATION.x + 40; g.ship.y = STATION.y - 60;
    g.ship.angle = -Math.PI / 2;
    return;
  }
  if (name === 'play') {
    // Mid-run: 4 sites scanned, scanning Gloam Spire at 70%, engine lit.
    const scanned = ['ember', 'frostfall', 'choir', 'reef'];
    markScanned(g, scanned);
    g.salvage = scanned.reduce((n, id) => n + SALVAGE[id], 0); // 150
    g.fuel = 82; g.hull = 96; g.time = 192; // 03:12
    g.screen = 'playing';
    const spire = g.map.sites.find((s) => s.id === 'spire');
    spire.scan = 0.7;
    g.scanSite = spire;
    g.ship.x = 290; g.ship.y = 310;
    g.ship.angle = Math.atan2(spire.y - 310, spire.x - 290);
    g.ship.thrusting = true;
    addLog(g.log, 0, 'Launched from Haven Anchorage.', 'info');
    logDiscovery(g, 'ember', 48);
    logDiscovery(g, 'frostfall', 96);
    logDiscovery(g, 'choir', 141);
    logDiscovery(g, 'reef', 168);
    return;
  }
  if (name === 'discovery') {
    // The Hollow Choir scan just completed: modal over the live chart.
    const scanned = ['ember', 'frostfall', 'reef', 'spire', 'choir'];
    markScanned(g, scanned);
    g.salvage = scanned.reduce((n, id) => n + SALVAGE[id], 0); // 195
    g.fuel = 74; g.hull = 96; g.time = 221; // 03:41
    g.screen = 'discovery';
    const choir = g.map.sites.find((s) => s.id === 'choir');
    g.discovery = { site: choir };
    g.ship.x = 500; g.ship.y = 185;
    g.ship.angle = Math.atan2(choir.y - 185, choir.x - 500);
    addLog(g.log, 0, 'Launched from Haven Anchorage.', 'info');
    logDiscovery(g, 'ember', 48);
    logDiscovery(g, 'frostfall', 96);
    logDiscovery(g, 'reef', 168);
    logDiscovery(g, 'spire', 196);
    logDiscovery(g, 'choir', 221);
    return;
  }
  if (name === 'end') {
    // Victory: all 12 scanned, 2 stars (9:20 — past the 8:00 three-star bar).
    markScanned(g, SITES.map((s) => s.id));
    g.salvage = SITES.reduce((n, s) => n + s.salvage, 0); // 515
    g.fuel = 31; g.hull = 88; g.time = 560; // 09:20
    g.screen = 'victory';
    g.stars = 2;
    g.ship.x = STATION.x + 40; g.ship.y = STATION.y - 60;
    addLog(g.log, 0, 'Launched from Haven Anchorage.', 'info');
    const clocks = [48, 96, 141, 168, 196, 221, 268, 305, 349, 402, 455, 512];
    SITES.forEach((s, i) => logDiscovery(g, s.id, clocks[i]));
    addLog(g.log, 560, 'Survey complete — 2 stars.', 'discovery');
    return;
  }
  throw new Error(`unknown shot: ${name}`);
}
