/* 字母小火车 · A–Z 顺序（4–6 岁）
 * 目标：熟悉 A–Z 字母顺序，能根据前后字母推理出缺少的字母。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var A = window.KidsAlphabet;
  var $ = K.$;
  var TOTAL = 6;

  var els = {
    prompt: $('#prompt'),
    trainRow: $('#trainRow'),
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
    return '字母小火车排好队，哪个字母掉队了？';
  }

  function buildRounds() {
    var starts = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]).slice(0, TOTAL);
    return starts.map(function (start) {
      var seq = A.upper.slice(start, start + 5);
      var miss = 1 + Math.floor(Math.random() * 3); /* 1..3：左右都有邻居 */
      var answer = seq[miss];
      var pool = A.upper.filter(function (u) { return seq.indexOf(u) === -1; });
      var extras = K.sample(pool, 2);
      return {
        seq: seq,
        miss: miss,
        answer: answer,
        options: K.shuffle([answer].concat(extras))
      };
    });
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = '🚂 字母小火车排好队，哪个字母掉队了？';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    els.trainRow.innerHTML = '';
    round.seq.forEach(function (letter, i) {
      var car = document.createElement('div');
      car.className = 'train-car' + (i === round.miss ? ' missing' : '');
      car.textContent = i === round.miss ? '?' : letter;
      if (i === round.miss) car.setAttribute('aria-label', '缺少的字母');
      els.trainRow.appendChild(car);
    });

    els.options.innerHTML = '';
    round.options.forEach(function (letter) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = letter;
      btn.setAttribute('aria-label', '字母 ' + letter);
      btn.addEventListener('click', function () { checkAnswer(btn, letter); });
      els.options.appendChild(btn);
    });

    K.speak(questionText());
  }

  function checkAnswer(btn, letter) {
    if (state.locked) return;
    var round = state.rounds[state.index];
    if (letter === round.answer) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      var prev = round.seq[round.miss - 1];
      var next = round.seq[round.miss + 1];
      var msg = '对啦！' + prev + ' 和 ' + next + ' 中间是字母 ' + letter + '。';
      els.feedback.textContent = msg;
      els.feedback.classList.remove('is-hint');
      K.speak(msg);
      state.timer = window.setTimeout(nextRound, 1300);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      var hint = '按顺序唱一唱字母歌：A、B、C……看看缺了谁？';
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
      title: stars === 3 ? '字母小司机！' : '完成啦，真棒！',
      desc: '你帮 ' + total + ' 个掉队的字母坐回了小火车，第一次就找对 ' + state.firstTry + ' 个！',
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
