/* Генераторная — Парольная фраза */

(function () {
  'use strict';

  var WORDS = (
    'amber anchor apple arrow atlas autumn badge baker bamboo basket beacon ' +
    'berry bishop blanket border bottle breeze bridge bronze bucket button ' +
    'cabin cable cactus camera candle canyon carbon carpet castle cedar cello ' +
    'chalk cherry cipher circus clay clever cliff clock cloud cobalt comet ' +
    'compass copper coral cotton crayon cricket crystal cypress daisy dawn delta ' +
    'denim desert diamond dolphin donkey dragon drift drum dune eagle ' +
    'echo ember emerald engine falcon feather fern field finch flame flint ' +
    'forest fossil fountain fox frost galaxy garden garlic gecko ginger glacier ' +
    'glass globe granite grape gravel green guitar gypsum harbor hazel heron ' +
    'hollow honey horizon island ivory jade jasmine jigsaw jungle juniper kettle ' +
    'kiwi ladder lagoon lantern lemon lilac linen lizard lotus lunar magnet ' +
    'mango maple marble meadow melon meteor mint mirror monsoon moss mountain ' +
    'nectar nickel night noble north nutmeg oasis ocean olive onyx opal orbit ' +
    'orchid otter owl oyster paddle paper parrot pebble pepper pigeon pine ' +
    'planet pocket pollen poplar poppy prairie prism pumpkin quartz quill rabbit ' +
    'radar raven reef ribbon river robin rocket rose rubber ruby saffron sail ' +
    'salmon sand sapphire satellite scarlet shadow shell silver skate sky slate ' +
    'smoke snow solar spark sparrow spice spring spruce star steel stone storm ' +
    'summit sun sunflower swamp swift syrup table talon tea teak thistle thunder ' +
    'tiger timber topaz torch trail tulip tundra turtle umber valley vanilla velvet ' +
    'violet walnut wave whale wheat willow wind winter wolf yarrow zebra zephyr zinc'
  ).split(/\s+/);

  G.register({
    id: 'phrase',
    name: 'Парольная фраза',
    icon: '🔤',
    tag: 'Безопасность',
    desc: 'Запоминающийся пароль из случайных слов: длиннее обычного, но его легко продиктовать.',
    render: function (root) {
      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="ph-count">Слов в фразе</label>' +
                '<output class="field-value" id="ph-count-out" for="ph-count">4</output>' +
              '</div>' +
              '<input type="range" id="ph-count" min="2" max="8" value="4">' +
            '</div>' +
            '<div class="field">' +
              '<label for="ph-sep">Разделитель</label>' +
              '<select class="select" id="ph-sep">' +
                '<option value="-">дефис (черепаха-лампа)</option>' +
                '<option value=" ">пробел</option>' +
                '<option value=".">точка</option>' +
                '<option value="_">подчёркивание</option>' +
                '<option value="+">плюс</option>' +
              '</select>' +
            '</div>' +
            '<label class="check check-wide"><input type="checkbox" id="ph-cap" checked><span>С заглавной буквы</span></label>' +
            '<label class="check check-wide"><input type="checkbox" id="ph-num"><span>Добавить число</span></label>' +
            '<button class="btn btn-primary" type="button" id="ph-go">Сгенерировать</button>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<p class="result-big mono is-empty" id="ph-out">—</p>' +
              '<div class="result-meta">' +
                '<span id="ph-entropy">—</span>' +
                '<span id="ph-words"></span>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="ph-copy">Скопировать</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('phrase');

      var countEl = root.querySelector('#ph-count');
      var countOut = root.querySelector('#ph-count-out');
      var sepEl = root.querySelector('#ph-sep');
      var capEl = root.querySelector('#ph-cap');
      var numEl = root.querySelector('#ph-num');
      var out = root.querySelector('#ph-out');
      var entropyEl = root.querySelector('#ph-entropy');
      var wordsEl = root.querySelector('#ph-words');

      countEl.addEventListener('input', function () {
        countOut.textContent = countEl.value;
      });

      function generate() {
        var count = parseInt(countEl.value, 10);
        var sep = sepEl.value;
        var words = [];

        for (var i = 0; i < count; i++) {
          var word = G.pick(WORDS);
          if (capEl.checked) word = word.charAt(0).toUpperCase() + word.slice(1);
          words.push(word);
        }

        if (numEl.checked) {
          var tail = String(G.randInt(10, 9999));
          var index = G.randInt(0, words.length);
          words.splice(index, 0, tail);
        }

        var phrase = words.join(sep);
        var bits = G.entropy(count, WORDS.length) + (numEl.checked ? Math.log(9990) / Math.LN2 : 0);

        out.textContent = phrase;
        out.classList.remove('is-empty');
        out.classList.remove('pop');
        void out.offsetWidth;
        out.classList.add('pop');

        entropyEl.textContent = '≈ ' + Math.round(bits) + ' бит';
        wordsEl.textContent = count + ' слов из ' + WORDS.length;
        G.pushHistory('phrase', phrase);
      }

      root.querySelector('#ph-go').addEventListener('click', generate);
      root.querySelector('#ph-copy').addEventListener('click', function () {
        if (out.classList.contains('is-empty')) {
          G.toast('Сначала сгенерируй фразу');
          return;
        }
        G.copy(out.textContent);
      });
      [countEl, sepEl, capEl, numEl].forEach(function (el) {
        el.addEventListener('change', generate);
      });

      generate();
      G.paintHistory('phrase');
    }
  });
})();
