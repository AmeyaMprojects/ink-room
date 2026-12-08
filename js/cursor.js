// Basketball cursor: follows the pointer, spins with horizontal speed, squashes on press.
// Fine pointers only. Runs its own rAF only while it is still catching up.
export function initCursor() {
  if (!matchMedia('(pointer: fine)').matches) return;
  const el = document.getElementById('cursor'), g = document.getElementById('cursorG');
  if (!el) return;
  document.documentElement.classList.add('has-cursor');
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, rot = 0, sq = 1, running = false;
  const step = () => {
    const vx = tx - x; x += vx * .35; y += (ty - y) * .35; rot += vx * .9; sq += (1 - sq) * .18;
    el.style.transform = `translate(${x}px,${y}px) scale(${sq},${2 - sq})`;
    g.setAttribute('transform', `rotate(${rot % 360} 20 20)`);
    if (Math.abs(tx - x) + Math.abs(ty - y) > .3 || Math.abs(1 - sq) > .01) requestAnimationFrame(step); else running = false;
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(step); } };
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; kick(); }, { passive: true });
  addEventListener('pointerdown', () => { sq = .7; kick(); });
}
