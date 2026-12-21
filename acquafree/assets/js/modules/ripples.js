// Onde d'acqua sul canvas dell'hero: gocce ambientali + increspature al passaggio del puntatore.
// Si ferma quando l'hero non è visibile o la scheda è in background.
export default function ripples(canvas, { reduceMotion }) {
  if (reduceMotion) return;
  const ctx = canvas.getContext('2d');
  const host = canvas.parentElement;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let w = 0, h = 0, rings = [], running = false, raf = 0, last = 0, lastDrop = 0;

  const resize = () => {
    w = host.clientWidth; h = host.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const add = (x, y, max = 160, life = 2600, alpha = 0.35) => {
    if (rings.length > 40) rings.shift();
    rings.push({ x, y, t: 0, max, life, alpha });
  };

  const frame = (now) => {
    const dt = Math.min(now - (last || now), 50); last = now;
    ctx.clearRect(0, 0, w, h);
    if (now - lastDrop > 900) { add(Math.random() * w, Math.random() * h, 120 + Math.random() * 140, 3200, 0.22); lastDrop = now; }
    rings = rings.filter((r) => (r.t += dt) < r.life);
    for (const r of rings) {
      const p = r.t / r.life;
      const ease = 1 - Math.pow(1 - p, 3);
      for (let k = 0; k < 3; k++) {
        const rad = r.max * ease - k * 14;
        if (rad <= 0) continue;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, rad, rad * 0.42, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(139, 238, 245, ${r.alpha * (1 - p) * (1 - k * 0.3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!running && !document.hidden) { running = true; last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  let lastMove = 0;
  host.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastMove < 140) return;
    lastMove = now;
    const r = canvas.getBoundingClientRect();
    add(e.clientX - r.left, e.clientY - r.top, 90, 1800, 0.45);
  }, { passive: true });
  host.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    add(e.clientX - r.left, e.clientY - r.top, 260, 2600, 0.6);
  }, { passive: true });

  new ResizeObserver(resize).observe(host);
  resize();
  new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}
