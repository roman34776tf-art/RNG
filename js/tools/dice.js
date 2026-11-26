/* Генераторная — Кости */

(function () {
  'use strict';

  var DICE = [4, 6, 8, 10, 12, 20, 100];

  G.register({
    id: 'dice',
    name: 'Кости',
    icon: '🎲',
    tag: 'Настолки',
    desc: 'Бросок d4–d20: несколько кубиков сразу, сумма и история бросков.',
    render: function (root) {
      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<label for="dice-type">Тип кубика</label>' +
              '<select class="select" id="dice-type">' +
                DICE.map(function (d) {
                  return '<option value="' + d + '"' + (d === 6 ? ' selected' : '') + '>d' + d + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="dice-count">Сколько кубиков</label>' +
                '<output class="field-value" id="dice-count-out" for="dice-count">2</output>' +
              '</div>' +
              '<input type="range" id="dice-count" min="1" max="12" value="2">' +
            '</div>' +
            '<button class="btn btn-primary" type="button" id="dice-go">Бросить</button>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<div class="dice-row" id="dice-out"><span class="history-empty">Кубики ждут броска</span></div>' +
              '<p class="dice-total" id="dice-total"></p>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="dice-copy">Скопировать результат</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('dice');

      var typeEl = root.querySelector('#dice-type');
      var countEl = root.querySelector('#dice-count');
      var countOut = root.querySelector('#dice-count-out');
      var out = root.querySelector('#dice-out');
      var totalEl = root.querySelector('#dice-total');
      var last = { values: [], sides: 6 };

      countEl.addEventListener('input', function () {
        countOut.textContent = countEl.value;
      });

      function faces(values, rolling) {
        return values.map(function (v) {
          return '<span class="die' + (rolling ? ' rolling' : '') + '">' + v + '</span>';
        }).join('');
      }

      function roll() {
        var sides = parseInt(typeEl.value, 10);
        var count = parseInt(countEl.value, 10);
        var final = [];
        for (var i = 0; i < count; i++) final.push(G.randInt(1, sides));

        var frames = 0;
        var timer = setInterval(function () {
          frames++;
          var preview = [];
          for (var i = 0; i < count; i++) preview.push(G.randInt(1, sides));
          out.innerHTML = faces(preview, true);
          totalEl.textContent = '';
          if (frames >= 6) {
            clearInterval(timer);
            out.innerHTML = faces(final, false);
            var sum = final.reduce(function (a, b) { return a + b; }, 0);
            totalEl.innerHTML = 'Сумма: <b>' + sum + '</b>' +
              (count > 1 ? ' · среднее: <b>' + (sum / count).toFixed(1) + '</b>' : '');
            last = { values: final, sides: sides };
            G.pushHistory('dice', 'd' + sides + ': ' + final.join(' + ') + ' = ' + sum);
          }
        }, 55);
      }

      root.querySelector('#dice-go').addEventListener('click', roll);
      root.querySelector('#dice-copy').addEventListener('click', function () {
        if (!last.values.length) {
          G.toast('Сначала брось кубики');
          return;
        }
        G.copy('d' + last.sides + ': ' + last.values.join(', '));
      });

      roll();
      G.paintHistory('dice');
    }
  });
})();
