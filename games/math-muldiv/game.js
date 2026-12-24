/* 乘除小魔法 · 分组与平均分（5–6 岁）
 * 目标：在“几个几”的分组情境中初步理解乘法，在“平均分”的情境中
 *       初步理解除法；以重复相加与逐个分配为理解支架，不要求背口诀。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;

  var ROUNDS = [
    { op: '×', groups: 2, per: 2, emoji: '🍄', name: '蘑菇', container: '花盆', story: '有 2 个花盆，每盆长了 2 朵蘑菇，一共有几朵？' },
    { op: '×', groups: 3, per: 2, emoji: '🌻', name: '向日葵', container: '花盆', story: '有 3 个花盆，每盆开了 2 朵向日葵，一共有几朵？' },
    { op: '×', groups: 2, per: 4, emoji: '🍓', name: '草莓', container: '篮子', story: '有 2 个篮子，每篮装了 4 颗草莓，一共有几颗？' },
    { op: '÷', groups: 3, per: 2, emoji: '🌼', name: '小花', container: '花盆', story: '有 6 朵小花，平均分到 3 个花盆里，每盆分到几朵？' },
    { op: '÷', groups: 2, per: 4, emoji: '🍄', name: '蘑菇', container: '篮子', story: '有 8 朵蘑菇，平均放进 2 个篮子，每篮放几朵？' },
    { op: '÷', groups: 5, per: 2, emoji: '🍎', name: '苹果', container: '小矮人', story: '有 10 个苹果，平均分给 5 个小矮人，每人分到几个？' }
  ];

  var els = {
    prompt: $('#prompt'),
    subHint: $('#subHint'),
    visual: $('#magicVisual'),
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
    return round.op === '×' ? round.groups * round.per : round.per;
  }

  function totalOf(round) {
    return round.op === '×' ? round.groups * round.per : round.groups * round.per;
  }

  function currentQuestionText() {
    var round = state.rounds[state.index];
    return round ? round.story : '';
  }

  function makeOptions(round) {
    var ans = answerOf(round);
    var candidates;
    if (round.op === '×') {
      candidates = [round.groups + round.per, ans + 1, ans - 1, ans - round.groups, ans + round.per];
    } else {
      candidates = [round.per + 1, round.per - 1, round.groups * round.per - round.groups, round.groups, round.per + 2];
    }
    var pool = [];
    candidates.forEach(function (n) {
      if (n >= 1 && n <= 20 && n !== ans && pool.indexOf(n) === -1) pool.push(n);
    });
    var picked = K.sample(pool, 2);
    return K.shuffle([ans].concat(picked));
  }

  function renderVisual(round, reveal) {
    if (round.op === '×') {
      var groupsHtml = '';
      for (var g = 0; g < round.groups; g++) {
        var items = '';
        for (var i = 0; i < round.per; i++) items += '<span class="item">' + round.emoji + '</span>';
        groupsHtml += '<div class="group-box" aria-label="一组 ' + round.per + ' 个">' + items + '</div>';
      }
      els.visual.innerHTML =
        '<div class="group-board">' + groupsHtml + '</div>' +
        '<div class="board-caption">每组 ' + round.per + ' 个 · 一共有 ' + round.groups + ' 组</div>';
      els.equation.innerHTML =
        '<span>' + round.groups + '</span>' +
        '<span aria-hidden="true">×</span>' +
        '<span>' + round.per + '</span>' +
        '<span aria-hidden="true">=</span>' +
        '<span class="eq-q">?</span>';
      els.equation.setAttribute('aria-label', round.groups + ' 乘 ' + round.per + ' 等于几');
    } else {
      var total = totalOf(round);
      var pile = '';
      for (var t = 0; t < total; t++) pile += '<span class="item">' + round.emoji + '</span>';
      var boxes = '';
      for (var b = 0; b < round.groups; b++) {
        if (reveal) {
          var fill = '';
          for (var f = 0; f < round.per; f++) fill += '<span class="item">' + round.emoji + '</span>';
          boxes += '<div class="share-box filled" aria-label="每份 ' + round.per + ' 个">' + fill + '</div>';
        } else {
          boxes += '<div class="share-box" aria-label="待分配"><span>?</span></div>';
        }
      }
      els.visual.innerHTML =
        '<div class="share-board">' +
          '<div class="share-pile-wrap">' +
            '<div class="share-pile" aria-label="一共 ' + total + ' 个">' + pile + '</div>' +
            '<span class="mini-label">一共 ' + total + ' 个</span>' +
          '</div>' +
          '<span class="share-arrow" aria-hidden="true">→</span>' +
          '<div class="share-groups" aria-label="平均分给 ' + round.groups + ' 份">' + boxes + '</div>' +
        '</div>';
      els.equation.innerHTML =
        '<span>' + total + '</span>' +
        '<span aria-hidden="true">÷</span>' +
        '<span>' + round.groups + '</span>' +
        '<span aria-hidden="true">=</span>' +
        '<span class="eq-q">' + (reveal ? round.per : '?') + '</span>';
      els.equation.setAttribute('aria-label', total + ' 除以 ' + round.groups + ' 等于几');
    }
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = round.story;
    els.subHint.textContent = round.op === '×'
      ? '看一看每组有几个，数一数有几组。'
      : '把总数平均分一分，看看每份有几个。';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    renderVisual(round, false);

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

  function repeatAddition(round) {
    var parts = [];
    for (var i = 0; i < round.groups; i++) parts.push(round.per);
    return parts.join(' 加 ');
  }

  function failHint(round) {
    if (round.op === '×') {
      return '每组有 ' + round.per + ' 个，一共有 ' + round.groups + ' 组。一组一组地数一数，也可以 ' + round.per + ' 个 ' + round.per + ' 个地加一加。';
    }
    return '把 ' + totalOf(round) + ' 个平均分给 ' + round.groups + ' 个' + round.container + '，可以一个一个轮流分一分。';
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
      var msg;
      if (round.op === '×') {
        msg = '对啦！' + round.groups + ' 个 ' + round.per + ' 相加，' + repeatAddition(round) + ' 等于 ' + ans + '。';
        K.speak('对啦！' + round.groups + ' 个 ' + round.per + '，' + repeatAddition(round) + ' 等于 ' + ans + '。');
      } else {
        renderVisual(round, true);
        msg = '对啦！把 ' + totalOf(round) + ' 个平均分成 ' + round.groups + ' 份，每份是 ' + ans + ' 个。';
        K.speak('对啦！把 ' + totalOf(round) + ' 个平均分成 ' + round.groups + ' 份，每份是 ' + ans + ' 个。');
      }
      els.feedback.textContent = msg;
      els.feedback.classList.remove('is-hint');
      state.timer = window.setTimeout(nextRound, 1600);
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
      title: stars === 3 ? '乘除小魔法师！' : '完成啦，真棒！',
      desc: '你完成了 ' + total + ' 个分一分的小魔法，第一次就答对 ' + state.firstTry + ' 个！',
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
