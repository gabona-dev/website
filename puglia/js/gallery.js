/* Full-screen viewer. Every photograph on the page opens it. */
(function () {
  'use strict';

  var viewer = document.querySelector('[data-viewer]');
  var image = document.createElement('img');
  viewer.prepend(image);
  var caption = viewer.querySelector('[data-viewer-caption]');
  var photos = Array.prototype.slice.call(document.querySelectorAll('[data-plate] img'));
  var index = 0;

  var buttons = photos.map(function (photo, i) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'plate__open';
    button.addEventListener('click', function () { show(i); viewer.showModal(); });
    photo.closest('[data-plate]').appendChild(button);
    return button;
  });

  function label() {
    buttons.forEach(function (b, i) { b.setAttribute('aria-label', window.t('viewer.open') + ': ' + photos[i].alt); });
  }

  function show(i) {
    index = (i + photos.length) % photos.length;
    image.src = photos[index].getAttribute('src');   // the full version, not the phone crop
    image.alt = photos[index].alt;
    caption.textContent = photos[index].alt;
  }

  viewer.querySelector('[data-viewer-prev]').addEventListener('click', function () { show(index - 1); });
  viewer.querySelector('[data-viewer-next]').addEventListener('click', function () { show(index + 1); });
  viewer.querySelector('[data-viewer-close]').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  // Swipe between photographs on touch screens.
  var startX = null;
  image.addEventListener('touchstart', function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  image.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var moved = e.changedTouches[0].clientX - startX;
    if (Math.abs(moved) > 50) show(index + (moved < 0 ? 1 : -1));
    startX = null;
  });

  label();
  document.addEventListener('languagechange', label);
})();
