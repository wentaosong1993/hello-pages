/* 字母雨林 · 大小写配对（4–6 岁）
 * 目标：认识 A–Z 的大写与小写对应关系，感知大小写字形联系。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var A = window.KidsAlphabet;
  var $ = K.$;
  var TOTAL = 6;

  var els = {
    prompt: $('#prompt'),
    modelLetter: $('#modelLetter'),
    modelWord: $('#modelWord'),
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
    return round ? '大写字母 ' + round.target.u + '，它的小写字母是哪个？' : '';
  }

  function buildRounds() {
    return K.sample(A.LIST, TOTAL).map(function (item) {
      var others = K.sample(A.LIST.filter(function (x) { return x.u !== item.u; }), 2);
      return { target: item, options: K.shuffle([item].concat(others)) };
    });
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = '找一找，大写字母 ' + round.target.u + ' 的小写好朋友是谁？';
    els.modelLetter.textContent = round.target.u;
    els.modelWord.textContent = round.target.u + ' · ' + round.target.word + ' ' + round.target.zh + ' ' + round.target.emoji;
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    els.options.innerHTML = '';
    round.options.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = item.l;
      btn.setAttribute('aria-label', '小写字母 ' + item.l);
      btn.addEventListener('click', function () { checkAnswer(btn, item); });
      els.options.appendChild(btn);
    });

    K.speak(currentQuestionText(), { rate: 0.85 });
  }

  function checkAnswer(btn, item) {
    if (state.locked) return;
    var round = state.rounds[state.index];
    var t = round.target;
    if (item.l === t.l) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      els.feedback.textContent = '答对啦！大写 ' + t.u + ' 和小写 ' + t.l + ' 是一对好朋友。' + t.u + ' is for ' + t.word + ' ' + t.emoji;
      els.feedback.classList.remove('is-hint');
      K.speak('答对啦！大写 ' + t.u + ' 和小写 ' + t.l + ' 是一对好朋友。', { rate: 0.85 });
      state.timer = window.setTimeout(nextRound, 1400);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      var hint = '小提示：大写 ' + t.u + ' 的小写是 ' + t.l + '，找一找它在哪片树叶上？';
      els.feedback.textContent = hint;
      els.feedback.classList.add('is-hint');
      K.speak(hint, { rate: 0.85 });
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
      title: stars === 3 ? '配对小能手！' : '完成啦，真棒！',
      desc: '你认识了 ' + total + ' 组大小写字母好朋友，第一次就配对成功 ' + state.firstTry + ' 组！',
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
