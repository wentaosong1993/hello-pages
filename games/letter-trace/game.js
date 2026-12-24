/* 字母描一描 · 前书写体验（4–6 岁）
 * 目标：沿着大写字母虚线轮廓描画，锻炼手眼协调、精细动作与前书写经验。
 * 判定：描画点覆盖字母主体区域的比例达到阈值即通过；不追求笔顺与美观。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var A = window.KidsAlphabet;
  var $ = K.$;

  var SIZE = 600;
  var FONT = '900 430px Arial, "Microsoft YaHei", sans-serif';
  var TEXT_X = 300;
  var TEXT_Y = 315;
  var BRUSH = 22;
  var TOLERANCE = 30;
  var PASS_RATIO = 0.55;
  var TOTAL = 5;

  var canvas = $('#traceCanvas');
  var ctx = canvas.getContext('2d');

  var els = {
    prompt: $('#prompt'),
    subHint: $('#subHint'),
    feedback: $('#feedback'),
    roundLabel: $('#roundLabel'),
    dots: $('#dots'),
    btnClear: $('#btnClear'),
    btnDone: $('#btnDone'),
    btnSpeak: $('#btnSpeak')
  };

  var guideCanvas = document.createElement('canvas');
  guideCanvas.width = SIZE;
  guideCanvas.height = SIZE;

  var state = {
    letters: [],
    index: 0,
    firstTry: 0,
    locked: false,
    roundMistake: false,
    timer: null,
    samples: [],
    strokes: [],
    drawing: false
  };

  function currentLetter() {
    return state.letters[state.index] || null;
  }

  function questionText() {
    var item = currentLetter();
    return item ? '描一描，大写字母 ' + item.u + '。沿着虚线描一描，把字母描满哦。' : '';
  }

  function drawGuide() {
    var item = currentLetter();
    if (!item) return;
    var g = guideCanvas.getContext('2d');
    g.clearRect(0, 0, SIZE, SIZE);
    g.font = FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#F0E6D3';
    g.fillText(item.u, TEXT_X, TEXT_Y);
    g.lineWidth = 4;
    g.strokeStyle = '#D8C7A8';
    g.setLineDash([12, 10]);
    g.strokeText(item.u, TEXT_X, TEXT_Y);
    g.setLineDash([]);

    /* 由字形区域采样，取内部核心点，作为描画覆盖判定的参照 */
    var mask = document.createElement('canvas');
    mask.width = SIZE;
    mask.height = SIZE;
    var m = mask.getContext('2d');
    m.font = FONT;
    m.textAlign = 'center';
    m.textBaseline = 'middle';
    m.fillStyle = '#000';
    m.fillText(item.u, TEXT_X, TEXT_Y);
    var data = m.getImageData(0, 0, SIZE, SIZE).data;
    function inside(x, y) {
      if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return false;
      return data[(Math.floor(y) * SIZE + Math.floor(x)) * 4 + 3] > 128;
    }
    var samples = [];
    var margin = 14;
    var step = 8;
    for (var y = 0; y < SIZE; y += step) {
      for (var x = 0; x < SIZE; x += step) {
        if (inside(x, y) && inside(x - margin, y) && inside(x + margin, y) &&
            inside(x, y - margin) && inside(x, y + margin)) {
          samples.push({ x: x, y: y });
        }
      }
    }
    state.samples = samples;
  }

  function redraw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.drawImage(guideCanvas, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2A9D8F';
    ctx.lineWidth = BRUSH;
    state.strokes.forEach(function (stroke) {
      if (!stroke.length) return;
      if (stroke.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke[0].x, stroke[0].y, BRUSH / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#2A9D8F';
        ctx.fill();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (var i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    });
  }

  function showRound() {
    var item = state.letters[state.index];
    state.locked = false;
    state.roundMistake = false;
    state.strokes = [];
    state.drawing = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = '描一描，大写字母 ' + item.u;
    els.subHint.textContent = '用手指沿着虚线描一描，把字母描满哦。';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.letters.length + ' 关';
    K.renderDots(els.dots, state.letters.length, state.index);
    canvas.setAttribute('aria-label', '描写大写字母 ' + item.u + ' 的画板');
    drawGuide();
    redraw();
    K.speak('描一描，大写字母 ' + item.u + '。', { rate: 0.85 });
  }

  function getPoint(e) {
    var rect = canvas.getBoundingClientRect();
    var x = (e.clientX - rect.left) / rect.width * SIZE;
    var y = (e.clientY - rect.top) / rect.height * SIZE;
    return {
      x: Math.max(0, Math.min(SIZE, x)),
      y: Math.max(0, Math.min(SIZE, y))
    };
  }

  function onDown(e) {
    if (state.locked) return;
    e.preventDefault();
    state.drawing = true;
    state.strokes.push([getPoint(e)]);
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 合成事件忽略 */ }
    }
    redraw();
  }

  function onMove(e) {
    if (!state.drawing || state.locked) return;
    e.preventDefault();
    var stroke = state.strokes[state.strokes.length - 1];
    if (!stroke) return;
    var p = getPoint(e);
    var last = stroke[stroke.length - 1];
    var dx = p.x - last.x;
    var dy = p.y - last.y;
    if (dx * dx + dy * dy < 4) return;
    stroke.push(p);
    redraw();
  }

  function onUp() {
    if (!state.drawing) return;
    state.drawing = false;
    /* 单点轻触不保留为有效笔迹 */
    var last = state.strokes[state.strokes.length - 1];
    if (last && last.length < 2) {
      state.strokes.pop();
      redraw();
    }
  }

  function countPoints() {
    var n = 0;
    state.strokes.forEach(function (s) { n += s.length; });
    return n;
  }

  function coverage() {
    var samples = state.samples;
    if (!samples.length) return 0;
    var cells = {};
    var cell = TOLERANCE;
    state.strokes.forEach(function (stroke) {
      stroke.forEach(function (p) {
        var key = Math.floor(p.x / cell) + ',' + Math.floor(p.y / cell);
        cells[key] = true;
      });
    });
    var hit = 0;
    for (var i = 0; i < samples.length; i++) {
      var s = samples[i];
      var cx = Math.floor(s.x / cell);
      var cy = Math.floor(s.y / cell);
      var found = false;
      for (var ox = -1; ox <= 1 && !found; ox++) {
        for (var oy = -1; oy <= 1; oy++) {
          if (cells[(cx + ox) + ',' + (cy + oy)]) { found = true; break; }
        }
      }
      if (found) hit++;
    }
    return hit / samples.length;
  }

  function checkDone() {
    if (state.locked) return;
    if (countPoints() < 20) {
      failCheck();
      return;
    }
    if (coverage() >= PASS_RATIO) {
      passCheck();
    } else {
      failCheck();
    }
  }

  function failCheck() {
    state.roundMistake = true;
    K.tone('soft');
    K.shake(canvas);
    els.feedback.textContent = '再沿着虚线描一描，把字母描得更满一些吧。';
    els.feedback.classList.add('is-hint');
    K.speak('再沿着虚线描一描，把字母描得更满一些吧。');
  }

  function passCheck() {
    var item = currentLetter();
    state.locked = true;
    if (!state.roundMistake) state.firstTry++;
    K.tone('success');
    els.feedback.textContent = '写得真好！这是大写字母 ' + item.u + '。';
    els.feedback.classList.remove('is-hint');
    K.speak('写得真好！这是大写字母 ' + item.u + '。', { rate: 0.85 });
    state.timer = window.setTimeout(nextRound, 1300);
  }

  function nextRound() {
    state.index++;
    if (state.index >= state.letters.length) {
      finish();
    } else {
      showRound();
    }
  }

  function finish() {
    var total = state.letters.length;
    var stars = K.starsForFirstTry(state.firstTry, total);
    K.showWin({
      title: stars === 3 ? '书写小能手！' : '完成啦，真棒！',
      desc: '你描了 ' + total + ' 个大写字母，第一次就描好 ' + state.firstTry + ' 个！小手越来越灵活啦。',
      stars: stars,
      onAgain: startGame
    });
  }

  function startGame() {
    if (state.timer) window.clearTimeout(state.timer);
    state.letters = K.sample(A.LIST, TOTAL);
    state.index = 0;
    state.firstTry = 0;
    state.locked = false;
    showRound();
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', onUp);

  els.btnClear.addEventListener('click', function () {
    if (state.locked) return;
    state.strokes = [];
    state.drawing = false;
    redraw();
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    K.tone('flip');
  });
  els.btnDone.addEventListener('click', checkDone);
  els.btnSpeak.addEventListener('click', function () {
    K.speak(questionText(), { rate: 0.85 });
  });

  startGame();
})();
