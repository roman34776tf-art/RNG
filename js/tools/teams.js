/* Генераторная — Команды */

(function () {
  'use strict';

  var STORE_KEY = 'gen-teams-list';
  var DEFAULT_LIST = 'Аня\nБоря\nВера\nГоша\nДаша\nЕгор';

  G.register({
    id: 'teams',
    name: 'Команды',
    icon: '👥',
    tag: 'Игры',
    desc: 'Разбивает список участников на равные команды — для настолок, игр и жеребьёвки.',
    render: function (root) {
      var saved = G.store.get(STORE_KEY, DEFAULT_LIST);
      if (typeof saved !== 'string' || !saved.trim()) saved = DEFAULT_LIST;

      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="teams-list">Участники — по одному в строке</label>' +
                '<output class="field-value" id="teams-total">0</output>' +
              '</div>' +
              '<textarea class="textarea" id="teams-list" spellcheck="false">' + G.esc(saved) + '</textarea>' +
            '</div>' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="teams-count">Сколько команд</label>' +
                '<output class="field-value" id="teams-count-out" for="teams-count">2</output>' +
              '</div>' +
              '<input type="range" id="teams-count" min="2" max="8" value="2">' +
            '</div>' +
            '<div class="err" id="teams-err"></div>' +
            '<button class="btn btn-primary" type="button" id="teams-go">Разбить на команды</button>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<div class="teams" id="teams-out"><span class="history-empty">Команды появятся здесь</span></div>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="teams-copy">Скопировать</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('teams');

      var listEl = root.querySelector('#teams-list');
      var totalEl = root.querySelector('#teams-total');
      var countEl = root.querySelector('#teams-count');
      var countOut = root.querySelector('#teams-count-out');
      var out = root.querySelector('#teams-out');
      var err = root.querySelector('#teams-err');
      var last = null;

      function parse() {
        return listEl.value
          .split(/\r?\n/)
          .map(function (line) { return line.trim(); })
          .filter(function (line) { return line.length > 0; });
      }

      function refresh() {
        var items = parse();
        totalEl.textContent = items.length + ' чел.';
        G.store.set(STORE_KEY, listEl.value);
        return items;
      }

      function split() {
        err.textContent = '';
        var items = refresh();
        var teams = G.clamp(parseInt(countEl.value, 10) || 2, 2, 8);

        if (items.length < teams) {
          err.textContent = 'Участников меньше, чем команд (' + items.length + ' < ' + teams + ').';
          return;
        }

        var shuffled = G.shuffle(items);
        var groups = [];
        for (var i = 0; i < teams; i++) groups.push([]);
        for (var j = 0; j < shuffled.length; j++) groups[j % teams].push(shuffled[j]);

        last = groups;
        out.innerHTML = groups.map(function (group, index) {
          return '<div class="team" style="animation-delay:' + (index * 60) + 'ms">' +
            '<p class="team-name">Команда ' + (index + 1) + '</p>' +
            '<ul>' + group.map(function (name) {
              return '<li>' + G.esc(name) + '</li>';
            }).join('') + '</ul>' +
          '</div>';
        }).join('');

        G.pushHistory('teams', groups.map(function (g, i) {
          return 'Команда ' + (i + 1) + ': ' + g.join(', ');
        }).join(' | '));
      }

      listEl.addEventListener('input', refresh);
      countEl.addEventListener('input', function () {
        countOut.textContent = countEl.value;
      });
      root.querySelector('#teams-go').addEventListener('click', split);
      root.querySelector('#teams-copy').addEventListener('click', function () {
        if (!last) {
          G.toast('Сначала разбей на команды');
          return;
        }
        G.copy(last.map(function (g, i) {
          return 'Команда ' + (i + 1) + ': ' + g.join(', ');
        }).join('\n'));
      });

      refresh();
      G.paintHistory('teams');
    }
  });
})();
