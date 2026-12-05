// Scanning: hold SPACE (or the on-screen SCAN button) near an unscanned site
// to fill its scan ring. Completing a scan logs the discovery, pays salvage,
// and counts toward the 100% survey goal.
import { SCAN_RANGE, SCAN_TIME_S, SCAN_TIME_UPGRADED_S } from './config.js';

export function nearestScannable(ship, map) {
  let best = null; let bestD = Infinity;
  for (const s of map.sites) {
    if (s.scanned) continue;
    const d = Math.hypot(ship.x - s.x, ship.y - s.y) - s.r;
    if (d < SCAN_RANGE && d < bestD) { best = s; bestD = d; }
  }
  return best;
}

// Returns 'done' with the site when a scan completes, 'scanning' while it
// progresses, or null when nothing is in range. Scan progress decays when
// the button is released.
export function updateScan(ship, map, scanning, dt, upgraded) {
  const site = nearestScannable(ship, map);
  if (!site) return null;
  const need = upgraded ? SCAN_TIME_UPGRADED_S : SCAN_TIME_S;
  if (scanning) {
    site.scan += dt / need;
    if (site.scan >= 1) {
      site.scan = 1; site.scanned = true;
      return { kind: 'done', site };
    }
    return { kind: 'scanning', site };
  }
  if (site.scan > 0) site.scan = Math.max(0, site.scan - dt / 1.5);
  return { kind: 'near', site };
}

export function surveyedCount(map) { return map.sites.filter((s) => s.scanned).length; }
