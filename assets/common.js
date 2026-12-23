/* 童趣益智乐园 — 公共脚本
 * 仅提供：语音朗读、轻量音效、星星/通关弹层、进度点、洗牌。
 * 不发起任何网络请求，不收集任何个人信息；不含第三方统计或广告代码。
 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function sample(list, n) {
    return shuffle(list).slice(0, n);
  }

  /* ---------- 轻量音效（Web Audio，无外部音频文件） ---------- */
  var audioCtx = null;
  function getCtx() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        var p = audioCtx.resume();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function beep(freq, start, duration, type, volume) {
    var ctx = getCtx();
    if (!ctx) return;
    try {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      var t0 = ctx.currentTime + start;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume || 0.07, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
    } catch (e) { /* 忽略音效失败，不影响游戏 */ }
  }

  function tone(kind) {
    if (kind === 'success') {
      beep(523.25, 0, 0.16);
      beep(659.25, 0.11, 0.16);
      beep(783.99, 0.22, 0.28);
    } else if (kind === 'soft') {
      beep(392, 0, 0.18, 'sine', 0.05);
    } else if (kind === 'flip') {
      beep(660, 0, 0.07, 'triangle', 0.045);
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        beep(f, i * 0.12, 0.32);
      });
    }
  }

  /* ---------- 语音朗读（浏览器自带 TTS，可选） ---------- */
  function pickChineseVoice() {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    for (var i = 0; i < voices.length; i++) {
      if (/^zh[-_]CN/i.test(voices[i].lang)) return voices[i];
    }
    for (var j = 0; j < voices.length; j++) {
      if (/^zh/i.test(voices[j].lang)) return voices[j];
    }
    return null;
  }

  function speak(text) {
    if (!text || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 0.9;
      u.pitch = 1.1;
      var v = pickChineseVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) { /* 语音不可用时静默降级为文字提示 */ }
  }

  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch (e) { /* noop */ }
  }

  /* 绑定顶部「听题目」按钮 */
  function bindSpeak(button, getText) {
    if (!button) return;
    button.addEventListener('click', function () {
      speak(typeof getText === 'function' ? getText() : getText);
    });
  }

  /* ---------- 进度点 ---------- */
  function renderDots(container, total, current) {
    if (!container) return;
    container.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var d = document.createElement('span');
      d.className = 'dot' + (i < current ? ' done' : '') + (i === current ? ' current' : '');
      container.appendChild(d);
    }
  }

  /* ---------- 通关评价 ---------- */
  function starsForFirstTry(correctFirstTry, total) {
    var ratio = total ? correctFirstTry / total : 1;
    if (ratio >= 0.8) return 3;
    if (ratio >= 0.5) return 2;
    return 1;
  }

  function confetti(overlay) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var layer = document.createElement('div');
    layer.className = 'confetti-layer';
    var colors = ['#FF6B5E', '#FFB703', '#2A9D8F', '#3A86FF', '#7C6CF2', '#FF8FB1'];
    for (var i = 0; i < 28; i++) {
      var piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.left = (Math.random() * 100) + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--dur', (1.6 + Math.random() * 1.4) + 's');
      piece.style.setProperty('--delay', (Math.random() * 0.5) + 's');
      piece.style.setProperty('--rot', (360 + Math.random() * 720) + 'deg');
      layer.appendChild(piece);
    }
    overlay.appendChild(layer);
    window.setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 3600);
  }

  function hideWin() {
    var overlay = $('#winOverlay');
    if (!overlay) return;
    overlay.classList.remove('show');
    overlay.hidden = true;
  }

  function showWin(opts) {
    opts = opts || {};
    var overlay = $('#winOverlay');
    if (!overlay) return;
    var titleEl = $('#winTitle');
    var descEl = $('#winDesc');
    var starsEl = $('#winStars');
    var againBtn = $('#btnAgain');
    if (titleEl) titleEl.textContent = opts.title || '太棒了！';
    if (descEl) descEl.textContent = opts.desc || '';
    if (starsEl) {
      starsEl.innerHTML = '';
      var stars = typeof opts.stars === 'number' ? Math.max(1, Math.min(3, opts.stars)) : 3;
      for (var i = 1; i <= 3; i++) {
        var s = document.createElement('span');
        s.className = 'star' + (i <= stars ? ' on' : '');
        s.textContent = '★';
        s.style.animationDelay = (0.15 * i) + 's';
        starsEl.appendChild(s);
      }
      starsEl.setAttribute('aria-label', '获得 ' + stars + ' 颗星');
    }
    overlay.hidden = false;
    window.requestAnimationFrame(function () { overlay.classList.add('show'); });
    if (againBtn) {
      againBtn.onclick = function () {
        hideWin();
        if (typeof opts.onAgain === 'function') opts.onAgain();
      };
    }
    tone('win');
    confetti(overlay);
    window.setTimeout(function () {
      if (againBtn && overlay.classList.contains('show')) againBtn.focus();
    }, 250);
  }

  /* 小工具：给元素加一次抖动反馈 */
  function shake(el) {
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    window.setTimeout(function () { el.classList.remove('shake'); }, 380);
  }

  window.KidsGame = {
    $: $,
    $$: $$,
    shuffle: shuffle,
    sample: sample,
    tone: tone,
    speak: speak,
    bindSpeak: bindSpeak,
    renderDots: renderDots,
    starsForFirstTry: starsForFirstTry,
    showWin: showWin,
    hideWin: hideWin,
    shake: shake
  };
})();
