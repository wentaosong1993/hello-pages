/* 数一数 · 果园摘果子（3–4 岁）
 * 目标：手口一致点数 5 以内物体，理解“数到最后一个数就是总数”。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;

  var FRUITS = [
    { emoji: '🍎', name: '苹果' },
    { emoji: '🍊', name: '橘子' },
    { emoji: '🍓', name: '草莓' },
    { emoji: '🍇', name: '葡萄' },
    { emoji: '🍑', name: '桃子' },
    { emoji: '🍐', name: '梨' }
  ];
  var COUNTS = [2, 3, 4, 5, 5];

  var els = {
    prompt: $('#prompt'),
    fruitZone: $('#fruitZone'),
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

  function currentQuestionText() {
    var round = state.rounds[state.index];
    return round ? '数一数，有几个' + round.fruit.name + '？' : '';
  }

  function makeNumberOptions(correct) {
    var pool = [1, 2, 3, 4, 5, 6].filter(function (n) { return n !== correct; });
    pool.sort(function (a, b) { return Math.abs(a - correct) - Math.abs(b - correct); });
    var near = pool.slice(0, 2);
    return K.shuffle([correct].concat(near));
  }

  function buildRounds() {
    var fruits = K.sample(FRUITS, COUNTS.length);
    return COUNTS.map(function (count, i) {
      return { count: count, fruit: fruits[i] };
    });
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = '数一数，有几个' + round.fruit.name + '？';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    els.fruitZone.innerHTML = '';
    for (var i = 0; i < round.count; i++) {
      (function () {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'fruit';
        btn.textContent = round.fruit.emoji;
        btn.setAttribute('aria-label', round.fruit.name + '，点一下数一个');
        btn.addEventListener('click', function () {
          btn.classList.toggle('counted');
          K.tone('flip');
        });
        els.fruitZone.appendChild(btn);
      })();
    }

    els.options.innerHTML = '';
    makeNumberOptions(round.count).forEach(function (n) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = n;
      btn.setAttribute('aria-label', n + ' 个');
      btn.addEventListener('click', function () { checkAnswer(btn, n); });
      els.options.appendChild(btn);
    });

    K.speak(currentQuestionText());
  }

  function checkAnswer(btn, value) {
    if (state.locked) return;
    var round = state.rounds[state.index];

    if (value === round.count) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      els.feedback.textContent = '答对啦！一共有 ' + round.count + ' 个' + round.fruit.name + '。';
      els.feedback.classList.remove('is-hint');
      K.speak('答对啦，一共有' + round.count + '个' + round.fruit.name);
      state.timer = window.setTimeout(nextRound, 1100);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      K.shake(els.fruitZone);
      els.feedback.textContent = '再数一数，点一点水果，点一个数一个哦。';
      els.feedback.classList.add('is-hint');
      K.speak('再数一数，点一点水果，点一个数一个哦。');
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
      title: stars === 3 ? '数数小达人！' : '完成啦，真棒！',
      desc: '你完成了全部 ' + total + ' 关，第一次就答对了 ' + state.firstTry + ' 关！',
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
