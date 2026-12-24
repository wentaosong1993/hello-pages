/* 字母回声谷 · 听一听说一说（3–6 岁）
 * 目标：听辨并跟读 A–Z 字母名称与示例单词，建立开口说英语的自信。
 * 说明：不录音、不上传；孩子大声跟读后自行点击「我说好啦」。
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
    echoLetter: $('#echoLetter'),
    echoWord: $('#echoWord'),
    btnListen: $('#btnListen'),
    btnSpoke: $('#btnSpoke'),
    feedback: $('#feedback'),
    roundLabel: $('#roundLabel'),
    dots: $('#dots')
  };

  var state = {
    rounds: [],
    index: 0,
    locked: false,
    timer: null
  };

  function currentItem() {
    return state.rounds[state.index] || null;
  }

  function playAudio() {
    var t = currentItem();
    if (!t) return;
    if (!K.supportsSpeech()) {
      els.feedback.textContent = '请家长带读：' + t.u + '，' + t.word + '（' + t.zh + '）。';
      els.feedback.classList.add('is-hint');
      els.btnSpoke.disabled = false;
      return;
    }
    els.echoLetter.classList.remove('speaking');
    void els.echoLetter.offsetWidth;
    els.echoLetter.classList.add('speaking');
    window.setTimeout(function () { els.echoLetter.classList.remove('speaking'); }, 1400);
    els.btnSpoke.disabled = false;
    if (!els.btnSpoke.textContent || els.btnSpoke.textContent.indexOf('我说好啦') === -1) {
      els.btnSpoke.textContent = '🎤 我说好啦';
    }
    K.speakEnglish(t.u + '. ' + t.u + ' is for ' + t.word + '.', 0.7);
  }

  function buildRounds() {
    return K.sample(A.LIST, TOTAL);
  }

  function showRound() {
    var t = state.rounds[state.index];
    state.locked = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.echoLetter.textContent = t.u + ' ' + t.l;
    els.echoWord.textContent = t.word + ' ' + t.emoji + ' ' + t.zh;
    els.prompt.textContent = '听一听，大声跟读吧！';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);

    if (K.supportsSpeech()) {
      els.subHint.textContent = '先点「听一听」，再跟着读一遍。';
      els.btnSpoke.disabled = true;
      els.btnSpoke.textContent = '🎤 我说好啦';
    } else {
      els.subHint.textContent = '当前设备不支持语音，请家长带读字母和单词。';
      els.btnSpoke.disabled = false;
    }
    playAudio();
  }

  function onListen() {
    if (state.locked) return;
    playAudio();
  }

  function onSpoke() {
    if (state.locked || els.btnSpoke.disabled) return;
    state.locked = true;
    K.tone('success');
    els.feedback.textContent = '真棒！你大声读出来啦！';
    els.feedback.classList.remove('is-hint');
    K.speak('真棒！你大声读出来啦！');
    state.timer = window.setTimeout(nextRound, 1100);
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
    K.showWin({
      title: '开口小达人！',
      desc: '你跟着读了 ' + state.rounds.length + ' 个字母和单词，真勇敢！大声说出来就是最棒的！',
      stars: 3,
      onAgain: startGame
    });
  }

  function startGame() {
    if (state.timer) window.clearTimeout(state.timer);
    state.rounds = buildRounds();
    state.index = 0;
    state.locked = false;
    showRound();
  }

  els.btnListen.addEventListener('click', onListen);
  els.btnSpoke.addEventListener('click', onSpoke);
  $('#btnSpeak').addEventListener('click', onListen);
  startGame();
})();
