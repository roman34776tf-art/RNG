/* Генераторная — Выбор из списка */

(function () {
  'use strict';

  var STORE_KEY = 'gen-picker-list';
  var DEFAULT_LIST = 'Пицца\nСуши\nБургеры\nПаста\nСалат';

  G.register({
    id: 'picker',
    name: 'Выбор из списка',
    icon: '🎯',
    tag: 'Решения',
    desc: 'Вставь варианты построчно — генератор выберет один или несколько. Список сохраняется.',
    render: function (root) {
      var saved = G.store.get(STORE_KEY, DEFAULT_LIST);
      if (typeof saved !== 'string' || !saved.trim()) saved = DEFAULT_LIST;

      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="pick-list">Варианты — по одному в строке</label>' +
                '<output class="field-value" id="pick-total">0</output>' +
              '</div>' +
              '<textarea class="textarea" id="pick-list" spellcheck="false">' + G.esc(saved) + '</textarea>' +
            '</div>' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="pick-count">Сколько выбрать</label>' +
                '<output class="field-value" id="pick-count-out" for="pick-count">1</output>' +
              '</div>' +
              '<input type="range" id="pick-count" min="1" max="10" value="1">' +
            '</div>' +
            '<label class="check check-wide"><input type="checkbox" id="pick-unique" checked><span>Без повторов</span></label>' +
            '<div class="err" id="pick-err"></div>' +
            '<div class="btn-row">' +
              '<button class="btn btn-primary" type="button" id="pick-go">Выбрать</button>' +
              '<button class="btn btn-ghost" type="button" id="pick-shuffle">Перемешать</button>' +
            '</div>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<div class="pick-list" id="pick-out"><span class="history-empty">Вариантов пока нет</span></div>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="pick-copy">Скопировать</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('picker');

      var listEl = root.querySelector('#pick-list');
      var totalEl = root.querySelector('#pick-total');
      var countEl = root.querySelector('#pick-count');
      var countOut = root.querySelector('#pick-count-out');
      var uniqueEl = root.querySelector('#pick-unique');
      var out = root.querySelector('#pick-out');
      var err = root.querySelector('#pick-err');
      var last = [];

      function parse() {
        return listEl.value
          .split(/\r?\n/)
          .map(function (line) { return line.trim(); })
          .filter(function (line) { return line.length > 0; });
      }

      function refreshTotal() {
        var items = parse();
        totalEl.textContent = items.length + ' шт.';
        G.store.set(STORE_KEY, listEl.value);
        return items;
      }

      function render(items) {
        out.innerHTML = items.map(function (item, i) {
          return '<div class="pick-item" style="animation-delay:' + (i * 45) + 'ms">' +
            '<span class="num">' + (i + 1) + '</span>' +
            '<span>' + G.esc(item) + '</span>' +
          '</div>';
        }).join('');
      }

      function choose() {
        err.textContent = '';
        var items = refreshTotal();
        if (!items.length) {
          err.textContent = 'Добавь хотя бы один вариант.';
          return;
        }

        var count = G.clamp(parseInt(countEl.value, 10) || 1, 1, 10);
        var unique = uniqueEl.checked;

        if (unique && count > items.length) {
          err.textContent = 'Без повторов можно выбрать не больше ' + items.length + '.';
          return;
        }

        var result;
        if (unique) {
          result = G.sample(items, count);
        } else {
          result = [];
          for (var i = 0; i < count; i++) result.push(G.pick(items));
        }

        last = result;
        render(result);
        G.pushHistory('picker', result.join(', '));
      }

      function shuffleList() {
        err.textContent = '';
        var items = refreshTotal();
        if (!items.length) {
          err.textContent = 'Добавь хотя бы один вариант.';
          return;
        }
        var shuffled = G.shuffle(items);
        last = shuffled;
        render(shuffled);
        G.pushHistory('picker', shuffled.join(', '));
      }

      listEl.addEventListener('input', refreshTotal);
      countEl.addEventListener('input', function () {
        countOut.textContent = countEl.value;
      });

      root.querySelector('#pick-go').addEventListener('click', choose);
      root.querySelector('#pick-shuffle').addEventListener('click', shuffleList);
      root.querySelector('#pick-copy').addEventListener('click', function () {
        if (!last.length) {
          G.toast('Сначала выбери варианты');
          return;
        }
        G.copy(last.join(', '));
      });

      refreshTotal();
      G.paintHistory('picker');
    }
  });
})();
