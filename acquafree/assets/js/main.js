// Acquafree · main.js
// Comportamenti globali + caricamento on-demand dei moduli in base agli elementi presenti in pagina.

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Header: nasconde scendendo, riappare risalendo ---------- */
function initHeader() {
  const header = $('[data-header]');
  const bar = $('[data-mobile-bar]');
  if (!header) return;
  let lastY = scrollY;
  let ticking = false;
  const update = () => {
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    const navOpen = document.body.classList.contains('nav-open');
    header.classList.toggle('is-hidden', !navOpen && y > 400 && y > lastY + 4);
    if (y < lastY - 4 || y < 400) header.classList.remove('is-hidden');
    if (bar) {
      const nearBottom = innerHeight + y > document.documentElement.scrollHeight - 160;
      bar.classList.toggle('is-visible', y > innerHeight * 0.6 && !nearBottom);
    }
    lastY = y;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
}

/* ---------- Navigazione mobile e mega menu ---------- */
function initNav() {
  const burger = $('[data-burger]');
  const nav = $('[data-nav]');
  if (!burger || !nav) return;
  const setOpen = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('.sr-only').textContent = open ? 'Chiudi il menu' : 'Apri il menu';
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    if (open) nav.querySelector('a')?.focus({ preventScroll: true });
  };
  burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('is-open')) { setOpen(false); burger.focus(); }
    $$('.nav__has-mega.is-open').forEach((li) => closeMega(li));
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  matchMedia('(min-width: 1100px)').addEventListener('change', (e) => e.matches && setOpen(false));

  const closeMega = (li) => { li.classList.remove('is-open'); li.querySelector('.nav__toggle')?.setAttribute('aria-expanded', 'false'); };
  $$('.nav__has-mega').forEach((li) => {
    const btn = li.querySelector('.nav__toggle');
    btn.addEventListener('click', () => {
      const open = !li.classList.contains('is-open');
      li.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget) && matchMedia('(min-width: 1100px)').matches) closeMega(li); });
  });
}

/* ---------- Comparsa allo scroll + contatori ---------- */
function initReveal() {
  const els = $$('[data-reveal]');
  const counters = $$('[data-count]');
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((el) => io.observe(el));

  if (reduceMotion) return;
  const co = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const end = Number(el.dataset.count);
      const t0 = performance.now();
      const dur = 1400;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      co.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => { el.textContent = '0'; co.observe(el); });
}

/* ---------- Micro-interazioni (solo puntatori precisi) ---------- */
function initPointerFx() {
  if (!finePointer || reduceMotion) return;
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest?.('[data-glow]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  $$('[data-magnetic]').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.28;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });

  const stage = $('[data-tilt]');
  if (stage) {
    const hero = stage.closest('section');
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    });
    hero.addEventListener('pointerleave', () => { stage.style.transform = ''; });
  }
}

/* ---------- Moduli on-demand ---------- */
const modules = [
  ['[data-ripples]', './modules/ripples.js'],
  ['[data-rotator]', './modules/rotator.js'],
  ['[data-carousel]', './modules/carousel.js'],
  ['[data-calc]', './modules/calculator.js'],
  ['[data-filters]', './modules/filters.js'],
  ['[data-gallery]', './modules/gallery.js'],
  ['[data-form]', './modules/form.js'],
];

function loadModules() {
  for (const [sel, src] of modules) {
    const el = $(sel);
    if (!el) continue;
    import(src)
      .then((m) => m.default(el, { reduceMotion }))
      .catch((err) => console.error(`Modulo non caricato: ${src}`, err));
  }
}

initHeader();
initNav();
initReveal();
initPointerFx();
loadModules();
