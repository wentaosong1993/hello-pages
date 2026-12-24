/* 童趣益智乐园 — 公共脚本
 * 提供：中/英文语音朗读、轻量音效、星星/通关弹层、进度点、洗牌、
 *       护眼任务计数与强制 20 秒休息层。
 * 不发起任何网络请求，不收集任何个人信息；仅用 sessionStorage 保存
 * 当前标签页会话内的任务计数（用于护眼休息），关闭标签页即清除。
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

  /* ---------- 语音朗读（浏览器自带 TTS，可选；支持中/英） ---------- */
  function pickVoiceFor(lang) {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var prefix = String(lang || 'zh-CN').toLowerCase().slice(0, 2);
    for (var i = 0; i < voices.length; i++) {
      if (String(voices[i].lang || '').toLowerCase().indexOf(prefix) === 0) return voices[i];
    }
    return null;
  }

  function speak(text, opts) {
    if (!text || !('speechSynthesis' in window)) return;
    opts = opts || {};
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = opts.lang || 'zh-CN';
      u.rate = typeof opts.rate === 'number' ? opts.rate : 0.9;
      u.pitch = typeof opts.pitch === 'number' ? opts.pitch : 1.1;
      var v = pickVoiceFor(u.lang);
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) { /* 语音不可用时静默降级为文字提示 */ }
  }

  function speakEnglish(text, rate) {
    speak(text, { lang: 'en-US', rate: rate || 0.78, pitch: 1.05 });
  }

  function supportsSpeech() {
    return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
  }

  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch (e) { /* noop */ }
  }

  /* 绑定顶部「听题目」按钮（getText 可返回字符串，或自行处理朗读） */
  function bindSpeak(button, getText) {
    if (!button) return;
    button.addEventListener('click', function () {
      var text = typeof getText === 'function' ? getText() : getText;
      if (text) speak(text);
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

  /* ---------- 护眼任务计数（仅当前标签页会话） ---------- */
  var TASK_KEY = 'kids_toy_tasks_since_rest';
  var REST_TARGET = 5;
  var REST_SECONDS = 20;
  var memoryTasks = 0;

  function getTasks() {
    try {
      var v = window.sessionStorage.getItem(TASK_KEY);
      return v ? (parseInt(v, 10) || 0) : 0;
    } catch (e) {
      return memoryTasks;
    }
  }

  function setTasks(n) {
    memoryTasks = Math.max(0, n | 0);
    try { window.sessionStorage.setItem(TASK_KEY, String(memoryTasks)); } catch (e) { /* 隐私模式降级为内存计数 */ }
  }

  function addTask() {
    var n = getTasks() + 1;
    setTasks(n);
    return n;
  }

  function resetTasks() {
    setTasks(0);
  }

  function ensureRestOverlay() {
    var el = document.getElementById('restOverlay');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'restOverlay';
    el.className = 'overlay rest-overlay';
    el.hidden = true;
    el.innerHTML =
      '<div class="rest-sky" aria-hidden="true">' +
        '<span class="rest-butterfly">🦋</span>' +
        '<span class="rest-leaf leaf-a">🌿</span>' +
        '<span class="rest-leaf leaf-b">🌳</span>' +
      '</div>' +
      '<div class="win-card rest-card" role="dialog" aria-modal="true" aria-labelledby="restTitle">' +
        '<div class="win-emoji" aria-hidden="true">👀</div>' +
        '<h2 id="restTitle">眼睛累啦，休息一下吧！</h2>' +
        '<p id="restDesc">头不要动，眼睛跟着小蝴蝶看一看远处，眨眨眼睛。</p>' +
        '<div class="rest-timer" id="restTimer" aria-live="off">20 秒</div>' +
        '<div class="rest-progress" aria-hidden="true"><div class="rest-progress-bar" id="restBar"></div></div>' +
        '<p class="rest-tip">看远一点 · 眨眨眼睛 · 转转小眼睛</p>' +
        '<div class="overlay-actions">' +
          '<button class="btn btn-primary" type="button" id="restDoneBtn" disabled>休息中…</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    return el;
  }

  var restTimer = null;
  var restFlyRaf = null;

  function showRest(onDone) {
    if (restTimer) return;
    var overlay = ensureRestOverlay();
    var timerEl = document.getElementById('restTimer');
    var barEl = document.getElementById('restBar');
    var doneBtn = document.getElementById('restDoneBtn');
    if (!timerEl || !barEl || !doneBtn) return;
    var fly = overlay.querySelector('.rest-butterfly');

    timerEl.textContent = REST_SECONDS + ' 秒';
    barEl.style.width = '0%';
    doneBtn.disabled = true;
    doneBtn.textContent = '休息中…';
    overlay.hidden = false;
    window.requestAnimationFrame(function () { overlay.classList.add('show'); });

    var start = Date.now();
    /* 让蝴蝶始终真正飞起来：用 JS 动画，不依赖系统是否开启“减少动态效果” */
    function animateFly() {
      if (!restTimer) return;
      if (fly) {
        var phase = ((Date.now() - start) / 1000) * 0.95;
        var x = 28 + 26 * Math.sin(phase);
        var y = 34 + 26 * Math.sin(phase * 2);
        var rot = 8 * Math.cos(phase);
        fly.style.transform = 'translate(' + x.toFixed(2) + 'vw, ' + y.toFixed(1) + 'px) rotate(' + rot.toFixed(1) + 'deg)';
      }
      restFlyRaf = window.requestAnimationFrame(animateFly);
    }
    restFlyRaf = window.requestAnimationFrame(animateFly);

    restTimer = window.setInterval(function () {
      var elapsed = (Date.now() - start) / 1000;
      var remain = Math.max(0, Math.ceil(REST_SECONDS - elapsed));
      timerEl.textContent = remain > 0 ? remain + ' 秒' : '完成啦！';
      barEl.style.width = Math.min(100, (elapsed / REST_SECONDS) * 100) + '%';
      if (elapsed >= REST_SECONDS) {
        window.clearInterval(restTimer);
        restTimer = null;
        if (restFlyRaf) {
          window.cancelAnimationFrame(restFlyRaf);
          restFlyRaf = null;
        }
        if (fly) fly.style.transform = '';
        doneBtn.disabled = false;
        doneBtn.textContent = '休息好了，继续吧';
        doneBtn.focus();
        tone('win');
        speak('眼睛休息好啦，真棒！');
      }
    }, 250);

    doneBtn.onclick = function () {
      if (doneBtn.disabled) return;
      overlay.classList.remove('show');
      overlay.hidden = true;
      resetTasks();
      if (typeof onDone === 'function') onDone();
    };
  }

  function initRestGuard() {
    var body = document.body;
    if (!body) return;
    if (body.getAttribute('data-rest-page')) return;
    if (getTasks() >= REST_TARGET) showRest();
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
    var card = overlay.querySelector('.win-card');
    if (card && !card.querySelector('.win-eye-tip')) {
      var tip = document.createElement('p');
      tip.className = 'win-eye-tip';
      tip.textContent = '🌿 玩完记得看看远处，眨眨眼睛哦';
      card.appendChild(tip);
    }
    overlay.hidden = false;
    window.requestAnimationFrame(function () { overlay.classList.add('show'); });
    if (againBtn) {
      againBtn.onclick = function () {
        hideWin();
        if (typeof opts.onAgain === 'function') opts.onAgain();
      };
    }

    var tasks = addTask();
    var restDue = tasks >= REST_TARGET;
    if (restDue && againBtn) againBtn.disabled = true;

    tone('win');
    confetti(overlay);
    window.setTimeout(function () {
      if (againBtn && overlay.classList.contains('show')) againBtn.focus();
    }, 250);
    if (restDue) {
      window.setTimeout(function () {
        showRest(function () {
          if (againBtn) againBtn.disabled = false;
        });
      }, 900);
    }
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
    speakEnglish: speakEnglish,
    supportsSpeech: supportsSpeech,
    bindSpeak: bindSpeak,
    renderDots: renderDots,
    starsForFirstTry: starsForFirstTry,
    showWin: showWin,
    hideWin: hideWin,
    shake: shake,
    getTasks: getTasks,
    setTasks: setTasks,
    addTask: addTask,
    resetTasks: resetTasks,
    showRest: showRest,
    REST_TARGET: REST_TARGET,
    REST_SECONDS: REST_SECONDS
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRestGuard);
  } else {
    initRestGuard();
  }
})();
