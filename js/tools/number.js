/* Генераторная — Числа и лотерея */

(function () {
  'use strict';

  G.register({
    id: 'number',
    name: 'Числа',
    icon: '🔢',
    tag: 'Лотерея',
    desc: 'Случайные числа в диапазоне: с повторами или без, по возрастанию — как в лотерее.',
    render: function (root) {
      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<span class="field-label">Диапазон</span>' +
              '<div class="row">' +
                '<input class="input" type="number" id="num-min" value="1" min="-999999" max="999999" aria-label="Минимум">' +
                '<input class="input" type="number" id="num-max" value="100" min="-999999" max="999999" aria-label="Максимум">' +
              '</div>' +
            '</div>' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="num-count">Сколько чисел</label>' +
                '<output class="field-value" id="num-count-out" for="num-count">5</output>' +
              '</div>' +
              '<input type="range" id="num-count" min="1" max="30" value="5">' +
            '</div>' +
            '<div class="checks" style="margin-bottom:18px">' +
              '<label class="check"><input type="checkbox" id="num-unique" checked><span>Без повторов</span></label>' +
              '<label class="check"><input type="checkbox" id="num-sort"><span>По возрастанию</span></label>' +
            '</div>' +
            '<div class="field">' +
              '<span class="field-label">Быстрые наборы</span>' +
              '<div class="btn-row">' +
                '<button class="btn btn-ghost" type="button" data-preset="6,1,45">6 из 45</button>' +
                '<button class="btn btn-ghost" type="button" data-preset="5,1,36">5 из 36</button>' +
                '<button class="btn btn-ghost" type="button" data-preset="1,1,6">Кубик</button>' +
                '<button class="btn btn-ghost" type="button" data-preset="1,1,100">1–100</button>' +
              '</div>' +
            '</div>' +
            '<div class="err" id="num-err"></div>' +
            '<button class="btn btn-primary" type="button" id="num-go">Сгенерировать</button>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<div class="chips" id="num-out"><span class="history-empty">Нажми «Сгенерировать»</span></div>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="num-copy">Скопировать</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('number');

      var minEl = root.querySelector('#num-min');
      var maxEl = root.querySelector('#num-max');
      var countEl = root.querySelector('#num-count');
      var countOut = root.querySelector('#num-count-out');
      var uniqueEl = root.querySelector('#num-unique');
      var sortEl = root.querySelector('#num-sort');
      var out = root.querySelector('#num-out');
      var err = root.querySelector('#num-err');
      var last = [];

      countEl.addEventListener('input', function () {
        countOut.textContent = countEl.value;
      });

      root.querySelectorAll('[data-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = btn.getAttribute('data-preset').split(',');
          var count = parseInt(parts[0], 10);
          minEl.value = parts[1];
          maxEl.value = parts[2];
          countEl.value = Math.min(30, count);
          countOut.textContent = countEl.value;
          uniqueEl.checked = count > 1;
          sortEl.checked = count > 1;
          generate();
        });
      });

      function generate() {
        err.textContent = '';
        var min = Math.ceil(Number(minEl.value));
        var max = Math.floor(Number(maxEl.value));
        var count = parseInt(countEl.value, 10);

        if (!isFinite(min) || !isFinite(max)) {
          err.textContent = 'Введи числа в оба поля.';
          return;
        }
        if (min > max) {
          err.textContent = 'Минимум не может быть больше максимума.';
          return;
        }
        if (max - min > 100000000) {
          err.textContent = 'Слишком широкий диапазон — до 100 млн.';
          return;
        }

        var unique = uniqueEl.checked;
        var range = max - min + 1;

        if (unique && count > range) {
          err.textContent = 'Без повторов можно взять не больше ' + range + ' чисел.';
          return;
        }

        var numbers = [];
        if (unique) {
          var pool = [];
          for (var v = min; v <= max; v++) pool.push(v);
          numbers = G.sample(pool, count);
        } else {
          for (var i = 0; i < count; i++) numbers.push(G.randInt(min, max));
        }

        if (sortEl.checked) numbers.sort(function (a, b) { return a - b; });

        last = numbers;
        out.innerHTML = numbers.map(function (n) {
          return '<span class="chip">' + n + '</span>';
        }).join('');

        G.pushHistory('number', numbers.join(', '));
      }

      root.querySelector('#num-go').addEventListener('click', generate);
      root.querySelector('#num-copy').addEventListener('click', function () {
        if (!last.length) {
          G.toast('Сначала сгенерируй числа');
          return;
        }
        G.copy(last.join(', '));
      });

      generate();
      G.paintHistory('number');
    }
  });
})();
