/* Transition iris partagée entre les pages (ouverture après changement de page). */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  if (params.get('iris') !== '1') return;
  params.delete('iris');

  var css = document.createElement('style');
  css.textContent =
    '.iris-page{position:fixed;inset:0;z-index:10001;background:#000;pointer-events:none}' +
    '.iris-page svg{display:block;width:100%;height:100%}';
  document.head.appendChild(css);

  var wrap = document.createElement('div');
  wrap.className = 'iris-page';
  wrap.setAttribute('aria-hidden', 'true');
  // Un disque noir qui rétrécit : la page est révélée de l'extérieur vers le centre.
  wrap.innerHTML =
    '<svg id="ipSvg" viewBox="0 0 100 100" preserveAspectRatio="none">' +
      '<circle id="ipDisc" cx="50" cy="50" r="150" fill="#000"/>' +
    '</svg>';
  document.body.appendChild(wrap);
  var disc = wrap.querySelector('#ipDisc');
  var svg = wrap.querySelector('#ipSvg');
  var maxR = 0, cx = 0, cy = 0;

  function resize() {
    var s = 100 / Math.max(1, Math.min(innerWidth, innerHeight));
    var w = innerWidth * s, h = innerHeight * s;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    cx = w / 2; cy = h / 2;
    maxR = Math.sqrt(w * w + h * h) / 2 + 2;
    disc.setAttribute('cx', cx);
    disc.setAttribute('cy', cy);
    disc.setAttribute('r', maxR);
  }
  addEventListener('resize', resize, { passive: true });
  resize();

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

  // Ouverture : le disque noir rétrécit jusqu'à disparaître, la page apparaît.
  var start = null;
  function frame(now) {
    if (start === null) start = now;
    var p = Math.min(1, (now - start) / 750);
    var eased = 1 - Math.pow(1 - p, 3);
    disc.setAttribute('r', (1 - eased) * maxR);
    if (p < 1) requestAnimationFrame(frame);
    else finish();
  }
  setTimeout(function () {
    mirror();
    requestAnimationFrame(frame);
  }, 0);
  setTimeout(finish, 2000);
})();
