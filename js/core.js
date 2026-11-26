/* ==========================================================================
   Генераторная — ядро
   Реестр инструментов, криптостойкая случайность, буфер обмена, история.
   Подключается первым, до инструментов.
   ========================================================================== */

(function () {
  'use strict';

  var G = (window.G = { tools: [] });

  /* ----------------------------- реестр --------------------------------- */

  G.register = function (tool) {
    if (!tool || !tool.id) throw new Error('У инструмента должен быть id');
    if (G.get(tool.id)) throw new Error('Дубликат id: ' + tool.id);
    G.tools.push(tool);
  };

  G.get = function (id) {
    for (var i = 0; i < G.tools.length; i++) {
      if (G.tools[i].id === id) return G.tools[i];
    }
    return null;
  };

  /* --------------------------- случайность ------------------------------- */

  var CRYPTO = window.crypto || null;
  var u32 = new Uint32Array(1);
  var TWO32 = 4294967296;

  function randomUint32() {
    if (CRYPTO && CRYPTO.getRandomValues) {
      CRYPTO.getRandomValues(u32);
      return u32[0];
    }
    return Math.floor(Math.random() * TWO32);
  }

  /* Целое в [min, max] без смещения (rejection sampling). */
  function randInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    if (max < min) { var t = min; min = max; max = t; }
    var range = max - min + 1;
    if (range >= TWO32) return Math.floor(randomUint32() / TWO32 * range) + min;
    var limit = Math.floor(TWO32 / range) * range;
    var x;
    do { x = randomUint32(); } while (x >= limit);
    return min + (x % range);
  }

  function randomFloat() {
    return randomUint32() / TWO32;
  }

  function pick(arr) {
    return arr[randInt(0, arr.length - 1)];
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = randInt(0, i);
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function sample(arr, n) {
    return shuffle(arr).slice(0, Math.max(0, Math.min(n, arr.length)));
  }

  var ID_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  function uid(len, alphabet) {
    len = len || 12;
    var abc = alphabet || ID_ALPHABET;
    var out = '';
    for (var i = 0; i < len; i++) out += abc.charAt(randInt(0, abc.length - 1));
    return out;
  }

  function entropy(len, pool) {
    if (!pool || pool < 2) return 0;
    return len * (Math.log(pool) / Math.LN2);
  }

  G.randInt = randInt;
  G.randomFloat = randomFloat;
  G.pick = pick;
  G.shuffle = shuffle;
  G.sample = sample;
  G.uid = uid;
  G.entropy = entropy;

  /* ----------------------------- утилиты --------------------------------- */

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  G.esc = esc;
  G.clamp = clamp;

  /* --------------------------- localStorage ------------------------------ */

  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        return JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        /* приватный режим — просто игнорируем */
      }
    }
  };

  G.store = store;

  /* ------------------------------ тост ----------------------------------- */

  var toastEl = null;
  var toastTimer = null;

  G.toast = function (message) {
    if (!toastEl) toastEl = document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 1900);
  };

  /* -------------------------- буфер обмена ------------------------------- */

  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  G.copy = function (text) {
    var done = function () { G.toast('Скопировано'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () {
        if (legacyCopy(text)) done();
        else G.toast('Не удалось скопировать');
      });
    } else if (legacyCopy(text)) {
      done();
    } else {
      G.toast('Не удалось скопировать');
    }
  };

  /* ---------------------------- история ---------------------------------- */

  var HIST_KEY = 'gen-history';
  var HIST_LIMIT = 12;

  function histAll(toolId) {
    var all = store.get(HIST_KEY, {});
    return Array.isArray(all[toolId]) ? all[toolId] : [];
  }

  G.historyHTML = function (toolId) {
    return (
      '<section class="history-wrap">' +
        '<h2 class="history-title">История</h2>' +
        '<div class="history" data-history="' + esc(toolId) + '"></div>' +
      '</section>'
    );
  };

  G.paintHistory = function (toolId) {
    var boxes = document.querySelectorAll('[data-history="' + toolId + '"]');
    var list = histAll(toolId);
    for (var i = 0; i < boxes.length; i++) {
      if (!list.length) {
        boxes[i].innerHTML = '<p class="history-empty">Пока пусто — сгенерируй что-нибудь.</p>';
        continue;
      }
      var html = '';
      for (var j = 0; j < list.length; j++) {
        html +=
          '<button type="button" class="history-item" data-copy="' +
          encodeURIComponent(list[j]) +
          '" title="Скопировать">' + esc(list[j]) + '</button>';
      }
      boxes[i].innerHTML = html;
    }
  };

  G.pushHistory = function (toolId, text) {
    var all = store.get(HIST_KEY, {});
    var list = Array.isArray(all[toolId]) ? all[toolId] : [];
    list = [text].concat(list.filter(function (t) { return t !== text; })).slice(0, HIST_LIMIT);
    all[toolId] = list;
    store.set(HIST_KEY, all);
    G.paintHistory(toolId);
  };

  document.addEventListener('click', function (event) {
    var target = event.target.closest('[data-copy]');
    if (!target) return;
    G.copy(decodeURIComponent(target.getAttribute('data-copy')));
  });
})();
