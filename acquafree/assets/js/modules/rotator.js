// Parola rotante nel titolo dell'hero ("L'acqua è preziosa / vita / buona…").
export default function rotator(el, { reduceMotion }) {
  const words = el.dataset.rotator.split(',');
  const span = el.querySelector('.rotator__word');
  if (reduceMotion || words.length < 2) return;
  el.setAttribute('aria-hidden', 'true');
  // Testo stabile per gli screen reader
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = words[0];
  el.after(sr);
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    span.classList.remove('is-in');
    span.classList.add('is-out');
    setTimeout(() => {
      i = (i + 1) % words.length;
      span.textContent = words[i];
      span.classList.remove('is-out');
      span.classList.add('is-in');
    }, 420);
  }, 2800);
}
