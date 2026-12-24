/* 百数王国 · 数字捉迷藏（4–6 岁）
 * 目标：在 1–100 的百数表局部中感知数序与行列规律（左右相差 1、上下相差 10）。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;
  var TOTAL = 6;

  var els = {
    prompt: $('#prompt'),
    grid: $('#hundredGrid'),
    options: $('#options'),
    feedback: $('#feedback'),
    roundLabel: $('#roundLabel'),
    dots: $('#dots')
  };

  var state = {
    rounds: [],
    index: 0,
    firstTry: 0,
    locked: false,
    roundMistake: false,
    timer: null
  };

  function questionText() {
    return '数字宝宝躲起来了，它是几？看看它左边、右边、上边、下边的数字。';
  }

  function makeRound() {
    var startRow = Math.floor(Math.random() * 6);   /* 0..5 */
    var startCol = 1 + Math.floor(Math.random() * 4); /* 1..4 */
    var missRow = 1 + Math.floor(Math.random() * 3); /* 窗口内第 1..3 行 */
    var missCol = 1 + Math.floor(Math.random() * 3); /* 窗口内第 1..3 列 */
    var answer = (startRow + missRow) * 10 + (startCol + missCol) + 1;
    var pool = [answer - 2, answer + 2, answer - 20, answer + 20, answer - 3, answer + 3]
      .filter(function (n) { return n >= 1 && n <= 100 && n !== answer; });
    var distractors = K.sample(pool, 2);
    return {
      startRow: startRow,
      startCol: startCol,
      missRow: missRow,
      missCol: missCol,
      answer: answer,
      options: K.shuffle([answer].concat(distractors))
    };
  }

  function buildRounds() {
    var rounds = [];
    var seen = {};
    var guard = 0;
    while (rounds.length < TOTAL && guard < 100) {
      var r = makeRound();
      var key = r.startRow + '-' + r.startCol + '-' + r.missRow + '-' + r.missCol;
      if (!seen[key]) {
        seen[key] = true;
        rounds.push(r);
      }
      guard++;
    }
    return rounds;
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = '🏰 数字宝宝躲起来了，它是几？';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    els.grid.innerHTML = '';
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        var cell = document.createElement('div');
        var isBlank = r === round.missRow && c === round.missCol;
        cell.className = 'h-cell band-' + ((round.startRow + r) % 2 === 0 ? 'a' : 'b') + (isBlank ? ' blank' : '');
        if (isBlank) {
          cell.textContent = '?';
          cell.setAttribute('aria-label', '缺少的数字');
        } else {
          var n = (round.startRow + r) * 10 + (round.startCol + c) + 1;
          cell.textContent = n;
        }
        els.grid.appendChild(cell);
      }
    }

    els.options.innerHTML = '';
    round.options.forEach(function (n) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = n;
      btn.setAttribute('aria-label', '数字 ' + n);
      btn.addEventListener('click', function () { checkAnswer(btn, n); });
      els.options.appendChild(btn);
    });

    K.speak(questionText());
  }

  function checkAnswer(btn, n) {
    if (state.locked) return;
    var round = state.rounds[state.index];
    if (n === round.answer) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      var msg = '答对啦！' + round.answer + ' 在 ' + (round.answer - 1) + ' 的右边，也在 ' + (round.answer - 10) + ' 的下面。';
      els.feedback.textContent = msg;
      els.feedback.classList.remove('is-hint');
      K.speak(msg);
      state.timer = window.setTimeout(nextRound, 1400);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      var hint = '小提示：它的左边是 ' + (round.answer - 1) + '，右边是 ' + (round.answer + 1) + '。找一找它们在中间吗？';
      els.feedback.textContent = hint;
      els.feedback.classList.add('is-hint');
      K.speak(hint);
    }
  }

  function nextRound() {
    state.index++;
    if (state.index >= state.rounds.length) {
      finish();
    } else {
      showRound();
    }
  }

  function finish() {
    var total = state.rounds.length;
    var stars = K.starsForFirstTry(state.firstTry, total);
    K.showWin({
      title: stars === 3 ? '百数小侦探！' : '完成啦，真棒！',
      desc: '你在百数王国找到了 ' + total + ' 个躲起来的数字，第一次就找到 ' + state.firstTry + ' 个！',
      stars: stars,
      onAgain: startGame
    });
  }

  function startGame() {
    if (state.timer) window.clearTimeout(state.timer);
    state.rounds = buildRounds();
    state.index = 0;
    state.firstTry = 0;
    state.locked = false;
    showRound();
  }

  K.bindSpeak($('#btnSpeak'), questionText);
  startGame();
})();
