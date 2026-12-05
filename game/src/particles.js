// Lightweight particles: engine trail, scan sparks, discovery bursts, flare motes.
export function createParticles() {
  const list = [];
  return {
    list,
    spawn(x, y, vx, vy, life, size, color) {
      list.push({ x, y, vx, vy, life, maxLife: life, size, color });
    },
    burst(x, y, color, n, speed) {
      for (let i = 0; i < (n || 18); i++) {
        const a = Math.random() * Math.PI * 2;
        const s = (speed || 90) * (0.3 + Math.random() * 0.7);
        this.spawn(x, y, Math.cos(a) * s, Math.sin(a) * s, 0.5 + Math.random() * 0.5, 2 + Math.random() * 3, color);
      }
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= dt;
        if (p.life <= 0) { list.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.98; p.vy *= 0.98;
      }
    },
    clear() { list.length = 0; },
  };
}
