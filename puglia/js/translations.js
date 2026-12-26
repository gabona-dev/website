/* Languages. English lives in the HTML; every other language is one dictionary
   file in js/i18n/, fetched only when someone chooses it. */
(function () {
  'use strict';

  var languages = window.SITE.languages;
  var base = languages[0];
  var original = {};          // English text, collected from the page
  var current = base;

  // Sentences used by scripts, which do not appear in the HTML.
  var messages = {
    'error.name': 'Please enter your name.',
    'error.email': 'Please enter an email address we can reply to, such as name@example.com.',
    'error.country': 'Please tell us which country you are writing from.',
    'error.guests': 'Please enter a whole number from 1 to 30.',
    'error.message': 'Please write a short message.',
    'error.consent': 'Please confirm that you have read the privacy policy.',
    'form.sending': 'Sending…',
    'form.copied': 'Copied',
    'status.sent.title': 'Your enquiry has been sent.',
    'status.sent.text': 'Thank you. We will reply to the email address you gave.',
    'status.failed.title': 'Your enquiry was not sent.',
    'status.failed.text': 'Something went wrong on the way. Everything you wrote is still here, so please try again in a moment.',
    'status.offline.text': 'You appear to be offline. Everything you wrote is still here. Reconnect and send it again.',
    'status.off.title': 'Your enquiry was not sent.',
    'status.off.text': 'This form is not connected to an email address yet. Everything you wrote is still here, and you can copy it to keep.',
    'viewer.open': 'Enlarge photograph'
  };

  var dictionaries = window.I18N = window.I18N || {};
  dictionaries[base] = messages;

  function each(callback) {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      callback(el.dataset.i18n, function (v) {
        if (v === undefined) return el.textContent;
        el.textContent = v;
      });
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.dataset.i18nAttr.split(';').forEach(function (pair) {
        var at = pair.indexOf(':');
        var attr = pair.slice(0, at);
        callback(pair.slice(at + 1), function (v) {
          if (v === undefined) return el.getAttribute(attr);
          el.setAttribute(attr, v);
        });
      });
    });
    var page = document.body.classList.contains('plain') ? 'policy' : 'meta';
    callback(page + '.pagetitle', function (v) {
      if (v === undefined) return document.title;
      document.title = v;
    });
    var description = document.querySelector('meta[name="description"]');
    if (description) callback('meta.description', function (v) {
      if (v === undefined) return description.content;
      description.content = v;
    });
  }

  function t(key) {
    var d = dictionaries[current] || {};
    return d[key] || messages[key] || original[key] || '';
  }

  function apply(lang) {
    current = lang;
    document.documentElement.lang = lang;
    each(function (key, access) {
      var v = lang === base ? original[key] : dictionaries[lang][key];
      access(v || original[key]);
    });
    document.querySelectorAll('[data-lang]').forEach(function (a) {
      if (a.dataset.lang === lang) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    document.dispatchEvent(new CustomEvent('languagechange'));
  }

  function load(lang, done) {
    if (dictionaries[lang]) return done();
    var s = document.createElement('script');
    s.src = 'js/i18n/' + lang + '.js';
    s.onload = done;
    document.head.appendChild(s);
  }

  function choose(lang, remember) {
    if (languages.indexOf(lang) < 0) return;
    load(lang, function () {
      apply(lang);
      if (!remember) return;
      try { localStorage.setItem('lang', lang); } catch (e) { /* private mode */ }
      try {
        var url = new URL(location.href);
        if (lang === base) url.searchParams.delete('lang');
        else url.searchParams.set('lang', lang);
        history.replaceState(null, '', url);
      } catch (e) { /* previews that lock the address bar */ }
    });
  }

  each(function (key, access) { original[key] = access(); });

  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function (event) {
      event.preventDefault();
      choose(a.dataset.lang, true);
    });
  });

  var wanted = new URLSearchParams(location.search).get('lang');
  if (!wanted) { try { wanted = localStorage.getItem('lang'); } catch (e) { /* ignore */ } }
  if (wanted && wanted !== base) choose(wanted, false);

  window.t = t;
})();
