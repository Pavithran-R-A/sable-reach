// All canvas drawing for SABLE REACH: star chart, sites, ship, HUD, log panel,
// title / discovery / victory / game-over overlays. Everything is drawn with
// canvas primitives — no image assets, so the game plays fully offline.
import { W, H, HUD_H, LOG_W, STATION, SECTORS, SITES } from './config.js';
import { fmtClock } from './log.js';

const GOLD = '#e8b64c';
const CREAM = '#f2e8d5';
const DIM = '#9aa7c7';
const TEAL = '#5fd3c8';
const RED = '#ff6b5e';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bar(ctx, x, y, w, h, frac, fill, bg) {
  ctx.fillStyle = bg || 'rgba(255,255,255,0.14)';
  roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, Math.max(h, w * Math.max(0, Math.min(1, frac))), h, h / 2); ctx.fill();
}

export function drawChart(ctx, map, time) {
  // Deep space background.
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a0e1e'); bg.addColorStop(0.55, '#0d1126'); bg.addColorStop(1, '#120e24');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W - LOG_W, H);
  // Nebulae.
  for (const n of map.nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    g.addColorStop(0, `hsla(${n.hue}, 70%, 45%, ${n.a * 0.35})`);
    g.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  // Stars with a slow twinkle.
  for (const s of map.stars) {
    const a = 0.45 + 0.4 * Math.sin(time * 1.4 + s.tw);
    ctx.fillStyle = s.warm ? `rgba(255, 214, 160, ${a})` : `rgba(210, 226, 255, ${a})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  // Sector labels.
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(154, 167, 199, 0.55)';
  for (const sec of SECTORS) ctx.fillText(sec.name, sec.x, sec.y);
  // Faint chart grid.
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let x = 100; x < 940; x += 100) { ctx.beginPath(); ctx.moveTo(x, HUD_H); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 160; y < H; y += 100) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(940, y); ctx.stroke(); }
}

function drawPlanet(ctx, s, time) {
  const palette = {
    ember: ['#ff9a3d', '#c33d1e', '#5e1a0c'],
    frostfall: ['#cfeaff', '#7fb8e8', '#2e5a8a'],
    spire: ['#b9a7ff', '#6a4fd0', '#2e1f66'],
    brindle: ['#7fe0c3', '#1f7a6d', '#0b3d36'],
    lantern: ['#ffe9a8', '#d99a2b', '#6b3d08'],
  }[s.id] || ['#cccccc', '#888888', '#444444'];
  const g = ctx.createRadialGradient(s.x - s.r * 0.35, s.y - s.r * 0.4, s.r * 0.1, s.x, s.y, s.r);
  g.addColorStop(0, palette[0]); g.addColorStop(0.6, palette[1]); g.addColorStop(1, palette[2]);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  // Surface bands.
  ctx.save();
  ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(s.x - s.r, s.y - s.r * 0.2, s.r * 2, s.r * 0.28);
  ctx.fillRect(s.x - s.r, s.y + s.r * 0.35, s.r * 2, s.r * 0.2);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.ellipse(s.x - s.r * 0.3, s.y - s.r * 0.45, s.r * 0.28, s.r * 0.14, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (s.id === 'spire') {
    ctx.strokeStyle = 'rgba(210, 190, 255, 0.75)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r * 1.7, s.r * 0.42, -0.35, 0, Math.PI * 2); ctx.stroke();
  }
  if (s.id === 'ember') {
    ctx.fillStyle = `rgba(255, 120, 40, ${0.5 + 0.4 * Math.sin(time * 3)})`;
    ctx.beginPath(); ctx.arc(s.x + s.r * 0.4, s.y + s.r * 0.25, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDerelict(ctx, s, time) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#8a94a8';
  ctx.fillRect(-s.r, -7, s.r * 2, 14);
  ctx.fillStyle = '#5a6274';
  ctx.fillRect(-s.r * 0.5, -13, s.r, 6);
  ctx.fillStyle = '#3c4252';
  ctx.beginPath(); ctx.moveTo(s.r, -7); ctx.lineTo(s.r + 12, 0); ctx.lineTo(s.r, 7); ctx.closePath(); ctx.fill();
  const blink = Math.sin(time * 2.2) > 0;
  ctx.fillStyle = blink ? '#ff5e4d' : '#7a2d24';
  ctx.beginPath(); ctx.arc(-s.r * 0.4, -9, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawAnomaly(ctx, s, time) {
  for (let i = 0; i < 3; i++) {
    const a0 = time * 0.9 + (i * Math.PI * 2) / 3;
    ctx.strokeStyle = `hsla(${280 + i * 25}, 80%, 70%, ${0.85 - i * 0.2})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r * (0.45 + i * 0.28), a0, a0 + Math.PI * 1.1);
    ctx.stroke();
  }
  ctx.fillStyle = '#e9dcff';
  ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill();
}

