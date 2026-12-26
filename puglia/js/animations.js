/* One movement only: photographs open outward from a horizontal line, once. */
(function () {
  'use strict';

  var plates = document.querySelectorAll('[data-plate]');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-open');
      watcher.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  plates.forEach(function (plate) {
    // Anything already on screen stays as it is.
    if (plate.getBoundingClientRect().top < innerHeight) return;
    plate.classList.add('is-closed');
    watcher.observe(plate);
  });
})();
