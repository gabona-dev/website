// Calcolatore "Stop ai boccioni": stima consumi, plastica evitata e spesa in acqua in bottiglia.
const BOTTLE_L = 1.5;     // bottiglia di riferimento
const PET_KG = 0.03;      // peso medio di una bottiglia PET da 1,5 L (≈30 g)
const DAYS = { casa: 365, ufficio: 220 };
const DEFAULT_LITRES = { casa: 1.5, ufficio: 1 };

const nf0 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const eur0 = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const eur2 = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 });

export default function calculator(form) {
  const f = form.elements;
  const out = (k) => form.querySelector(`[data-out="${k}"]`);
  const res = (k) => form.querySelector(`[data-res="${k}"]`);
  const cta = form.querySelector('[data-calc-cta]');
  const baseHref = cta?.getAttribute('href') || '';

  const paint = (input) => {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty('--p', `${p}%`);
  };

  const update = () => {
    const ctx = f.ctx.value;
    const people = Number(f.people.value);
    const litres = Number(f.litres.value);
    const price = Number(f.price.value);
    const yearL = people * litres * DAYS[ctx];
    const bottles = yearL / BOTTLE_L;
    const cost = bottles * price;
    const perDay = cost / 365;

    out('people').textContent = people;
    out('litres').textContent = nf2.format(litres).replace(/,00$/, '');
    out('price').textContent = eur2.format(price);
    res('litres').textContent = nf0.format(yearL);
    res('bottles').textContent = nf0.format(bottles);
    res('plastic').textContent = `${nf0.format(bottles * PET_KG)} kg`;
    res('cost').textContent = eur0.format(cost);

    const v = res('verdict');
    v.innerHTML = perDay >= 1.2
      ? `Oggi spendi circa <strong>${eur2.format(perDay)} al giorno</strong> in acqua in bottiglia: con il noleggio a poco più di 1 € al giorno, manutenzione inclusa, l’erogatore conviene già.`
      : `Oggi spendi circa <strong>${eur2.format(perDay)} al giorno</strong> in acqua in bottiglia. Per consumi contenuti ti aiutiamo a scegliere la formula più conveniente.`;

    [f.people, f.litres, f.price].forEach(paint);
    if (cta) {
      const q = new URLSearchParams({ fonte: 'calcolatore', ambiente: ctx === 'casa' ? 'Casa' : 'Ufficio', persone: people });
      cta.setAttribute('href', `${baseHref.split('?')[0]}?${q}`);
    }
  };

  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  [...form.querySelectorAll('input[name="ctx"]')].forEach((r) =>
    r.addEventListener('change', () => { f.litres.value = DEFAULT_LITRES[r.value]; update(); })
  );
  update();
}
