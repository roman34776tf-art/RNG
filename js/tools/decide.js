/* Генераторная — Да или нет */

(function () {
  'use strict';

  var STORE_KEY = 'gen-decide-options';
  var DEFAULT_OPTIONS = 'Да\nНет\nМожет быть';

  G.register({
    id: 'decide',
    name: 'Да или нет',
    icon: '🤔',
    tag: 'Решения',
    desc: 'Быстрый ответ на вопрос. Можно оставить «Да/Нет», а можно вписать свои варианты.',
    render: function (root) {
      var saved = G.store.get(STORE_KEY, DEFAULT_OPTIONS);
      if (typeof saved !== 'string' || !saved.trim()) saved = DEFAULT_OPTIONS;

      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<label for="dec-list">Варианты ответа</label>' +
              '<textarea class="textarea" id="dec-list" spellcheck="false" style="min-height:110px">' +
                G.esc(saved) +
              '</textarea>' +
            '</div>' +
            '<div class="err" id="dec-err"></div>' +
            '<button class="btn btn-primary" type="button" id="dec-go">Решить за меня</button>' +
            '<p class="hint">Генератор не думает — он честно бросает жребий.</p>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<p class="result-big is-empty" id="dec-out" style="text-align:center">?</p>' +
              '<div class="result-meta" style="justify-content:center">' +
                '<span id="dec-meta">Сформулируй вопрос и нажми кнопку</span>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="dec-copy">Скопировать ответ</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('decide');

      var listEl = root.querySelector('#dec-list');
      var out = root.querySelector('#dec-out');
      var meta = root.querySelector('#dec-meta');
      var err = root.querySelector('#dec-err');
      var lastAnswer = '';

      function options() {
        return listEl.value
          .split(/\r?\n/)
          .map(function (line) { return line.trim(); })
          .filter(function (line) { return line.length > 0; });
      }

      listEl.addEventListener('input', function () {
        G.store.set(STORE_KEY, listEl.value);
      });

      function decide() {
        err.textContent = '';
        var list = options();

        if (!list.length) {
          err.textContent = 'Добавь хотя бы один вариант.';
          return;
        }

        var finalAnswer = G.pick(list);
        var ticks = 0;

        out.classList.remove('pop');
        out.classList.remove('is-empty');
        meta.textContent = 'Барабан крутится…';

        var timer = setInterval(function () {
          ticks++;
          out.textContent = G.pick(list);

          if (ticks >= 11) {
            clearInterval(timer);
            out.textContent = finalAnswer;
            out.classList.add('pop');
            lastAnswer = finalAnswer;
            meta.textContent = 'Вариантов было: ' + list.length;
            G.pushHistory('decide', finalAnswer);
          }
        }, 65);
      }

      root.querySelector('#dec-go').addEventListener('click', decide);
      root.querySelector('#dec-copy').addEventListener('click', function () {
        if (!lastAnswer) {
          G.toast('Сначала прими решение');
          return;
        }
        G.copy(lastAnswer);
      });

      G.paintHistory('decide');
    }
  });
})();
