/* 比一比 · 大小长短（4–5 岁）
 * 目标：比较物体的大小、长短和数量多少，体验“一端对齐”“一一对应”的比较方法。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;

  var FACE_SVG =
    '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<circle cx="50" cy="50" r="46" fill="#FF8A7A"/>' +
    '<circle cx="35" cy="42" r="5" fill="#fff"/>' +
    '<circle cx="65" cy="42" r="5" fill="#fff"/>' +
    '<path d="M34 62 Q50 76 66 62" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
    '</svg>';

  var ROUND_DEFS = [
    { kind: 'size', pick: 'big', question: '哪个更大？', hint: '比一比，哪个圆占的地方更大？' },
    { kind: 'length', pick: 'long', question: '哪根更长？', hint: '把两根小棒的一头对齐，比一比谁更长。' },
    { kind: 'quantity', pick: 'more', question: '哪边更多？', hint: '用小手点一点，数一数哪边更多。' },
    { kind: 'size', pick: 'small', question: '哪个更小？', hint: '比一比，哪个圆占的地方更小？' },
    { kind: 'length', pick: 'short', question: '哪根更短？', hint: '把两根小棒的一头对齐，比一比谁更短。' },
    { kind: 'quantity', pick: 'less', question: '哪边更少？', hint: '数一数，哪边的点点更少？' },
    { kind: 'size', pick: 'big', question: '哪个更大？', hint: '比一比，哪个圆占的地方更大？' },
    { kind: 'quantity', pick: 'more', question: '哪边更多？', hint: '用小手点一点，数一数哪边更多。' }
  ];

  var els = {
    prompt: $('#prompt'),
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

  function buildRound(def) {
    var pair;
    if (def.kind === 'size') {
      pair = [
        { key: 'big', value: null },
        { key: 'small', value: null }
      ];
    } else if (def.kind === 'length') {
      pair = [
        { key: 'long', value: 86 },
        { key: 'short', value: 48 }
      ];
    } else {
      var more = K.sample([7, 8, 9], 1)[0];
      var diff = K.sample([2, 3], 1)[0];
      var less = Math.max(3, more - diff);
      pair = [
        { key: 'more', value: more },
        { key: 'less', value: less }
      ];
    }
    if (Math.random() < 0.5) pair.reverse();
    var options = pair.map(function (item) {
      return { key: item.key, value: item.value, correct: item.key === def.pick };
    });
    return { def: def, options: options };
  }

  function buildRounds() {
    return ROUND_DEFS.map(buildRound);
  }

  function optionMarkup(round, opt) {
    var kind = round.def.kind;
    if (kind === 'size') {
      var style = opt.key === 'big'
        ? 'width: min(78%, 170px);'
        : 'width: min(40%, 84px);';
      return '<div class="size-face" style="' + style + '">' + FACE_SVG + '</div>';
    }
    if (kind === 'length') {
      return '<div class="bar-wrap"><div class="bar" style="width: ' + opt.value + '%;"></div></div>';
    }
    var dots = '';
    for (var i = 0; i < opt.value; i++) {
      dots += '<span class="q-dot"></span>';
    }
    return '<div class="dot-box"><div class="dot-grid" aria-hidden="true">' + dots + '</div></div>';
  }

  function explanation(round, opt) {
    if (round.def.kind === 'size') {
      return opt.key === 'big' ? '对啦！这个大，那个小。' : '对啦！这个小，那个大。';
    }
    if (round.def.kind === 'length') {
      return opt.key === 'long' ? '对啦！这根更长，那根更短。' : '对啦！这根更短，那根更长。';
    }
    var more = 0;
    var less = 0;
    round.options.forEach(function (o) {
      if (o.key === 'more') more = o.value;
      if (o.key === 'less') less = o.value;
    });
    return '对啦！' + more + ' 个比 ' + less + ' 个多，' + less + ' 个比 ' + more + ' 个少。';
  }

  function currentQuestionText() {
    var round = state.rounds[state.index];
    return round ? round.def.question : '';
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = round.def.question;
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 题 / 共 ' + state.rounds.length + ' 题';
    K.renderDots(els.dots, state.rounds.length, state.index);

    els.options.innerHTML = '';
    round.options.forEach(function (opt, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.innerHTML = optionMarkup(round, opt);
      btn.setAttribute('aria-label', '选项 ' + (i + 1));
      btn.addEventListener('click', function () { checkAnswer(btn, round, opt); });
      els.options.appendChild(btn);
    });

    K.speak(round.def.question);
  }

  function checkAnswer(btn, round, opt) {
    if (state.locked) return;
    if (opt.correct) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      var msg = explanation(round, opt);
      els.feedback.textContent = msg;
      els.feedback.classList.remove('is-hint');
      K.speak(msg);
      state.timer = window.setTimeout(nextRound, 1200);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      els.feedback.textContent = round.def.hint;
      els.feedback.classList.add('is-hint');
      K.speak(round.def.hint);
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
      title: stars === 3 ? '比较小能手！' : '完成啦，真棒！',
      desc: '你完成了全部 ' + total + ' 题，第一次就答对了 ' + state.firstTry + ' 题！',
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

  K.bindSpeak($('#btnSpeak'), function () {
    var round = state.rounds[state.index];
    return round ? round.def.question + ' ' + round.def.hint : '';
  });
  startGame();
})();
