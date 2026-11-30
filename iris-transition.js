/* Transition iris partagée entre les pages (ouverture après changement de page). */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  if (params.get('iris') !== '1') return;

  var css = document.createElement('style');
  css.textContent =
    '.iris-page{position:fixed;inset:0;z-index:10001;pointer-events:none;' +
    'background:radial-gradient(circle at 50% 50%, transparent 0%, transparent 0%, #000 0%, #000 100%)}';
  document.head.appendChild(css);
  var wrap = document.createElement('div');
  wrap.className = 'iris-page';
  wrap.setAttribute('aria-hidden', 'true');
  document.body.appendChild(wrap);

  function mirror() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    fetch('reflex-shutter.mp3').then(function (r) { return r.arrayBuffer(); })
      .then(function (b) { return ctx.decodeAudioData(b); })
      .then(function (buf) {
        var src = ctx.createBufferSource(), gain = ctx.createGain();
        gain.gain.value = .35; src.buffer = buf;
        src.connect(gain); gain.connect(ctx.destination); src.start(0);
      }).catch(function () {});
  }

  function finish() {
    if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    if (css.parentNode) css.parentNode.removeChild(css);
  }

  // Ouverture : le trou central grandit jusqu'à révéler toute la page.
  var start = null;
  var duration = 900;
  function frame(now) {
    if (start === null) start = now;
    var p = Math.min(1, (now - start) / duration);
    var eased = 1 - Math.pow(1 - p, 3);
    var r = (eased * 120).toFixed(2);
    wrap.style.background =
      'radial-gradient(circle at 50% 50%, transparent 0%, transparent ' + r + '%, ' +
      '#000 ' + (parseFloat(r) + 2) + '%, #000 100%)';
    if (p < 1) requestAnimationFrame(frame);
    else finish();
  }
  setTimeout(function () {
    mirror();
    requestAnimationFrame(frame);
  }, 0);
  setTimeout(finish, 2500);
})();
