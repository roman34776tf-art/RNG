/* ==========================================================================
   Генераторная — роутер и главная страница
   ========================================================================== */

(function () {
  'use strict';

  var app = document.getElementById('app');
  var themeBtn = document.getElementById('theme-toggle');
  var toolCountEl = document.getElementById('tool-count');

  if (toolCountEl) toolCountEl.textContent = G.tools.length;

  /* ------------------------------- тема ---------------------------------- */

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function paintTheme() {
    var theme = currentTheme();
    if (!themeBtn) return;
    themeBtn.textContent = theme === 'light' ? '☾' : '☀';
    themeBtn.setAttribute('aria-label', theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему');
    themeBtn.title = themeBtn.getAttribute('aria-label');

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f5ef' : '#0b0d10');
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      G.store.set('gen-theme', next);
      paintTheme();
    });
  }

  paintTheme();

  /* ----------------------------- главная --------------------------------- */

  function cardHTML(tool) {
    var search = (tool.name + ' ' + tool.desc + ' ' + tool.tag).toLowerCase();
    return '' +
      '<a class="card" href="#/' + tool.id + '" data-search="' + G.esc(search) + '">' +
        '<div class="card-top">' +
          '<span class="card-icon" aria-hidden="true">' + tool.icon + '</span>' +
          '<span class="card-tag">' + G.esc(tool.tag) + '</span>' +
        '</div>' +
        '<div>' +
          '<p class="card-title">' + G.esc(tool.name) + '</p>' +
          '<p class="card-desc">' + G.esc(tool.desc) + '</p>' +
        '</div>' +
        '<span class="card-arrow">Открыть <span aria-hidden="true">→</span></span>' +
      '</a>';
  }

  function renderHome() {
    document.title = 'Генераторная — рандомайзеры и генераторы';

    var lucky = G.tools.length ? G.pick(G.tools).id : '';

    app.innerHTML = '' +
      '<section class="hero">' +
        '<p class="hero-eyebrow">' + G.tools.length + ' генераторов · без регистрации · без интернета</p>' +
        '<h1>Случайность<br><em>на любой случай</em></h1>' +
        '<p class="hero-sub">Пароли, кости, выбор из списка, команды и палитры. ' +
          'Всё считается прямо в браузере: ни один запрос не уходит на сервер.</p>' +
        '<div class="hero-actions">' +
          '<a class="btn btn-primary" href="#/' + lucky + '">Мне повезёт</a>' +
          '<a class="btn btn-ghost" href="#grid">Все инструменты</a>' +
        '</div>' +
      '</section>' +

      '<div class="search-wrap">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
          '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>' +
        '</svg>' +
        '<input class="search" id="search" type="search" placeholder="Поиск: пароль, кости, команды…" ' +
          'aria-label="Поиск инструмента" autocomplete="off">' +
      '</div>' +

      '<div class="grid" id="grid">' + G.tools.map(cardHTML).join('') + '</div>';

    var search = app.querySelector('#search');
    var grid = app.querySelector('#grid');

    search.addEventListener('input', function () {
      var query = search.value.trim().toLowerCase();
      var visible = 0;
      var cards = grid.querySelectorAll('.card');

      for (var i = 0; i < cards.length; i++) {
        var match = !query || cards[i].getAttribute('data-search').indexOf(query) !== -1;
        cards[i].style.display = match ? '' : 'none';
        if (match) visible++;
      }

      var empty = grid.querySelector('.empty');
      if (!visible) {
        if (!empty) {
          empty = document.createElement('p');
          empty.className = 'empty';
          empty.textContent = 'Ничего не нашлось. Попробуй другое слово.';
          grid.appendChild(empty);
        }
      } else if (empty) {
        empty.remove();
      }
    });

    if (location.hash === '#grid') {
      var gridEl = document.getElementById('grid');
      if (gridEl) gridEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  /* --------------------------- страница инструмента ---------------------- */

  function renderTool(tool) {
    document.title = tool.name + ' — Генераторная';

    app.innerHTML = '' +
      '<nav class="crumbs" aria-label="Хлебные крошки">' +
        '<a href="#/">Все генераторы</a>' +
        '<span aria-hidden="true">/</span>' +
        '<span>' + G.esc(tool.name) + '</span>' +
      '</nav>' +
      '<header class="tool-head">' +
        '<span class="tool-icon" aria-hidden="true">' + tool.icon + '</span>' +
        '<div>' +
          '<h1>' + G.esc(tool.name) + '</h1>' +
          '<p>' + G.esc(tool.desc) + '</p>' +
        '</div>' +
      '</header>' +
      '<div id="tool-body"></div>';

    tool.render(app.querySelector('#tool-body'));
  }

  function renderNotFound(hash) {
    document.title = 'Страница не найдена — Генераторная';
    app.innerHTML = '' +
      '<section class="hero">' +
        '<p class="hero-eyebrow">404</p>' +
        '<h1>Такого генератора<br><em>пока нет</em></h1>' +
        '<p class="hero-sub">Страница «' + G.esc(hash) + '» не найдена. Возможно, ссылка устарела.</p>' +
        '<div class="hero-actions"><a class="btn btn-primary" href="#/">На главную</a></div>' +
      '</section>';
  }

  /* ------------------------------ роутер --------------------------------- */

  function route() {
    var hash = location.hash.replace(/^#\/?/, '');
    if (hash === 'grid') hash = '';

    var tool = hash ? G.get(hash) : null;

    if (!hash) renderHome();
    else if (tool) renderTool(tool);
    else renderNotFound(hash);

    var navHome = document.querySelector('[data-nav="home"]');
    if (navHome) {
      if (!hash) navHome.setAttribute('aria-current', 'page');
      else navHome.removeAttribute('aria-current');
    }

    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);
  route();

  /* --------------------------- мелкие удобства --------------------------- */

  document.addEventListener('keydown', function (event) {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    var tag = (event.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    var search = document.getElementById('search');
    if (search) {
      event.preventDefault();
      search.focus();
    }
  });
})();