function drawCache(ctx, s, time) {
  const rngSeed = s.x * 7 + s.y * 13;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rngSeed;
    const d = s.r * 0.55;
    const x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d;
    ctx.fillStyle = i % 2 ? '#a08b62' : '#7d6b4d';
    ctx.beginPath(); ctx.arc(x, y, 6 + (i % 3) * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = `rgba(232, 182, 76, ${0.5 + 0.5 * Math.sin(time * 2.5)})`;
  ctx.beginPath(); ctx.arc(s.x, s.y, 3.5, 0, Math.PI * 2); ctx.fill();
}

function drawSite(ctx, s, time) {
  // Scan-range halo for unscanned sites.
  if (!s.scanned) {
    ctx.strokeStyle = 'rgba(95, 211, 200, 0.20)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 14, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (s.kind === 'planet') drawPlanet(ctx, s, time);
  else if (s.kind === 'derelict') drawDerelict(ctx, s, time);
  else if (s.kind === 'anomaly') drawAnomaly(ctx, s, time);
  else drawCache(ctx, s, time);
  // Scan progress ring.
  if (s.scan > 0 && !s.scanned) {
    ctx.strokeStyle = TEAL; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 8, -Math.PI / 2, -Math.PI / 2 + s.scan * Math.PI * 2); ctx.stroke();
  }
  // Scanned check badge.
  if (s.scanned) {
    ctx.fillStyle = TEAL;
    ctx.beginPath(); ctx.arc(s.x + s.r * 0.7, s.y - s.r * 0.7, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#06231f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s.x + s.r * 0.7 - 4, s.y - s.r * 0.7); ctx.lineTo(s.x + s.r * 0.7 - 1, s.y - s.r * 0.7 + 3); ctx.lineTo(s.x + s.r * 0.7 + 5, s.y - s.r * 0.7 - 4); ctx.stroke();
  }
  // Label.
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillText(s.name, s.x + 1, s.y + s.r + 17);
  ctx.fillStyle = s.scanned ? 'rgba(154,167,199,0.75)' : CREAM;
  ctx.fillText(s.name, s.x, s.y + s.r + 16);
}

function drawStation(ctx, time, docked) {
  const { x, y, r } = STATION;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c9d2e8';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7c86a0';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + time * 0.15;
    ctx.fillStyle = '#9aa7c7';
    ctx.fillRect(Math.cos(a) * r - 3, Math.sin(a) * r - 3, 6, 6);
  }
  ctx.restore();
  if (docked) {
    ctx.strokeStyle = `rgba(232, 182, 76, ${0.6 + 0.4 * Math.sin(time * 4)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r + 10, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillText(STATION.name, x + 1, y + r + 17);
  ctx.fillStyle = CREAM; ctx.fillText(STATION.name, x, y + r + 16);
}

function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flick = 14 + Math.sin(time * 40) * 5;
    const g = ctx.createLinearGradient(-12, 0, -12 - flick, 0);
    g.addColorStop(0, 'rgba(255, 200, 90, 0.95)'); g.addColorStop(1, 'rgba(255, 90, 40, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(-12 - flick, 0); ctx.lineTo(-12, 5); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e8ecf7';
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, -10); ctx.lineTo(-7, 0); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5fd3c8';
  ctx.beginPath(); ctx.arc(4, 0, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(95, 211, 200, 0.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, -10); ctx.lineTo(-7, 0); ctx.lineTo(-12, 10); ctx.closePath(); ctx.stroke();
  ctx.restore();
  // Autopilot target marker.
  if (ship.autopilot) {
    ctx.strokeStyle = 'rgba(232, 182, 76, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(ship.autopilot.x, ship.autopilot.y, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ship.autopilot.x - 12, ship.autopilot.y); ctx.lineTo(ship.autopilot.x + 12, ship.autopilot.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ship.autopilot.x, ship.autopilot.y - 12); ctx.lineTo(ship.autopilot.x, ship.autopilot.y + 12); ctx.stroke();
  }
}

function drawAsteroids(ctx, map) {
  for (const a of map.asteroids) {
    ctx.save();
    ctx.translate(a.x, a.y); ctx.rotate(a.rot);
    ctx.fillStyle = '#6d5f4a';
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const rr = a.r * (0.8 + ((i * 37) % 10) / 40);
      const px = Math.cos(ang) * rr, py = Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.arc(-a.r * 0.25, -a.r * 0.3, a.r * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawHUD(ctx, g, time) {
  ctx.fillStyle = '#0b0f1f';
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, HUD_H - 0.5); ctx.lineTo(W, HUD_H - 0.5); ctx.stroke();
  ctx.textBaseline = 'alphabetic';
  // Wordmark.
  ctx.textAlign = 'left';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('SABLE REACH', 16, 28);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('survey the dark sector', 16, 46);
  // Resource chips.
  const chips = [
    { label: 'FUEL', frac: g.fuel / 100, color: g.fuel < 25 ? RED : '#ffb347', text: `${Math.round(g.fuel)}%` },
    { label: 'HULL', frac: g.hull / 100, color: g.hull < 30 ? RED : '#7fe0a8', text: `${Math.round(g.hull)}%` },
  ];
  let x = 250;
  for (const c of chips) {
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(c.label, x, 24);
    bar(ctx, x, 30, 110, 10, c.frac, c.color);
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = CREAM;
    ctx.textAlign = 'left';
    ctx.fillText(c.text, x + 116, 40);
    x += 190;
  }
  // Salvage.
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.moveTo(x + 8, 26); ctx.lineTo(x + 14, 32); ctx.lineTo(x + 8, 38); ctx.lineTo(x + 2, 32); ctx.closePath(); ctx.fill();
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('SALVAGE', x + 20, 24);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(String(g.salvage), x + 20, 42);
  x += 130;
  // Survey progress.
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('SURVEY', x, 24);
  bar(ctx, x, 30, 100, 10, g.surveyed / 12, TEAL);
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(`${g.surveyed}/12  ${Math.round((g.surveyed / 12) * 100)}%`, x + 106, 40);
  // Flare warning (low in the bar, clear of the chips).
  if (g.flareWarn) {
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = `rgba(255, 107, 94, ${0.6 + 0.4 * Math.sin(time * 6)})`;
    ctx.fillText('⚠ SOLAR FLARE — SHELTER NEAR A SITE', W - LOG_W - 16, 58);
    ctx.textAlign = 'left';
  }
}

function drawLogPanel(ctx, g) {
  const x0 = W - LOG_W;
  ctx.fillStyle = '#0d1226';
  ctx.fillRect(x0, 0, LOG_W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.moveTo(x0 + 0.5, 0); ctx.lineTo(x0 + 0.5, H); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText("SHIP'S LOG", x0 + 16, 30);
  ctx.textAlign = 'right';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(`MISSION ${fmtClock(g.time)}`, W - 16, 30);
  ctx.textAlign = 'left';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('every discovery, as it happens', x0 + 16, 48);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.moveTo(x0 + 16, 58); ctx.lineTo(W - 16, 58); ctx.stroke();
  let y = 80;
  const entries = g.log.entries.slice(-14);
  ctx.font = '12px system-ui, sans-serif';
  for (const e of entries) {
    ctx.fillStyle = e.kind === 'discovery' ? GOLD : e.kind === 'warn' ? RED : DIM;
    ctx.fillText(e.t, x0 + 16, y);
    ctx.fillStyle = e.kind === 'discovery' ? CREAM : '#c7d0e8';
    const text = e.text.length > 44 ? e.text.slice(0, 43) + '…' : e.text;
    ctx.fillText(text, x0 + 56, y);
    y += 20;
  }
  if (entries.length === 0) {
    ctx.fillStyle = DIM;
    ctx.fillText('No discoveries yet.', x0 + 16, y);
    ctx.fillText('Fly to a site and hold SPACE', x0 + 16, y + 20);
    ctx.fillText('to scan it.', x0 + 16, y + 40);
  }
  // Station panel (bottom of the log column, above the controls footer).
  const py = H - 196;
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  roundRect(ctx, x0 + 12, py, LOG_W - 24, 150, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(232, 182, 76, 0.35)';
  ctx.lineWidth = 1;
  roundRect(ctx, x0 + 12, py, LOG_W - 24, 150, 10); ctx.stroke();
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('HAVEN ANCHORAGE', x0 + 24, py + 22);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = g.docked ? '#7fe0a8' : DIM;
  ctx.fillText(g.docked ? '● docked — services open' : '○ dock to use services', x0 + 24, py + 40);
  const btns = [
    { key: 'F', label: 'REFUEL', note: 'free', can: g.docked && g.fuel < 100, id: 'refuel' },
    { key: 'H', label: 'REPAIR +40', note: '20 salvage', can: g.docked && g.salvage >= REPAIR_COST && g.hull < 100, id: 'repair' },
    { key: 'U', label: 'SCANNER ×2', note: '60 salvage', can: g.docked && g.salvage >= 60 && !g.upgraded, id: 'upgrade' },
  ];
  let by = py + 56;
  for (const b of btns) {
    ctx.fillStyle = b.can ? 'rgba(95, 211, 200, 0.16)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, x0 + 24, by, 120, 26, 6); ctx.fill();
    ctx.strokeStyle = b.can ? 'rgba(95, 211, 200, 0.5)' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, x0 + 24, by, 120, 26, 6); ctx.stroke();
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillStyle = b.can ? TEAL : DIM;
    ctx.fillText(`[${b.key}] ${b.label}`, x0 + 32, by + 17);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(b.note, x0 + 156, by + 17);
    by += 32;
  }
  // Controls footer.
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('WASD / arrows — thrust    Click — set course', x0 + 16, H - 28);
  ctx.fillText('SPACE — scan    M — mute', x0 + 16, H - 12);
}

function drawScanBeam(ctx, ship, site, time) {
  ctx.strokeStyle = `rgba(95, 211, 200, ${0.5 + 0.3 * Math.sin(time * 8)})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(ship.x, ship.y); ctx.lineTo(site.x, site.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = TEAL;
  ctx.beginPath(); ctx.arc(site.x, site.y, 3, 0, Math.PI * 2); ctx.fill();
}

function drawFlareOverlay(ctx, flare, time) {
  if (flare.active > 0) {
    ctx.fillStyle = `rgba(255, 120, 60, ${0.10 + 0.05 * Math.sin(time * 10)})`;
    ctx.fillRect(0, HUD_H, W - LOG_W, H - HUD_H);
  }
}

export function drawTitle(ctx, g, time) {
  // Dim the chart behind the title; the ship and planets stay visible.
  ctx.fillStyle = 'rgba(6, 8, 18, 0.62)';
  ctx.fillRect(0, HUD_H, W - LOG_W, H - HUD_H);
  const cx = (W - LOG_W) / 2;
  ctx.textAlign = 'center';
  ctx.font = '700 64px Georgia, serif';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText('SABLE REACH', cx + 3, 253);
  ctx.fillStyle = GOLD;
  ctx.fillText('SABLE REACH', cx, 250);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = CREAM;
  ctx.fillText('Chart the dark sector. Bring every secret home.', cx, 292);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c7d0e8';
  ctx.fillText('12 sites to survey  •  fuel, hull and salvage to manage  •  solar flares to dodge', cx, 340);
  ctx.fillStyle = `rgba(232, 182, 76, ${0.7 + 0.3 * Math.sin(time * 3)})`;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO LAUNCH', cx, 396);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('WASD / arrows — thrust      Click — set course      SPACE — scan      F/H/U — station services', cx, 436);
  ctx.fillText('Best run: survey all 12 sites. Three stars for a fast, careful flight.', cx, 458);
}

export function drawDiscovery(ctx, g) {
  ctx.fillStyle = 'rgba(6, 8, 18, 0.55)';
  ctx.fillRect(0, HUD_H, W - LOG_W, H - HUD_H);
  const w = 620, h = 250;
  const x = (W - LOG_W - w) / 2, y = 210;
  ctx.fillStyle = '#12172e';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('— DISCOVERY —', (W - LOG_W) / 2, y + 34);
  ctx.font = '700 26px Georgia, serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(g.discovery.site.name, (W - LOG_W) / 2, y + 74);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c7d0e8';
  wrapText(ctx, g.discovery.site.discovery, (W - LOG_W) / 2, y + 108, 540, 20);
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`+${g.discovery.site.salvage} SALVAGE`, (W - LOG_W) / 2, y + 168);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`Survey ${g.surveyed}/12  •  Press ENTER or click to keep flying`, (W - LOG_W) / 2, y + 206);
}

function wrapText(ctx, text, cx, y, maxW, lh) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lh));
}

