/* 形状小屋（3–5 岁）
 * 目标：不受颜色影响辨认基本形状，建立形状名称与图形的联系。
 */
(function () {
  'use strict';

  var K = window.KidsGame;
  var $ = K.$;

  var SHAPES = [
    { id: 'circle', name: '圆形', hint: '圆圆的，没有角，边是弯弯的' },
    { id: 'square', name: '正方形', hint: '四条边一样长，有四个角' },
    { id: 'triangle', name: '三角形', hint: '有三条边、三个角' },
    { id: 'rectangle', name: '长方形', hint: '长长的，有四个角' },
    { id: 'star', name: '星形', hint: '有五个尖尖的角' },
    { id: 'heart', name: '心形', hint: '上面圆圆的，下面尖尖的' }
  ];
  var COLORS = ['#FF6B5E', '#FFB703', '#2A9D8F', '#3A86FF', '#7C6CF2', '#E86A92'];

  var BODIES = {
    circle: '<circle cx="50" cy="50" r="42"/>',
    square: '<rect x="12" y="12" width="76" height="76" rx="7"/>',
    triangle: '<path d="M50 8 L92 88 L8 88 Z"/>',
    rectangle: '<rect x="5" y="26" width="90" height="48" rx="7"/>',
    star: '<path d="M50 5 L61.8 38.2 L97 38.2 L68.6 59.8 L79.4 93 L50 72.2 L20.6 93 L31.4 59.8 L3 38.2 L38.2 38.2 Z"/>',
    heart: '<path d="M50 88 C20 64 8 44 16 28 C24 12 44 14 50 30 C56 14 76 12 84 28 C92 44 80 64 50 88 Z"/>'
  };

  function shapeMarkup(id, color) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="' + color +
      '" stroke="rgba(43,45,66,.16)" stroke-width="2" stroke-linejoin="round">' +
      BODIES[id] + '</g></svg>';
  }

  var els = {
    prompt: $('#prompt'),
    targetSvg: $('#targetSvg'),
    shapeName: $('#shapeName'),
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
    if (!round) return '';
    return '找一找，哪个是' + round.target.name + '？和它一样的形状。';
  }

  function buildRounds() {
    return K.shuffle(SHAPES).map(function (target) {
      var others = SHAPES.filter(function (s) { return s.id !== target.id; });
      var distractors = K.sample(others, 2);
      var optionShapes = K.shuffle([target].concat(distractors));
      var colors = K.shuffle(COLORS);
      var modelColor = colors[0];
      var optionColors = K.shuffle(COLORS);
      return {
        target: target,
        modelColor: modelColor,
        options: optionShapes.map(function (shape, i) {
          return { shape: shape, color: optionColors[i % optionColors.length] };
        })
      };
    });
  }

  function showRound() {
    var round = state.rounds[state.index];
    state.locked = false;
    state.roundMistake = false;
    els.feedback.textContent = '';
    els.feedback.classList.remove('is-hint');
    els.prompt.textContent = '找一找，哪个和它一样？';
    els.roundLabel.textContent = '第 ' + (state.index + 1) + ' 关 / 共 ' + state.rounds.length + ' 关';
    K.renderDots(els.dots, state.rounds.length, state.index);
    els.targetSvg.innerHTML = shapeMarkup(round.target.id, round.modelColor);
    els.shapeName.textContent = round.target.name;

    els.options.innerHTML = '';
    round.options.forEach(function (opt, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.innerHTML = shapeMarkup(opt.shape.id, opt.color);
      btn.setAttribute('aria-label', '形状选项 ' + (i + 1));
      btn.addEventListener('click', function () { checkAnswer(btn, opt.shape); });
      els.options.appendChild(btn);
    });

    K.speak('找一找，哪个是' + round.target.name + '？');
  }

  function checkAnswer(btn, shape) {
    if (state.locked) return;
    var round = state.rounds[state.index];
    if (shape.id === round.target.id) {
      state.locked = true;
      btn.classList.add('correct');
      if (!state.roundMistake) state.firstTry++;
      K.tone('success');
      els.feedback.textContent = '答对啦！这是' + shape.name + '。';
      els.feedback.classList.remove('is-hint');
      K.speak('答对啦，这是' + shape.name);
      state.timer = window.setTimeout(nextRound, 1100);
    } else {
      state.roundMistake = true;
      btn.classList.add('wrong');
      btn.disabled = true;
      K.tone('soft');
      els.feedback.textContent = '再看看，' + round.target.name + round.target.hint + '。';
      els.feedback.classList.add('is-hint');
      K.speak('再看看，' + round.target.name + round.target.hint);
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
      title: stars === 3 ? '形状小专家！' : '完成啦，真棒！',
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
