// Modulo contatti: validazione accessibile, precompilazione da URL, invio a endpoint o via email.
const MESSAGES = {
  valueMissing: 'Questo campo è obbligatorio.',
  typeMismatch: 'Inserisci un indirizzo email valido.',
  patternMismatch: { telefono: 'Inserisci un numero di telefono valido.', cap: 'Il CAP deve avere 5 cifre.' },
  privacy: 'Per inviare la richiesta serve il consenso al trattamento dei dati.',
};

export default function form(el) {
  const status = el.querySelector('[data-status]');
  const label = el.querySelector('[data-submit-label]');
  const endpoint = el.dataset.endpoint;
  const mailto = el.dataset.mailto;

  // Precompilazione dai link "Richiedi preventivo" (?prodotto=, ?fonte=, ?ambiente=, ?persone=)
  const p = new URLSearchParams(location.search);
  if (p.get('prodotto')) el.elements.prodotto.value = p.get('prodotto');
  if (p.get('fonte')) el.elements.fonte.value = p.get('fonte');
  if (p.get('ambiente')) {
    const r = el.querySelector(`input[name="ambiente"][value="${CSS.escape(p.get('ambiente'))}"]`);
    if (r) r.checked = true;
  }
  if (p.get('persone') && !el.elements.messaggio.value) {
    el.elements.messaggio.value = `Vorrei un preventivo per un erogatore per circa ${p.get('persone')} persone.`;
  }
  if (p.get('fonte') === 'noleggio' && !el.elements.messaggio.value) {
    el.elements.messaggio.value = 'Vorrei informazioni sul noleggio di un erogatore.';
  }

  const fieldOf = (input) => input.closest('.field');
  const messageFor = (input) => {
    const v = input.validity;
    if (input.name === 'privacy' && !input.checked) return MESSAGES.privacy;
    if (v.valueMissing) return MESSAGES.valueMissing;
    if (v.typeMismatch) return MESSAGES.typeMismatch;
    if (v.patternMismatch) return MESSAGES.patternMismatch[input.name] || 'Valore non valido.';
    return '';
  };
  const setError = (input, msg) => {
    const field = fieldOf(input);
    if (!field) return;
    let err = field.querySelector('.field__error');
    field.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) {
      if (!err) {
        err = document.createElement('span');
        err.className = 'field__error';
        err.id = `${input.id}-err`;
        field.append(err);
      }
      err.textContent = msg;
      input.setAttribute('aria-describedby', err.id);
    } else if (err) {
      err.remove();
      input.removeAttribute('aria-describedby');
    }
  };
  const inputs = [...el.querySelectorAll('input[required], textarea[required]')];
  inputs.forEach((i) => {
    i.addEventListener('blur', () => { if (i.value || i.type === 'checkbox') setError(i, messageFor(i)); });
    i.addEventListener('input', () => { if (fieldOf(i)?.classList.contains('is-invalid')) setError(i, messageFor(i)); });
    i.addEventListener('change', () => { if (i.type === 'checkbox') setError(i, messageFor(i)); });
  });

  const setStatus = (msg, type = '') => {
    status.textContent = msg;
    status.className = `form__status${type ? ' is-' + type : ''}`;
  };

  el.addEventListener('submit', async (e) => {
    e.preventDefault();
    let first = null;
    inputs.forEach((i) => {
      const msg = messageFor(i);
      setError(i, msg);
      if (msg && !first) first = i;
    });
    if (first) {
      first.focus();
      setStatus('Controlla i campi evidenziati.', 'err');
      return;
    }
    if (el.elements.sito_web.value) return; // honeypot anti-spam

    const data = new FormData(el);
    data.delete('sito_web');
    const prodSel = el.elements.prodotto;
    const prodName = prodSel.value ? prodSel.options[prodSel.selectedIndex].text : 'Da definire';

    if (endpoint) {
      label.textContent = 'Invio in corso…';
      el.setAttribute('aria-busy', 'true');
      try {
        const r = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!r.ok) throw new Error(r.status);
        el.reset();
        setStatus('Grazie! Abbiamo ricevuto la tua richiesta: ti ricontatteremo al più presto.', 'ok');
      } catch {
        setStatus('Invio non riuscito. Riprova oppure chiamaci allo 030 7101724.', 'err');
      } finally {
        label.textContent = 'Invia la richiesta';
        el.removeAttribute('aria-busy');
      }
      return;
    }

    // Nessun endpoint configurato: apre il client email con il messaggio compilato
    const body = [
      `Nome: ${data.get('nome')}`,
      `Email: ${data.get('email')}`,
      `Telefono: ${data.get('telefono')}`,
      `Città: ${data.get('citta')} (${data.get('cap')})`,
      `Ambiente: ${data.get('ambiente')}`,
      `Prodotto: ${prodName}`,
      '',
      data.get('messaggio'),
      '',
      'Consenso privacy: accettato',
    ].join('\n');
    const subject = `Richiesta preventivo – ${prodName}`;
    location.href = `mailto:${mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus('Si sta aprendo il tuo programma di posta con il messaggio già pronto: premi “Invia” per completare. In alternativa chiamaci allo 030 7101724.', 'ok');
  });
}
