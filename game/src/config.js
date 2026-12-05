// SABLE REACH — configuration: canvas, map layout, sites, balance.
// Original game. No external assets; everything is drawn on canvas.
export const W = 1280;
export const H = 720;
export const HUD_H = 64; // top bar height
export const LOG_W = 340; // right-hand ship's log panel width
export const MAP_X0 = 0;
export const MAP_X1 = W - LOG_W; // 940
export const MAP_Y0 = HUD_H;
export const MAP_Y1 = H;

export const FUEL_DRAIN_PER_S = 0.55; // while thrusting
export const FUEL_IDLE_DRAIN_PER_S = 0.02;
export const HULL_FLARE_DAMAGE = 12; // per flare, when unsheltered
export const HULL_ASTEROID_DAMAGE = 9; // per rock hit
export const SCAN_TIME_S = 3.0;
export const SCAN_TIME_UPGRADED_S = 1.6;
export const SCAN_RANGE = 92; // px from a site centre to start scanning
export const REPAIR_COST = 20; // salvage per 40 hull
export const REPAIR_AMOUNT = 40;
export const UPGRADE_COST = 60; // scanner upgrade
export const RESCUE_COST = 50; // salvage to call a rescue tug when stranded
export const FLARE_EVERY_S = 50;
export const FLARE_WARN_S = 4;

// The 12 survey sites. kind: planet | derelict | anomaly | cache.
// salvage: what a completed scan pays. discovery: the log line it yields.
export const SITES = [
  { id: 'ember', name: 'Ember Cinder', kind: 'planet', x: 120, y: 170, r: 34, salvage: 40, discovery: 'Cinder Forge relic — a furnace-heart still warm after a thousand years.' },
  { id: 'frostfall', name: 'Frostfall', kind: 'planet', x: 300, y: 130, r: 30, salvage: 35, discovery: 'Frozen archive — a library of ice, its records intact.' },
  { id: 'choir', name: 'The Hollow Choir', kind: 'derelict', x: 470, y: 150, r: 26, salvage: 45, discovery: 'Choir-ship log — the crew sang to the dark, and something sang back.' },
  { id: 'eye', name: "The Watcher's Eye", kind: 'anomaly', x: 640, y: 140, r: 28, salvage: 50, discovery: 'Signal echo — a repeating pattern that is not a star, not a beacon, not a mistake.' },
  { id: 'reef', name: 'Tressel Reef', kind: 'cache', x: 800, y: 170, r: 30, salvage: 30, discovery: 'Ore cache — raw tressite, enough to plate a small fleet.' },
  { id: 'spire', name: 'Gloam Spire', kind: 'planet', x: 180, y: 330, r: 36, salvage: 45, discovery: 'Spire monolith — a tower with no door, counting down to nothing.' },
  { id: 'yard', name: 'The Quiet Yard', kind: 'derelict', x: 400, y: 330, r: 26, salvage: 40, discovery: 'Yard manifest — twelve hulls built here, eleven accounted for.' },
  { id: 'kestrel', name: "Kestrel's Fall", kind: 'anomaly', x: 590, y: 340, r: 28, salvage: 50, discovery: 'Black box — the last words of a ship that fell upward.' },
  { id: 'brindle', name: 'Brindle Deep', kind: 'planet', x: 780, y: 340, r: 34, salvage: 45, discovery: 'Deep survey — an ocean that glows when nobody is watching.' },
  { id: 'gate', name: 'Ashen Gate', kind: 'derelict', x: 250, y: 520, r: 26, salvage: 45, discovery: 'Gate key — a key for a door the sector forgot to build.' },
  { id: 'drift', name: 'Sable Drift', kind: 'cache', x: 560, y: 520, r: 30, salvage: 30, discovery: 'Drift cache — a smuggler’s stash, owner long gone.' },
  { id: 'lantern', name: 'The Last Lantern', kind: 'planet', x: 820, y: 540, r: 36, salvage: 60, discovery: 'Lantern core — the dead star’s heart, still lit from inside.' },
];

// Home station: refuel (free) + repair (salvage) + scanner upgrade.
export const STATION = { x: 460, y: 620, r: 30, name: 'Haven Anchorage' };

// Sector labels drawn on the star chart.
export const SECTORS = [
  { name: 'THE EMBER FLATS', x: 60, y: 92 },
  { name: 'THE HOLLOW REACH', x: 420, y: 92 },
  { name: 'THE PALE VERGE', x: 700, y: 92 },
];

// Asteroid belt: drifting rocks between the middle and east of the chart.
export const BELT = { x0: 640, x1: 900, y0: 380, y1: 620, count: 14 };

export const STARS_3 = [
  { time: 480, hull: 50 }, // 3 stars: under 8:00 and hull above 50%
  { time: 720, hull: 0 }, // 2 stars: under 12:00
];
