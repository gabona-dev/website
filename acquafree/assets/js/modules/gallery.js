// Galleria della scheda prodotto: miniature, frecce da tastiera e swipe.
export default function gallery(root) {
  const slides = [...root.querySelectorAll('[data-slide]')];
  const thumbs = [...root.querySelectorAll('[data-thumb]')];
  if (slides.length < 2) return;
  let current = 0;
  const show = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => { s.hidden = k !== current; s.classList.toggle('is-active', k === current); });
    thumbs.forEach((t, k) => { t.classList.toggle('is-active', k === current); t.toggleAttribute('aria-current', k === current); });
  };
  thumbs.forEach((t) => t.addEventListener('click', () => show(Number(t.dataset.thumb))));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });
  const main = root.querySelector('.gallery__main');
  let x0 = null;
  main.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  main.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });
}
