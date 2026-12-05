// The survey ship: thrust physics with drag, mouse-click autopilot, and
// docking at Haven Anchorage.
import { MAP_X0, MAP_X1, MAP_Y0, MAP_Y1, STATION } from './config.js';

const THRUST = 260; // px/s^2
const DRAG = 0.9; // per second exponential
const MAX_SPEED = 240;

export function createShip() {
  return {
    x: STATION.x, y: STATION.y - 70,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,
    autopilot: null, // {x, y} or null
    docked: false,
    thrusting: false,
  };
}

export function updateShip(ship, input, dt, onThrust) {
  let ax = 0, ay = 0;
  const left = input.held('ArrowLeft') || input.held('KeyA');
  const right = input.held('ArrowRight') || input.held('KeyD');
  const up = input.held('ArrowUp') || input.held('KeyW');
  const down = input.held('ArrowDown') || input.held('KeyS');
  if (left) ax -= 1;
  if (right) ax += 1;
  if (up) ay -= 1;
  if (down) ay += 1;

  // Autopilot: match a target velocity that shrinks as the ship nears the
  // clicked point, so it brakes and stops there instead of sailing past it
  // on momentum. Any manual key cancels the autopilot.
  if (ship.autopilot) {
    if (left || right || up || down) {
      ship.autopilot = null;
    } else {
      const dx = ship.autopilot.x - ship.x;
      const dy = ship.autopilot.y - ship.y;
      const d = Math.hypot(dx, dy);
      if (d < 14) {
        ship.autopilot = null;
        ship.vx *= 0.3; ship.vy *= 0.3;
      } else {
        const desired = Math.min(MAX_SPEED, d * 1.5);
        const tvx = (dx / d) * desired;
        const tvy = (dy / d) * desired;
        let dvx = tvx - ship.vx;
        let dvy = tvy - ship.vy;
        const dm = Math.hypot(dvx, dvy);
        const maxDelta = THRUST * dt;
        if (dm > maxDelta) { dvx *= maxDelta / dm; dvy *= maxDelta / dm; }
        ship.vx += dvx; ship.vy += dvy;
        ship.thrusting = dm > 1;
        if (ship.thrusting) ship.angle = Math.atan2(ship.vy, ship.vx);
        if (onThrust && ship.thrusting) onThrust();
        ax = 0; ay = 0; // autopilot drove the velocity directly; skip manual thrust
      }
    }
  }

  const mag = Math.hypot(ax, ay);
  if (!ship.autopilot && mag > 0) {
    ship.thrusting = true;
    ax /= mag; ay /= mag;
    ship.vx += ax * THRUST * dt;
    ship.vy += ay * THRUST * dt;
    ship.angle = Math.atan2(ay, ax);
    if (onThrust) onThrust();
  } else if (!ship.autopilot) {
    ship.thrusting = false;
  }
  const drag = Math.exp(-DRAG * dt);
  ship.vx *= drag; ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) { ship.vx *= MAX_SPEED / speed; ship.vy *= MAX_SPEED / speed; }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Soft clamp to the chart area.
  if (ship.x < MAP_X0 + 14) { ship.x = MAP_X0 + 14; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > MAP_X1 - 14) { ship.x = MAP_X1 - 14; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < MAP_Y0 + 14) { ship.y = MAP_Y0 + 14; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > MAP_Y1 - 14) { ship.y = MAP_Y1 - 14; ship.vy = -Math.abs(ship.vy) * 0.4; }
  // Docking: slow + close to the station.
  const dd = Math.hypot(ship.x - STATION.x, ship.y - STATION.y);
  ship.docked = dd < STATION.r + 26 && speed < 60;
}

export function distanceTo(ship, x, y) { return Math.hypot(ship.x - x, ship.y - y); }
