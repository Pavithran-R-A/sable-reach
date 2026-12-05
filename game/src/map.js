// The star chart: sites, the drifting asteroid belt, and solar flares.
// Sites are fixed (hand-placed in config); asteroids and the starfield are
// seeded so a given seed always draws the same chart.
import { SITES, BELT, FLARE_EVERY_S, FLARE_WARN_S } from './config.js';
import { mulberry32, range } from './random.js';

export function createMap(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 220; i++) {
    stars.push({
      x: rng() * 940, y: 64 + rng() * 656,
      r: 0.4 + rng() * 1.4,
      tw: rng() * Math.PI * 2,
      warm: rng() < 0.25,
    });
  }
  const nebulae = [];
  const hues = [[265, 0.55], [200, 0.5], [15, 0.45], [320, 0.4]];
  for (let i = 0; i < 7; i++) {
    const h = hues[i % hues.length];
    nebulae.push({ x: 60 + rng() * 820, y: 100 + rng() * 560, r: 90 + rng() * 150, hue: h[0], a: h[1] * (0.5 + rng() * 0.5) });
  }
  const asteroids = [];
  for (let i = 0; i < BELT.count; i++) {
    asteroids.push({
      x: range(rng, BELT.x0, BELT.x1), y: range(rng, BELT.y0, BELT.y1),
      vx: range(rng, -14, 14), vy: range(rng, -10, 10),
      r: 7 + rng() * 11, rot: rng() * Math.PI * 2, vr: range(rng, -0.6, 0.6),
    });
  }
  return {
    stars, nebulae, asteroids,
    sites: SITES.map((s) => ({ ...s, scanned: false, scan: 0 })),
    flare: { next: FLARE_EVERY_S, warn: 0, active: 0 },
  };
}

export function updateMap(map, dt) {
  for (const a of map.asteroids) {
    a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vr * dt;
    if (a.x < BELT.x0 - 20) a.x = BELT.x1 + 20;
    if (a.x > BELT.x1 + 20) a.x = BELT.x0 - 20;
    if (a.y < BELT.y0 - 20) a.y = BELT.y1 + 20;
    if (a.y > BELT.y1 + 20) a.y = BELT.y0 - 20;
  }
  const f = map.flare;
  if (f.active > 0) { f.active -= dt; return 'flare'; }
  if (f.warn > 0) { f.warn -= dt; if (f.warn <= 0) f.active = 3.5; return 'flare-start'; }
  f.next -= dt;
  if (f.next <= 0) { f.warn = FLARE_WARN_S; f.next = FLARE_EVERY_S; return 'flare-warn'; }
  return null;
}

// A site shelters the ship from a flare when the ship is inside its scan range.
export function sheltered(ship, map) {
  return map.sites.some((s) => Math.hypot(ship.x - s.x, ship.y - s.y) < s.r + 40);
}
