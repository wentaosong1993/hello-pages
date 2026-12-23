/* 记忆翻翻乐（4–6 岁）
 * 目标：在翻转与配对中锻炼视觉工作记忆、注意力和位置记忆策略。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;

  var POOL = ['🐶', '🐱', '🐰', '🐼', '🦊', '🐸', '🐵', '🦁', '🐨', '🐷'];
  var PAIRS = 4;
  var INSTRUCTION = '翻开两张卡片，找出一对好朋友。记住它们的位置哦！';

  var els = {
    grid: $('#memoryGrid'),
    feedback: $('#feedback'),
    statusLabel: $('#statusLabel'),
    dots: $('#dots')
  };

  var state = {
    first: null,
    lock: false,
    moves: 0,
    matched: 0,
    timer: null
  };

  function updateStatus() {
    els.statusLabel.textContent = '找到 ' + state.matched + ' / ' + PAIRS + ' 对 · 配对 ' + state.moves + ' 次';
    K.renderDots(els.dots, PAIRS, state.matched);
  }

  function buildCards() {
    var picked = K.sample(POOL, PAIRS);
    var deck = [];
    picked.forEach(function (emoji) {
      deck.push(emoji, emoji);
    });
    return K.shuffle(deck);
  }

  function onCardClick(card) {
    if (state.lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;

    card.classList.add('flipped');
    card.setAttribute('aria-pressed', 'true');
    K.tone('flip');

    if (!state.first) {
      state.first = card;
      return;
    }

    state.moves++;
    var first = state.first;
    state.first = null;

    if (first.dataset.emoji === card.dataset.emoji) {
      first.classList.add('matched');
      card.classList.add('matched');
      state.matched++;
      updateStatus();
      K.tone('success');
      els.feedback.textContent = '找到一对啦！';
      els.feedback.classList.remove('is-hint');
      if (state.matched === PAIRS) {
        state.lock = true;
        state.timer = window.setTimeout(finish, 650);
      }
    } else {
      state.lock = true;
      K.tone('soft');
      els.feedback.textContent = '不一样哦，记住它们的位置，再试一试。';
      els.feedback.classList.add('is-hint');
      state.timer = window.setTimeout(function () {
        first.classList.remove('flipped');
        card.classList.remove('flipped');
        first.setAttribute('aria-pressed', 'false');
        card.setAttribute('aria-pressed', 'false');
        state.lock = false;
      }, 950);
    }
  }

  function finish() {
    var stars = state.moves <= 6 ? 3 : (state.moves <= 9 ? 2 : 1);
    K.showWin({
      title: stars === 3 ? '记忆小达人！' : '完成啦，真棒！',
      desc: '你用了 ' + state.moves + ' 次配对，找到了全部 ' + PAIRS + ' 对好朋友！',
      stars: stars,
      onAgain: startGame
    });
  }

  function startGame() {
    if (state.timer) window.clearTimeout(state.timer);
    state.first = null;
    state.lock = false;
    state.moves = 0;
    state.matched = 0;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    updateStatus();

    els.grid.innerHTML = '';
    var deck = buildCards();
    deck.forEach(function (emoji, i) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'mem-card';
      card.dataset.emoji = emoji;
      card.setAttribute('aria-label', '卡片 ' + (i + 1) + '，未翻开');
      card.setAttribute('aria-pressed', 'false');
      card.innerHTML =
        '<div class="mem-inner">' +
          '<div class="mem-face mem-front" aria-hidden="true">?</div>' +
          '<div class="mem-face mem-back" aria-hidden="true">' + emoji + '</div>' +
        '</div>';
      card.addEventListener('click', function () { onCardClick(card); });
      els.grid.appendChild(card);
    });

    K.speak(INSTRUCTION);
  }

  K.bindSpeak($('#btnSpeak'), INSTRUCTION);
  startGame();
})();
