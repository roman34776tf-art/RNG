/* Генераторная — Палитра */

(function () {
  'use strict';

  var SIZE = 5;

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.min(100, Math.max(0, s)) / 100;
    l = Math.min(100, Math.max(0, l)) / 100;

    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var r = 0;
    var g = 0;
    var b = 0;

    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }

    function part(v) {
      var n = Math.round((v + m) * 255);
      var hex = n.toString(16).toUpperCase();
      return hex.length === 1 ? '0' + hex : hex;
    }

    return '#' + part(r) + part(g) + part(b);
  }

  function jitter(range) {
    return G.randInt(-range, range);
  }

  G.register({
    id: 'palette',
    name: 'Палитра',
    icon: '🎨',
    tag: 'Дизайн',
    desc: 'Пять сочетающихся цветов: случайно, градиентом или контрастом. Понравившийся цвет можно закрепить.',
    render: function (root) {
      root.innerHTML =
        '<div class="tool-grid">' +
          '<div class="panel">' +
            '<div class="field">' +
              '<label for="pal-mode">Схема</label>' +
              '<select class="select" id="pal-mode">' +
                '<option value="random">Случайные цвета</option>' +
                '<option value="gradient" selected>Градиент по кругу</option>' +
                '<option value="contrast">Контраст (через 180°)</option>' +
              '</select>' +
            '</div>' +
            '<p class="hint">Клик по цвету — скопировать HEX. Замок сохраняет цвет при следующей генерации.</p>' +
            '<button class="btn btn-primary" type="button" id="pal-go">Новая палитра</button>' +
          '</div>' +
          '<div class="panel panel-result">' +
            '<div class="swatches" id="pal-out"></div>' +
            '<button class="btn btn-ghost" type="button" id="pal-css">Скопировать CSS-переменные</button>' +
          '</div>' +
        '</div>' +
        G.historyHTML('palette');

      var modeEl = root.querySelector('#pal-mode');
      var out = root.querySelector('#pal-out');
      var locks = [false, false, false, false, false];
      var colors = ['#C9F24D', '#6EE7FF', '#FF8A6B', '#B48CFF', '#FFD166'];

      function makeColor(i, base) {
        var mode = modeEl.value;
        var h;
        var s;
        var l;

        if (mode === 'gradient') {
          h = base + i * 72 + jitter(10);
          s = 68 + jitter(12);
          l = 50 + i * 3 + jitter(6);
        } else if (mode === 'contrast') {
          h = base + (i % 2 ? 180 : 0) + jitter(12);
          s = 62 + jitter(18);
          l = 48 + jitter(14);
        } else {
          h = G.randInt(0, 359);
          s = 58 + jitter(22);
          l = 44 + jitter(16);
        }

        colors[i] = hslToHex(h, s, l);
      }

      function paint() {
        out.innerHTML = colors.map(function (hex, i) {
          return '<div class="swatch' + (locks[i] ? ' locked' : '') + '">' +
            '<div class="swatch-color" data-copy="' + encodeURIComponent(hex) + '" ' +
              'role="button" tabindex="0" style="background:' + hex + '" ' +
              'aria-label="Скопировать цвет ' + hex + '"></div>' +
            '<div class="swatch-foot">' +
              '<span>' + hex + '</span>' +
              '<button class="swatch-lock" type="button" data-lock="' + i + '" ' +
                'aria-label="' + (locks[i] ? 'Открепить' : 'Закрепить') + '">' +
                (locks[i] ? '🔒' : '🔓') +
              '</button>' +
            '</div>' +
          '</div>';
        }).join('');
      }

      function generate() {
        var base = G.randInt(0, 359);
        for (var i = 0; i < SIZE; i++) {
          if (!locks[i]) makeColor(i, base);
        }
        paint();
        G.pushHistory('palette', colors.join(' '));
      }

      out.addEventListener('click', function (event) {
        var lockBtn = event.target.closest('[data-lock]');
        if (!lockBtn) return;
        var index = parseInt(lockBtn.getAttribute('data-lock'), 10);
        locks[index] = !locks[index];
        paint();
      });

      root.querySelector('#pal-go').addEventListener('click', generate);
      root.querySelector('#pal-css').addEventListener('click', function () {
        var css = ':root {\n' + colors.map(function (hex, i) {
          return '  --palette-' + (i + 1) + ': ' + hex + ';';
        }).join('\n') + '\n}';
        G.copy(css);
      });

      paint();
      G.paintHistory('palette');
    }
  });
})();
