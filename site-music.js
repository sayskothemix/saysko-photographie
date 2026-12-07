/* Shared sound control: visible button, persistent state across pages. */
(function () {
  'use strict';

  var KEY = 'saysko_sound_muted';
  var muted = true;
  try {
    var savedMuted = localStorage.getItem(KEY);
    if (savedMuted !== null) muted = savedMuted === '1';
  } catch (e) {}
  var currentScript = document.currentScript;
  var fallbackTrackUrl = currentScript && currentScript.src
    ? new URL('fashion-session.mp3', currentScript.src).href
    : 'fashion-session.mp3';

  function audios() {
    return Array.prototype.slice.call(document.querySelectorAll('audio'));
  }

  function save() {
    try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) {}
  }

  function applyState() {
    audios().forEach(function (audio) {
      audio.muted = muted;
      if (muted) audio.pause();
    });
  }

  function playMain() {
    var all = audios();
    if (!all.length) return;
    var chapter = Number(window.__sayskoCurrentChapter);
    var main = isFinite(chapter) && chapter >= 0 && chapter < all.length
      ? all[chapter]
      : (document.getElementById('bgMusic') || all[0]);
    if (main.paused) {
      var play = main.play();
      if (play && typeof play.catch === 'function') play.catch(function () {});
    }
  }

  function ensureAudio() {
    if (audios().length) return;
    var audio = document.createElement('audio');
    audio.id = 'bgMusic';
    audio.src = fallbackTrackUrl;
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0.55;
    audio.style.display = 'none';
    document.body.appendChild(audio);
  }

  function makeButton() {
    var button = document.createElement('button');
    button.id = 'soundBtn';
    button.type = 'button';
    button.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h3l5-4v14l-5-4H4z"/><path class="sound-waves" d="M16 8.5a4 4 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12"/><path class="sound-mute" d="M16 9l5 6M21 9l-5 6" style="display:none"/></svg><span class="sound-label"></span>';
    return button;
  }

  function ensureControlStyle() {
    if (document.getElementById('sayskoSoundControlStyle')) return;
    var style = document.createElement('style');
    style.id = 'sayskoSoundControlStyle';
    style.textContent = '.site-controls button#soundBtn{display:inline-flex!important;align-items:center;justify-content:center;gap:7px;width:auto!important;min-width:100px;height:42px!important;padding:0 12px!important;border-radius:999px;box-sizing:border-box;white-space:nowrap;font-family:inherit;font-size:.76rem;font-weight:600;line-height:1;cursor:pointer;background:rgba(7,10,18,.9)!important;border:1px solid rgba(201,165,106,.65)!important;color:var(--accent,#c9a56a)!important;backdrop-filter:blur(8px);box-shadow:0 6px 20px rgba(0,0,0,.24)}.site-controls button#soundBtn svg{width:18px;height:18px;flex:0 0 18px}.site-controls button#soundBtn .sound-label{font-size:.76rem;font-weight:600;line-height:1;white-space:nowrap}.site-controls[data-sound-wrap="1"]{position:fixed;top:84px;right:20px;z-index:10000;display:flex;gap:8px}@media(max-width:768px){.site-controls[data-sound-wrap="1"]{top:72px;right:12px}.site-controls button#soundBtn{min-width:88px;height:38px!important;padding:0 9px!important}.site-controls button#soundBtn svg{width:15px;height:15px;flex-basis:15px}.site-controls button#soundBtn .sound-label{font-size:.7rem}}';
    document.head.appendChild(style);
  }

  function normalizeIcon(button) {
    var svg = button.querySelector('svg');
    if (!svg) return;
    var waves = button.querySelector('#soundWaves') || button.querySelector('.sound-waves');
    if (waves) waves.classList.add('sound-waves');
    if (!button.querySelector('.sound-mute')) {
      var cross = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      cross.setAttribute('class', 'sound-mute');
      cross.setAttribute('d', 'M16 9l5 6M21 9l-5 6');
      cross.style.display = 'none';
      svg.appendChild(cross);
    }
  }

  function getButton() {
    var button = document.getElementById('soundBtn') || document.getElementById('sound');
    if (button) {
      var clone = button.cloneNode(true);
      if (clone.id === 'sound') clone.id = 'soundBtn';
      normalizeIcon(clone);
      button.parentNode.replaceChild(clone, button);
      return clone;
    }
    var wrap = document.querySelector('.site-controls');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'site-controls';
      wrap.setAttribute('data-sound-wrap', '1');
      document.body.appendChild(wrap);
    }
    var created = makeButton();
    wrap.insertBefore(created, wrap.firstChild);
    return created;
  }

  function update(button) {
    if (!button) return;
    ensureControlStyle();
    var playing = audios().some(function (audio) { return !audio.paused && !audio.muted; });
    var visibleText = playing ? 'Arr\u00eater' : '\u00c9couter';
    var accessibleText = playing ? 'Arr\u00eater la musique' : '\u00c9couter la musique';
    button.setAttribute('aria-label', accessibleText);
    button.setAttribute('aria-pressed', playing ? 'true' : 'false');
    button.title = accessibleText;
    button.dataset.muted = playing ? '0' : '1';
    button.classList.toggle('off', !playing);
    button.classList.toggle('muted', !playing);
    var label = button.querySelector('.sound-label');
    if (!label) {
      label = document.createElement('span');
      label.className = 'sound-label';
      button.appendChild(label);
    }
    label.textContent = visibleText;
    var waves = button.querySelector('.sound-waves') || document.getElementById('soundWaves');
    var cross = button.querySelector('.sound-mute');
    if (waves) waves.style.display = playing ? '' : 'none';
    if (cross) cross.style.display = playing ? 'none' : '';
  }

  var button = null;

  function toggle(event) {
    if (event) { event.preventDefault(); event.stopPropagation(); }
    var playing = audios().some(function (audio) { return !audio.paused && !audio.muted; });
    muted = playing;
    save();
    applyState();
    if (!muted) playMain();
    update(button);
    announceState();
  }

  function unlock(event) {
    if (event && event.target && event.target.closest && event.target.closest('#soundBtn')) return;
    if (!muted) playMain();
    document.removeEventListener('pointerdown', unlock);
    document.removeEventListener('keydown', unlock);
  }

  function watchAudio(audio) {
    if (!audio || audio.dataset.sayskoWatched === '1') return;
    audio.dataset.sayskoWatched = '1';
    ['play', 'pause', 'ended', 'volumechange'].forEach(function (name) {
      audio.addEventListener(name, function () { update(button); });
    });
  }

  function announceState() {
    window.dispatchEvent(new CustomEvent('sayskoSoundStateChange', { detail: { muted: muted } }));
  }

  function init() {
    ensureAudio();
    applyState();
    button = getButton();
    if (button) {
      button.addEventListener('pointerdown', function (event) { event.stopPropagation(); });
      button.addEventListener('click', toggle);
      update(button);
      audios().forEach(watchAudio);
    }
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('keydown', unlock);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.SayskoSound = {
    isMuted: function () { return muted; },
    setMuted: function (value) {
      muted = !!value;
      save();
      applyState();
      if (!muted) playMain();
      update(button);
      announceState();
    },
    registerAudio: function (audio) {
      if (!audio) return;
      audio.muted = muted;
      if (muted) audio.pause();
      watchAudio(audio);
      update(button);
    },
    toggle: function () { toggle(); }
  };
})();
