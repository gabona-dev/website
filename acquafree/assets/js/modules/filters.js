// Filtri del catalogo: ambiente, tipo di acqua e formato. Stato sincronizzato con l'URL (?linea=casa).
export default function filters(form) {
  const cards = [...document.querySelectorAll('[data-grid] [data-product]')];
  const countOut = form.querySelector('[data-count-out]');
  const countLabel = form.querySelector('[data-count-label]');
  const empty = document.querySelector('[data-empty]');
  const reset = form.querySelector('[data-reset]');

  // Stato iniziale dall'URL
  const params = new URLSearchParams(location.search);
  const linea = params.get('linea');
  if (linea) { const r = form.querySelector(`input[name="linea"][value="${CSS.escape(linea)}"]`); if (r) r.checked = true; }
  const formato = params.get('formato');
  if (formato) form.elements.formato.value = formato;
  (params.get('acqua') || '').split(',').filter(Boolean).forEach((a) => {
    const c = form.querySelector(`input[name="acqua"][value="${CSS.escape(a)}"]`);
    if (c) c.checked = true;
  });

  const apply = (animate = true) => {
    const line = form.querySelector('input[name="linea"]:checked')?.value || '';
    const fmt = form.elements.formato.value;
    const waters = [...form.querySelectorAll('input[name="acqua"]:checked')].map((c) => c.value);
    let n = 0;
    cards.forEach((card) => {
      const ok =
        (!line || card.dataset.lines.split(' ').includes(line)) &&
        (!fmt || card.dataset.format === fmt) &&
        waters.every((w) => card.dataset.waters.split(' ').includes(w));
      const wasHidden = card.classList.contains('is-hidden');
      card.classList.toggle('is-hidden', !ok);
      if (ok) {
        n++;
        if (animate && wasHidden) {
          card.classList.remove('is-entering');
          void card.offsetWidth;
          card.classList.add('is-entering');
        }
      }
    });
    countOut.textContent = n;
    countLabel.textContent = n === 1 ? 'modello' : 'modelli';
    empty.hidden = n > 0;
    reset.hidden = !(line || fmt || waters.length);

    const q = new URLSearchParams();
    if (line) q.set('linea', line);
    if (fmt) q.set('formato', fmt);
    if (waters.length) q.set('acqua', waters.join(','));
    const url = `${location.pathname}${q.toString() ? '?' + q : ''}`;
    history.replaceState(null, '', url);
  };

  form.addEventListener('change', () => apply());
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(() => apply()));
  apply(false);
}