export function drawVictory(ctx, g) {
  ctx.fillStyle = 'rgba(6, 8, 18, 0.72)';
  ctx.fillRect(0, HUD_H, W - LOG_W, H - HUD_H);
  const cx = (W - LOG_W) / 2;
  ctx.textAlign = 'center';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('SECTOR SURVEYED', cx, 170);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = CREAM;
  ctx.fillText('Every site charted. The Reach has no more secrets from you.', cx, 202);
  // Stars.
  for (let i = 0; i < 3; i++) {
    const sx = cx - 90 + i * 90, sy = 258;
    drawStar(ctx, sx, sy, 30, i < g.stars ? GOLD : 'rgba(255,255,255,0.18)');
  }
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(`Time ${fmtClock(g.time)}    Salvage ${g.salvage}    Hull ${Math.round(g.hull)}%`, cx, 316);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('Press R to fly the sector again', cx, 344);
  // Discoveries list, two columns.
  const names = g.map.sites.map((s) => s.name);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const colX = [cx - 260, cx + 10];
  names.forEach((n, i) => {
    const x = colX[Math.floor(i / 6)], y = 398 + (i % 6) * 22;
    ctx.fillStyle = TEAL;
    ctx.fillText('✓', x, y);
    ctx.fillStyle = '#c7d0e8';
    ctx.fillText(n, x + 18, y);
  });
  ctx.textAlign = 'center';
}

function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

export function drawGameOver(ctx, g) {
  ctx.fillStyle = 'rgba(6, 8, 18, 0.78)';
  ctx.fillRect(0, HUD_H, W - LOG_W, H - HUD_H);
  const cx = (W - LOG_W) / 2;
  ctx.textAlign = 'center';
  ctx.font = '700 38px Georgia, serif';
  ctx.fillStyle = RED;
  ctx.fillText('THE REACH KEEPS ITS SECRETS', cx, 260);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(g.gameOverReason || 'Your ship is lost.', cx, 300);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`Surveyed ${g.surveyed}/12 sites  •  Salvage ${g.salvage}`, cx, 340);
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = CREAM;
  ctx.fillText('Press R to try again', cx, 388);
}

export function drawScanHint(ctx, site) {
  const cx = (W - LOG_W) / 2;
  ctx.textAlign = 'center';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillStyle = `rgba(95, 211, 200, ${0.75 + 0.25 * Math.sin(Date.now() / 300)})`;
  ctx.fillText(`HOLD SPACE TO SCAN ${site.name.toUpperCase()}`, cx, H - 18);
}

export { drawStation, drawShip, drawAsteroids, drawSite, drawScanBeam, drawFlareOverlay, drawHUD, drawLogPanel };
