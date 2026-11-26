/* Генераторная — Пароли */

(function () {
  'use strict';

  var SETS = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.?/~'
  };

  var AMBIGUOUS = '0O1lI|';

  function stripChars(str, chars) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      if (chars.indexOf(str.charAt(i)) === -1) out += str.charAt(i);
    }
    return out;
  }

  function strengthOf(bits) {
    if (bits < 40) return { label: 'Слабый', color: 'var(--danger)' };
    if (bits < 65) return { label: 'Средний', color: '#e8b64c' };
    if (bits < 95) return { label: 'Хороший', color: 'var(--accent)' };
    return { label: 'Очень надёжный', color: 'var(--ok)' };
  }

  G.register({
    id: 'password',
    name: 'Пароли',
    icon: '🔑',
    tag: 'Безопасность',
    desc: 'Случайный пароль нужной длины: буквы, цифры, символы и оценка стойкости в битах.',
    render: function (root) {
      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<div class="field-head">' +
                '<label for="pw-len">Длина</label>' +
                '<output class="field-value" id="pw-len-out" for="pw-len">16</output>' +
              '</div>' +
              '<input type="range" id="pw-len" min="6" max="64" step="1" value="16">' +
            '</div>' +
            '<div class="field">' +
              '<span class="field-label">Набор символов</span>' +
              '<div class="checks">' +
                '<label class="check"><input type="checkbox" id="pw-lower" checked><span>a–z</span></label>' +
                '<label class="check"><input type="checkbox" id="pw-upper" checked><span>A–Z</span></label>' +
                '<label class="check"><input type="checkbox" id="pw-digits" checked><span>0–9</span></label>' +
                '<label class="check"><input type="checkbox" id="pw-symbols" checked><span>!@#$</span></label>' +
              '</div>' +
            '</div>' +
            '<label class="check check-wide"><input type="checkbox" id="pw-ambig"><span>Убрать похожие символы (0, O, 1, l, I)</span></label>' +
            '<div class="err" id="pw-err"></div>' +
            '<button class="btn btn-primary" type="button" id="pw-go">Сгенерировать</button>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="result-box">' +
              '<p class="result-big mono is-empty" id="pw-out">—</p>' +
              '<div class="result-meta">' +
                '<span id="pw-strength">—</span>' +
                '<span id="pw-entropy"></span>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn-ghost" type="button" id="pw-copy">Скопировать</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('password');

      var len = root.querySelector('#pw-len');
      var lenOut = root.querySelector('#pw-len-out');
      var out = root.querySelector('#pw-out');
      var err = root.querySelector('#pw-err');
      var strengthEl = root.querySelector('#pw-strength');
      var entropyEl = root.querySelector('#pw-entropy');

      len.addEventListener('input', function () {
        lenOut.textContent = len.value;
      });

      function build() {
        var options = {};
        var enabled = ['lower', 'upper', 'digits', 'symbols'].filter(function (key) {
          options[key] = root.querySelector('#pw-' + key).checked;
          return options[key];
        });

        if (!enabled.length) {
          err.textContent = 'Выбери хотя бы один набор символов.';
          return null;
        }

        var dropAmbiguous = root.querySelector('#pw-ambig').checked;
        var groups = [];
        for (var i = 0; i < enabled.length; i++) {
          var chars = SETS[enabled[i]];
          if (dropAmbiguous) chars = stripChars(chars, AMBIGUOUS);
          if (chars.length) groups.push(chars);
        }

        if (!groups.length) {
          err.textContent = 'После удаления похожих символов ничего не осталось.';
          return null;
        }

        var pool = groups.join('');
        var size = Math.max(parseInt(len.value, 10) || 16, groups.length);
        var charsOut = [];

        for (var g = 0; g < groups.length; g++) {
          charsOut.push(G.pick(groups[g].split('')));
        }
        while (charsOut.length < size) {
          charsOut.push(G.pick(pool.split('')));
        }

        return {
          value: G.shuffle(charsOut).join(''),
          pool: pool.length
        };
      }

      function generate() {
        err.textContent = '';
        var result = build();
        if (!result) {
          out.textContent = '—';
          out.classList.add('is-empty');
          strengthEl.textContent = '—';
          strengthEl.style.color = '';
          entropyEl.textContent = '';
          return;
        }

        out.textContent = result.value;
        out.classList.remove('is-empty');
        out.classList.remove('pop');
        void out.offsetWidth;
        out.classList.add('pop');

        var bits = G.entropy(result.value.length, result.pool);
        var grade = strengthOf(bits);
        strengthEl.textContent = grade.label;
        strengthEl.style.color = grade.color;
        entropyEl.textContent = '≈ ' + Math.round(bits) + ' бит энтропии';

        G.pushHistory('password', result.value);
      }

      root.querySelector('#pw-go').addEventListener('click', generate);
      root.querySelector('#pw-copy').addEventListener('click', function () {
        if (out.classList.contains('is-empty')) {
          G.toast('Сначала сгенерируй пароль');
          return;
        }
        G.copy(out.textContent);
      });
      root.querySelectorAll('input[type="checkbox"]').forEach(function (box) {
        box.addEventListener('change', generate);
      });
      len.addEventListener('change', generate);

      generate();
      G.paintHistory('password');
    }
  });
})();
