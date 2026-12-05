// Keyboard + mouse input. Keys are tracked by code; clicks are converted to
// map coordinates and handed to the game as "fly here" orders.
export function createInput(canvas, onKey, onClick) {
  const keys = new Set();
  const down = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) onKey(e.code);
    keys.add(e.code);
  };
  const up = (e) => keys.delete(e.code);
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    onClick((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
  });
  return {
    keys,
    held(code) { return keys.has(code); },
    destroy() {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    },
  };
}
