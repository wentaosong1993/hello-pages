/* 字母云朵 · 听音找字母（4–6 岁）
 * 目标：听辨大写字母 A–Z 的英文名称，建立字母音与字形的联系。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var A = window.KidsAlphabet;
  var $ = K.$;
  var TOTAL = 6;

  var els = {
    prompt: $('#prompt'),
    subHint: $('#subHint'),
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

  function currentLetter() {
    var round = state.rounds[state.index];
    return round ? round.target : null;
  }

  function playCurrentLetter() {
    var item = currentLetter();
    if (!item) return;
    if (!K.supportsSpeech()) {
      els.subHint.textContent = '当前设备不支持语音，请家长帮忙读出字母。';
      return;
    }
    K.speakEnglish('Letter ' + item.u, 0.72);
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
    els.prompt.textContent = K.supportsSpeech()
      ? '听一听，是哪个字母？'
      : '听一听，是哪个字母？（家长提示：' + round.target.u + '）';
    els.subHint.textContent = K.supportsSpeech()
      ? '点小喇叭，听一听字母的发音。'
      : '当前设备不支持语音，请家长读出字母。';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    els.options.innerHTML = '';
    round.options.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = item.u;
      btn.setAttribute('aria-label', '大写字母 ' + item.u);
      btn.addEventListener('click', function () { checkAnswer(btn, item); });
      els.options.appendChild(btn);
    });

    playCurrentLetter();
  }

  function checkAnswer(btn, item) {
    if (state.locked) return;
    var round = state.rounds[state.index];
    if (item.u === round.target.u) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      var t = round.target;
      els.feedback.textContent = '对啦！这是字母 ' + t.u + '。' + t.u + ' is for ' + t.word + '（' + t.zh + '）' + t.emoji;
      els.feedback.classList.remove('is-hint');
      if (K.supportsSpeech()) {
        K.speakEnglish(t.u + '. ' + t.u + ' is for ' + t.word + '.', 0.78);
      }
      state.timer = window.setTimeout(nextRound, 1500);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      els.feedback.textContent = '再听一听，是另一个字母哦。';
      els.feedback.classList.add('is-hint');
      playCurrentLetter();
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
      title: stars === 3 ? '听力小达人！' : '完成啦，真棒！',
      desc: '你听对了 ' + state.firstTry + ' 个字母（共 ' + total + ' 个），耳朵真灵敏！',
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

  $('#btnPlay').addEventListener('click', playCurrentLetter);
  K.bindSpeak($('#btnSpeak'), function () { playCurrentLetter(); });
  startGame();
})();
