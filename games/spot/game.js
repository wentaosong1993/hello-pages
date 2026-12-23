/* 火眼金睛 · 找不同（4–6 岁）
 * 目标：在相似图案中进行视觉辨别与细节观察，培养专注力与坚持性。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;

  var ROUNDS = [
    { base: '🍎', odd: '🍊', baseName: '苹果', oddName: '橘子', cols: 3, rows: 3 },
    { base: '🐱', odd: '🐯', baseName: '小猫', oddName: '小老虎', cols: 3, rows: 3 },
    { base: '🌸', odd: '🌷', baseName: '樱花', oddName: '郁金香', cols: 4, rows: 4 },
    { base: '🐟', odd: '🐠', baseName: '小鱼', oddName: '热带鱼', cols: 4, rows: 4 },
    { base: '⭐', odd: '🌟', baseName: '星星', oddName: '闪亮的星星', cols: 5, rows: 5 },
    { base: '🐰', odd: '🐼', baseName: '小兔', oddName: '熊猫', cols: 5, rows: 5 }
  ];

  var els = {
    prompt: $('#prompt'),
    grid: $('#spotGrid'),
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

  function currentQuestionText() {
    return '找一找，哪一个不一样？';
  }

  function buildRounds() {
    return ROUNDS.map(function (def) {
      var total = def.cols * def.rows;
      return {
        base: def.base,
        odd: def.odd,
        baseName: def.baseName,
        oddName: def.oddName,
        cols: def.cols,
        rows: def.rows,
        oddIndex: Math.floor(Math.random() * total),
        total: total
      };
    });
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = '找一找，哪一个不一样？';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    els.grid.style.setProperty('--cols', round.cols);
    els.grid.innerHTML = '';
    for (var i = 0; i < round.total; i++) {
      (function (idx) {
        var isOdd = idx === round.oddIndex;
        var cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'spot-cell';
        cell.textContent = isOdd ? round.odd : round.base;
        cell.setAttribute('aria-label', '图案 ' + (idx + 1));
        cell.addEventListener('click', function () { checkAnswer(cell, isOdd); });
        els.grid.appendChild(cell);
      })(i);
    }

    K.speak(currentQuestionText());
  }

  function checkAnswer(cell, isOdd) {
    if (state.locked) return;
    var round = state.rounds[state.index];
    if (isOdd) {
      state.locked = true;
      cell.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      var msg = '找到啦！在' + round.baseName + '里藏着' + round.oddName + '。';
      els.feedback.textContent = msg;
      els.feedback.classList.remove('is-hint');
      K.speak(msg);
      state.timer = window.setTimeout(nextRound, 1100);
    } else {
      state.roundMistake = true;
      K.tone('soft');
      K.shake(cell);
      cell.classList.add('wrong');
      window.setTimeout(function () { cell.classList.remove('wrong'); }, 450);
      els.feedback.textContent = '不是这个哦，再仔细看一看，它们有一点不一样。';
      els.feedback.classList.add('is-hint');
      K.speak('不是这个哦，再仔细看一看，它们有一点不一样。');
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
      title: stars === 3 ? '火眼金睛小侦探！' : '完成啦，真棒！',
      desc: '你完成了全部 ' + total + ' 关，第一次就找对了 ' + state.firstTry + ' 关！',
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

  K.bindSpeak($('#btnSpeak'), currentQuestionText);
  startGame();
})();
