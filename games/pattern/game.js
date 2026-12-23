/* 规律小火车（5–6 岁）
 * 目标：发现 AB、AAB、ABB、ABC 等简单重复规律，并据此推理预测下一个。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;

  var EMOJI_NAMES = {
    '🍎': '苹果', '🍌': '香蕉', '🍇': '葡萄', '🍓': '草莓', '🍒': '樱桃', '🍊': '橘子',
    '🌸': '樱花', '🌼': '小黄花', '🌺': '大红花', '🌷': '郁金香',
    '⭐': '星星', '🌙': '月亮', '☀️': '太阳', '🌟': '闪亮的星星',
    '🐟': '小鱼', '🐠': '热带鱼', '🐙': '章鱼', '🐬': '海豚',
    '🔴': '红色', '🟡': '黄色', '🔵': '蓝色', '🟢': '绿色', '🟣': '紫色'
  };

  var ROUNDS = [
    { seq: ['🍎', '🍌', '🍎', '🍌', '🍎'], answer: '🍌', extras: ['🍇', '🍓'] },
    { seq: ['🌸', '🌼', '🌸', '🌼', '🌸'], answer: '🌼', extras: ['🌺', '🌷'] },
    { seq: ['⭐', '⭐', '🌙', '⭐', '⭐'], answer: '🌙', extras: ['☀️', '🌟'] },
    { seq: ['🐟', '🐟', '🐠', '🐟', '🐟'], answer: '🐠', extras: ['🐙', '🐬'] },
    { seq: ['🔴', '🟡', '🔵', '🔴', '🟡'], answer: '🔵', extras: ['🟢', '🟣'] },
    { seq: ['🍓', '🍇', '🍇', '🍓', '🍇'], answer: '🍇', extras: ['🍎', '🍒'] }
  ];

  var els = {
    prompt: $('#prompt'),
    patternRow: $('#patternRow'),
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

  function nameOf(emoji) {
    return EMOJI_NAMES[emoji] || '图案';
  }

  function seqNames(seq) {
    return seq.map(nameOf).join('、');
  }

  function buildRounds() {
    return ROUNDS.map(function (def) {
      var options = K.shuffle([def.answer].concat(def.extras));
      return { seq: def.seq, answer: def.answer, options: options };
    });
  }

  function currentQuestionText() {
    var round = state.rounds[state.index];
    if (!round) return '';
    return '看一看，' + seqNames(round.seq) + '，接下来应该是什么呢？';
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = '看一看，接下来应该是什么？';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    els.patternRow.innerHTML = '';
    round.seq.forEach(function (emoji) {
      var item = document.createElement('div');
      item.className = 'pattern-item';
      item.textContent = emoji;
      els.patternRow.appendChild(item);
    });
    var missing = document.createElement('div');
    missing.className = 'pattern-item missing';
    missing.textContent = '?';
    missing.setAttribute('aria-label', '接下来是什么');
    els.patternRow.appendChild(missing);

    els.options.innerHTML = '';
    round.options.forEach(function (emoji) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = emoji;
      btn.setAttribute('aria-label', nameOf(emoji));
      btn.addEventListener('click', function () { checkAnswer(btn, emoji); });
      els.options.appendChild(btn);
    });

    K.speak(currentQuestionText());
  }

  function checkAnswer(btn, emoji) {
    if (state.locked) return;
    var round = state.rounds[state.index];
    if (emoji === round.answer) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      var msg = '答对啦！接下来是' + nameOf(emoji) + '。';
      els.feedback.textContent = msg;
      els.feedback.classList.remove('is-hint');
      K.speak(msg);
      state.timer = window.setTimeout(nextRound, 1100);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      els.feedback.textContent = '按顺序读一读：' + seqNames(round.seq) + '……找一找重复的规律。';
      els.feedback.classList.add('is-hint');
      K.speak('按顺序读一读：' + seqNames(round.seq) + '，找一找重复的规律。');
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
      title: stars === 3 ? '规律小侦探！' : '完成啦，真棒！',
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
