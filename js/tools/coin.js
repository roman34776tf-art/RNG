/* Генераторная — Монетка */

(function () {
  'use strict';

  G.register({
    id: 'coin',
    name: 'Монетка',
    icon: '🪙',
    tag: 'Решение',
    desc: 'Орёл или решка — один бросок или серия, со статистикой по всей серии.',
    render: function (root) {
      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="coin-count">Бросков за раз</label>' +
                '<output class="field-value" id="coin-count-out" for="coin-count">1</output>' +
              '</div>' +
              '<input type="range" id="coin-count" min="1" max="20" value="1">' +
            '</div>' +
            '<button class="btn btn-primary" type="button" id="coin-go">Подбросить</button>' +
            '<p class="hint">Честная монета: 50/50, без «предчувствия» серий.</p>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<div class="coin" id="coin-face">?</div>' +
              '<div class="chips" id="coin-out"><span class="history-empty">Монетка ещё в воздухе</span></div>' +
              '<div class="stats" id="coin-stats"></div>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="coin-copy">Скопировать серию</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('coin');

      var countEl = root.querySelector('#coin-count');
      var countOut = root.querySelector('#coin-count-out');
      var face = root.querySelector('#coin-face');
      var out = root.querySelector('#coin-out');
      var stats = root.querySelector('#coin-stats');
      var lastSeq = [];

      countEl.addEventListener('input', function () {
        countOut.textContent = countEl.value;
      });

      function flip() {
        var count = parseInt(countEl.value, 10);
        var seq = [];
        for (var i = 0; i < count; i++) seq.push(G.randInt(0, 1) ? 'О' : 'Р');

        lastSeq = seq;
        out.innerHTML = seq.map(function (s) {
          return '<span class="chip">' + s + '</span>';
        }).join('');

        var heads = seq.filter(function (s) { return s === 'О'; }).length;
        stats.innerHTML =
          'Орёл: <b>' + heads + '</b> · Решка: <b>' + (seq.length - heads) + '</b>';

        face.classList.remove('flip');
        void face.offsetWidth;
        face.classList.add('flip');
        face.textContent = '?';

        setTimeout(function () {
          face.textContent = seq[seq.length - 1];
        }, 430);

        G.pushHistory('coin', seq.join(' '));
      }

      root.querySelector('#coin-go').addEventListener('click', flip);
      root.querySelector('#coin-copy').addEventListener('click', function () {
        if (!lastSeq.length) {
          G.toast('Сначала подбрось монетку');
          return;
        }
        G.copy(lastSeq.join(' '));
      });

      G.paintHistory('coin');
    }
  });
})();
