/* 加减小超市（4–6 岁）
 * 目标：在 10 以内加减与 “10 加几 / 十几减几” 的情境中理解加减含义，
 *       用点数、合并、拿走等动作表象支持运算。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;

  var ROUNDS = [
    { op: '+', a: 3, b: 2, emoji: '🍎', name: '苹果', story: '原来有 3 个苹果，又来了 2 个，一共有几个？' },
    { op: '+', a: 4, b: 3, emoji: '🍓', name: '草莓', story: '原来有 4 个草莓，又来了 3 个，一共有几个？' },
    { op: '-', a: 6, b: 2, emoji: '🍐', name: '梨', story: '有 6 个梨，小兔买走了 2 个，还剩几个？', who: '小兔' },
    { op: '+', a: 5, b: 5, emoji: '🍪', name: '饼干', story: '原来有 5 块饼干，又来了 5 块，一共有几块？' },
    { op: '-', a: 9, b: 4, emoji: '🥕', name: '胡萝卜', story: '有 9 根胡萝卜，小熊买走了 4 根，还剩几根？', who: '小熊' },
    { op: '-', a: 8, b: 3, emoji: '🍊', name: '橘子', story: '有 8 个橘子，小猴买走了 3 个，还剩几个？', who: '小猴' },
    { op: '+', a: 10, b: 3, emoji: '🍎', name: '苹果', ten: true, story: '盒子里有 10 个苹果，外面还有 3 个，一共有几个？' },
    { op: '-', a: 13, b: 3, emoji: '🍓', name: '草莓', ten: true, story: '一共有 13 个草莓，小兔买走了 3 个，还剩几个？', who: '小兔' }
  ];

  var els = {
    prompt: $('#prompt'),
    subHint: $('#subHint'),
    visual: $('#shopVisual'),
    equation: $('#equation'),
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

  function answerOf(round) {
    return round.op === '+' ? round.a + round.b : round.a - round.b;
  }

  function currentQuestionText() {
    var round = state.rounds[state.index];
    return round ? round.story : '';
  }

  function makeOptions(round) {
    var ans = answerOf(round);
    var pool = [ans + 1, ans - 1, ans + 2, ans - 2].filter(function (n) {
      return n >= 1 && n <= 20 && n !== ans;
    });
    var misconception = round.op === '-' ? round.a + round.b : Math.abs(round.a - round.b);
    if (misconception >= 1 && misconception <= 20 && misconception !== ans && pool.indexOf(misconception) === -1) {
      pool.push(misconception);
    }
    var picked = K.sample(pool, 2);
    return K.shuffle([ans].concat(picked));
  }

  function itemMarkup(emoji, removed) {
    return '<span class="shop-item' + (removed ? ' removed' : '') + '">' + emoji + '</span>';
  }

  function renderItems(round, count, removedCount) {
    var html = '';
    if (round.ten && count >= 10) {
      var pack = '';
      for (var i = 0; i < 10; i++) pack += itemMarkup(round.emoji, false);
      html += '<div class="ten-pack" aria-label="10 个">' + pack + '</div>';
      var looseCount = count - 10;
      var loose = '';
      for (var j = 0; j < looseCount; j++) {
        loose += itemMarkup(round.emoji, j >= looseCount - removedCount);
      }
      html += '<div class="loose-items">' + loose + '</div>';
    } else {
      for (var k = 0; k < count; k++) {
        html += itemMarkup(round.emoji, k >= count - removedCount);
      }
    }
    return html;
  }

  function renderVisual(round) {
    if (round.op === '+') {
      els.visual.innerHTML =
        '<div class="shop-row">' +
          '<div class="item-group half-group" aria-label="原来有 ' + round.a + ' 个">' + renderItems(round, round.a, 0) + '</div>' +
          '<span class="op-sign" aria-hidden="true">＋</span>' +
          '<div class="item-group half-group" aria-label="又来了 ' + round.b + ' 个">' + renderItems(round, round.b, 0) + '</div>' +
        '</div>';
    } else {
      els.visual.innerHTML =
        '<div class="shop-row">' +
          '<div class="item-group" aria-label="一共有 ' + round.a + ' 个">' + renderItems(round, round.a, round.b) + '</div>' +
        '</div>';
    }
    var opSign = round.op === '+' ? '＋' : '－';
    els.equation.innerHTML =
      '<span>' + round.a + '</span>' +
      '<span aria-hidden="true">' + opSign + '</span>' +
      '<span>' + round.b + '</span>' +
      '<span aria-hidden="true">＝</span>' +
      '<span class="eq-q">?</span>';
    els.equation.setAttribute('aria-label', round.a + (round.op === '+' ? ' 加 ' : ' 减 ') + round.b + ' 等于几');
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = round.story;
    els.subHint.textContent = round.op === '+' ? '点一点商品数一数，合起来有几个？' : '先数一数一共有几个，再划掉被拿走的。';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    renderVisual(round);

    els.options.innerHTML = '';
    makeOptions(round).forEach(function (n) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = n;
      btn.setAttribute('aria-label', n);
      btn.addEventListener('click', function () { checkAnswer(btn, n); });
      els.options.appendChild(btn);
    });

    K.speak(round.story);
  }

  function failHint(round) {
    if (round.ten) {
      return round.op === '+'
        ? '一盒是 10 个，从 10 再往后数 ' + round.b + ' 个，就是十几哦。'
        : '一共有 ' + round.a + ' 个，拿走 ' + round.b + ' 个，看看还剩几个？';
    }
    return round.op === '+'
      ? '用小手点一点，先数左边，再数右边，合起来有几个？'
      : '先数一共有几个，再划掉被拿走的，剩下几个？';
  }

  function checkAnswer(btn, n) {
    if (state.locked) return;
    var round = state.rounds[state.index];
    var ans = answerOf(round);
    if (n === ans) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      var msg = '对啦！' + round.a + (round.op === '+' ? ' 加 ' : ' 减 ') + round.b + ' 等于 ' + ans + '。';
      els.feedback.textContent = msg;
      els.feedback.classList.remove('is-hint');
      K.speak(msg);
      state.timer = window.setTimeout(nextRound, 1400);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      var hint = failHint(round);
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
      title: stars === 3 ? '加减小掌柜！' : '完成啦，真棒！',
      desc: '你算出了 ' + total + ' 道小超市的题目，第一次就算对 ' + state.firstTry + ' 题！',
      stars: stars,
      onAgain: startGame
    });
  }

  function startGame() {
    if (state.timer) window.clearTimeout(state.timer);
    state.rounds = ROUNDS.map(function (r) {
      var copy = {};
      Object.keys(r).forEach(function (k) { copy[k] = r[k]; });
      return copy;
    });
    state.index = 0;
    state.firstTry = 0;
    state.locked = false;
    showRound();
  }

  K.bindSpeak($('#btnSpeak'), currentQuestionText);
  startGame();
})();
