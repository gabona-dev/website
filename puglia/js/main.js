/* Header and mobile menu. */
(function () {
  'use strict';

  var header = document.querySelector('[data-header]');
  var hero = document.querySelector('[data-hero]');
  new IntersectionObserver(function (entries) {
    header.classList.toggle('header--solid', !entries[0].isIntersecting);
  }, { rootMargin: '-72px 0px 0px 0px' }).observe(hero.querySelector('.hero__title'));

  var menu = document.querySelector('[data-menu]');
  document.querySelector('[data-menu-open]').addEventListener('click', function () { menu.showModal(); });
  document.querySelector('[data-menu-close]').addEventListener('click', function () { menu.close(); });
  menu.querySelectorAll('nav a').forEach(function (a) {
    a.addEventListener('click', function () { menu.close(); });
  });
  // Leave the menu if the window grows to a size where the full navigation shows.
  matchMedia('(min-width: 64rem)').addEventListener('change', function (e) { if (e.matches) menu.close(); });
})();
