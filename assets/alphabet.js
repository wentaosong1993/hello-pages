/* A–Z 字母与示例单词（供字母类游戏共用）
 * 单词均为 3–6 岁儿童熟悉的生活词汇，图案使用系统 Emoji。
 */
(function () {
  'use strict';

  var LIST = [
    { u: 'A', l: 'a', word: 'apple', zh: '苹果', emoji: '🍎' },
    { u: 'B', l: 'b', word: 'ball', zh: '球', emoji: '⚽' },
    { u: 'C', l: 'c', word: 'cat', zh: '小猫', emoji: '🐱' },
    { u: 'D', l: 'd', word: 'dog', zh: '小狗', emoji: '🐶' },
    { u: 'E', l: 'e', word: 'egg', zh: '鸡蛋', emoji: '🥚' },
    { u: 'F', l: 'f', word: 'fish', zh: '小鱼', emoji: '🐟' },
    { u: 'G', l: 'g', word: 'grape', zh: '葡萄', emoji: '🍇' },
    { u: 'H', l: 'h', word: 'hat', zh: '帽子', emoji: '👒' },
    { u: 'I', l: 'i', word: 'ice cream', zh: '冰淇淋', emoji: '🍦' },
    { u: 'J', l: 'j', word: 'juice', zh: '果汁', emoji: '🧃' },
    { u: 'K', l: 'k', word: 'kite', zh: '风筝', emoji: '🪁' },
    { u: 'L', l: 'l', word: 'lion', zh: '狮子', emoji: '🦁' },
    { u: 'M', l: 'm', word: 'moon', zh: '月亮', emoji: '🌙' },
    { u: 'N', l: 'n', word: 'nose', zh: '鼻子', emoji: '👃' },
    { u: 'O', l: 'o', word: 'orange', zh: '橘子', emoji: '🍊' },
    { u: 'P', l: 'p', word: 'panda', zh: '熊猫', emoji: '🐼' },
    { u: 'Q', l: 'q', word: 'queen', zh: '王后', emoji: '👑' },
    { u: 'R', l: 'r', word: 'rabbit', zh: '兔子', emoji: '🐰' },
    { u: 'S', l: 's', word: 'sun', zh: '太阳', emoji: '☀️' },
    { u: 'T', l: 't', word: 'tiger', zh: '老虎', emoji: '🐯' },
    { u: 'U', l: 'u', word: 'umbrella', zh: '雨伞', emoji: '☂️' },
    { u: 'V', l: 'v', word: 'van', zh: '小货车', emoji: '🚐' },
    { u: 'W', l: 'w', word: 'watermelon', zh: '西瓜', emoji: '🍉' },
    { u: 'X', l: 'x', word: 'xylophone', zh: '木琴', emoji: '🎶' },
    { u: 'Y', l: 'y', word: 'yo-yo', zh: '溜溜球', emoji: '🪀' },
    { u: 'Z', l: 'z', word: 'zebra', zh: '斑马', emoji: '🦓' }
  ];

  var BY_UPPER = {};
  var BY_LOWER = {};
  LIST.forEach(function (item) {
    BY_UPPER[item.u] = item;
    BY_LOWER[item.l] = item;
  });

  window.KidsAlphabet = {
    LIST: LIST,
    byUpper: BY_UPPER,
    byLower: BY_LOWER,
    upper: LIST.map(function (i) { return i.u; }),
    lower: LIST.map(function (i) { return i.l; })
  };
})();
