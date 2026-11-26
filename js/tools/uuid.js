/* Генераторная — UUID */

(function () {
  'use strict';

  function uuidv4() {
    if (window.crypto && window.crypto.getRandomValues) {
      var bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;

      var hex = [];
      for (var i = 0; i < 16; i++) {
        hex.push((bytes[i] + 0x100).toString(16).slice(1));
      }
      var s = hex.join('');
      return s.slice(0, 8) + '-' + s.slice(8, 12) + '-' + s.slice(12, 16) + '-' +
        s.slice(16, 20) + '-' + s.slice(20);
    }

    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = G.randInt(0, 15);
      var v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  G.register({
    id: 'uuid',
    name: 'UUID',
    icon: '🆔',
    tag: 'Разработка',
    desc: 'Уникальные идентификаторы v4 — для баз данных, тестовых данных и API.',
    render: function (root) {
      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="uuid-count">Сколько штук</label>' +
                '<output class="field-value" id="uuid-count-out" for="uuid-count">3</output>' +
              '</div>' +
              '<input type="range" id="uuid-count" min="1" max="20" value="3">' +
            '</div>' +
            '<div class="checks" style="margin-bottom:20px">' +
              '<label class="check"><input type="checkbox" id="uuid-dashes" checked><span>С дефисами</span></label>' +
              '<label class="check"><input type="checkbox" id="uuid-upper"><span>Заглавные</span></label>' +
            '</div>' +
            '<button class="btn btn-primary" type="button" id="uuid-go">Сгенерировать</button>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<div class="pick-list" id="uuid-out"><span class="history-empty">Нажми «Сгенерировать»</span></div>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="uuid-copy">Скопировать все</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('uuid');

      var countEl = root.querySelector('#uuid-count');
      var countOut = root.querySelector('#uuid-count-out');
      var dashEl = root.querySelector('#uuid-dashes');
      var upperEl = root.querySelector('#uuid-upper');
      var out = root.querySelector('#uuid-out');
      var last = [];

      countEl.addEventListener('input', function () {
        countOut.textContent = countEl.value;
      });

      function generate() {
        var count = parseInt(countEl.value, 10);
        var list = [];

        for (var i = 0; i < count; i++) {
          var value = uuidv4();
          if (!dashEl.checked) value = value.replace(/-/g, '');
          if (upperEl.checked) value = value.toUpperCase();
          list.push(value);
        }

        last = list;
        out.innerHTML = list.map(function (value) {
          return '<div class="pick-item">' +
            '<span class="mono" style="word-break:break-all">' + value + '</span>' +
          '</div>';
        }).join('');

        G.pushHistory('uuid', list[0] + (list.length > 1 ? ' (+' + (list.length - 1) + ')' : ''));
      }

      root.querySelector('#uuid-go').addEventListener('click', generate);
      root.querySelector('#uuid-copy').addEventListener('click', function () {
        if (!last.length) {
          G.toast('Сначала сгенерируй UUID');
          return;
        }
        G.copy(last.join('\n'));
      });
      [dashEl, upperEl].forEach(function (el) {
        el.addEventListener('change', generate);
      });

      generate();
      G.paintHistory('uuid');
    }
  });
})();
