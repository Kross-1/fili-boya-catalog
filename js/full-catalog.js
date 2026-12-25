/* ==========================================================================
   Filli Boya Wood Coatings — полный каталог (79 товаров, отвердители, разбавители)
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.FULL_CATALOG;
  if (!DATA || !Array.isArray(DATA.products)) return;

  const PRODUCTS = DATA.products;
  const HARDENERS = DATA.hardeners || [];
  const THINNERS = DATA.thinners || [];
  const CATEGORIES = DATA.categories || [];
  const MISSING = 'нет данных в каталоге';
  const STORAGE_KEY = 'fili-full-catalog-excluded-v1';

  const PRODUCT_CATS = ['primers', 'sealers', 'varnishes', 'paints'];
  const PRODUCT_CAT_SET = new Set(PRODUCT_CATS);
  const PRODUCT_SERIES = ['ULTRA', 'SUPER', 'FINE'];
  const COMPONENT_SERIES = ['ULTRA', 'SUPER', 'SUPER / FINE', 'FINE'];

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ESC_MAP[ch]; });
  }
  function norm(value) {
    return String(value == null ? '' : value).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  }
  function compact(value) {
    return norm(value).replace(/[\s.,·/\\–—\-«»"'()]+/g, '');
  }
  function plural(n, forms) {
    const list = Array.isArray(forms) ? forms : [forms];
    const n10 = Math.abs(n) % 10;
    const n100 = Math.abs(n) % 100;
    if (n10 === 1 && n100 !== 11) return list[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return list[1] || list[0];
    return list[2] || list[1] || list[0];
  }
  function icon(name, cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }
  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function isMissing(value) {
    return !value || value === MISSING;
  }
  function capFirst(value) {
    const s = String(value == null ? '' : value);
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }
  function isVisible(el) {
    return !!(el && el.getClientRects && el.getClientRects().length);
  }
  function isTypingTarget(target) {
    if (!target || !target.closest) return false;
    return !!target.closest('input, textarea, select, [contenteditable="true"]');
  }

  const FORMS = {
    product: ['товар', 'товара', 'товаров'],
    hardener: ['отвердитель', 'отвердителя', 'отвердителей'],
    thinner: ['разбавитель', 'разбавителя', 'разбавителей'],
    series: ['серия', 'серии', 'серий']
  };
  const EXCLUDED_FORMS = ['исключённый товар', 'исключённых товара', 'исключённых товаров'];
  function countLabel(n, type) {
    return n + ' ' + plural(n, FORMS[type] || FORMS.product);
  }

  const CAT_SHORT = {
    primers: 'Грунты',
    sealers: 'Порозаполнители',
    varnishes: 'Лаки',
    paints: 'Краски и эмали',
    hardeners: 'Отвердители',
    thinners: 'Разбавители'
  };

  const CATEGORY_BY_ID = new Map();
  CATEGORIES.forEach(function (c) { CATEGORY_BY_ID.set(c.id, c); });
  const PRODUCT_BY_ID = new Map();
  PRODUCTS.forEach(function (p) { PRODUCT_BY_ID.set(p.id, p); });
  const HARDENER_BY_ID = new Map();
  HARDENERS.forEach(function (h) { HARDENER_BY_ID.set(h.id, h); });
  const THINNER_BY_ID = new Map();
  THINNERS.forEach(function (t) { THINNER_BY_ID.set(t.id, t); });

  /* ------------------------------------------------------------------------
     DOM
     ------------------------------------------------------------------------ */

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  const page = $('#page');
  const toolbar = $('#toolbar');
  const searchWrap = $('#searchWrap');
  const searchInput = $('#searchInput');
  const searchClear = $('#searchClear');
  const categoryChips = $('#categoryChips');
  const seriesChips = $('#seriesChips');
  const chemChips = $('#chemChips');
  const catalogCount = $('#catalogCount');
  const resetBtn = $('#resetFilters');
  const returnAllBtn = $('#returnAllBtn');
  const returnAllLabel = $('#returnAllLabel');
  const excludedToggle = $('#excludedToggle');
  const excludedCount = $('#excludedCount');
  const secnav = $('#secnav');
  const catalogSections = $('#catalogSections');
  const emptyState = $('#emptyState');
  const emptyTitle = $('#emptyTitle');
  const emptyText = $('#emptyText');
  const emptyResetFilters = $('#emptyResetFilters');
  const emptyReturnAll = $('#emptyReturnAll');

  const excludedDrawer = $('#excludedDrawer');
  const excludedPanel = $('#excludedPanel');
  const drawerClose = $('#drawerClose');
  const drawerLead = $('#drawerLead');
  const excludedList = $('#excludedList');
  const drawerReturnAll = $('#drawerReturnAll');
  const drawerResetAll = $('#drawerResetAll');

  const modal = $('#productModal');
  const modalDialog = $('#modalDialog');
  const modalScroll = $('#modalScroll');
  const modalContent = $('#modalContent');
  const modalEyebrow = $('#modalEyebrow');
  const modalClose = $('#modalClose');
  const modalExclude = $('#modalExclude');

  const toast = $('#toast');
  const toastText = $('#toastText');
  const toastAction = $('#toastAction');
  const toastClose = $('#toastClose');

  const baseTitle = document.title;

  /* ------------------------------------------------------------------------
     Состояние, исключения, поисковый индекс
     ------------------------------------------------------------------------ */

  const state = {
    query: '',
    category: 'all',
    series: 'all',
    chem: 'all'
  };

  let excluded = loadExcluded();

  function loadExcluded() {
    const valid = new Set();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return valid;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach(function (id) {
          if (typeof id === 'string' && PRODUCT_BY_ID.has(id)) valid.add(id);
        });
      }
    } catch (err) { /* localStorage может быть недоступен */ }
    return valid;
  }

  function persistExcluded() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(excluded)));
    } catch (err) { /* игнорируем — исключения продолжат работать в памяти */ }
  }

  function makeHaystack(text) {
    const raw = String(text == null ? '' : text);
    return { text: norm(raw), compact: compact(raw) };
  }

  const ITEMS = [];
  PRODUCTS.forEach(function (p) {
    ITEMS.push({ type: 'product', id: p.id, cat: p.category, series: p.series, chem: p.chemistry, hay: makeHaystack(p.searchText) });
  });
  HARDENERS.forEach(function (h) {
    ITEMS.push({ type: 'hardener', id: h.id, cat: 'hardeners', series: h.series, chem: null, hay: makeHaystack(h.searchText) });
  });
  THINNERS.forEach(function (t) {
    ITEMS.push({ type: 'thinner', id: t.id, cat: 'thinners', series: t.series, chem: null, hay: makeHaystack(t.searchText) });
  });

  const CATEGORY_CHIPS = [{ id: 'all', label: 'Все', dot: '' }].concat(CATEGORIES.map(function (c) {
    return { id: c.id, label: CAT_SHORT[c.id] || c.title, dot: c.color };
  }));
  const SERIES_CHIPS = [
    { id: 'all', label: 'Все серии', dot: '' },
    { id: 'ULTRA', label: 'ULTRA', dot: '#b9790e' },
    { id: 'SUPER', label: 'SUPER', dot: '#2b7465' },
    { id: 'FINE', label: 'FINE', dot: '#1d5d8f' }
  ];
  const CHEM_CHIPS = [
    { id: 'all', label: 'Любая', dot: '' },
    { id: 'Полиуретановый', label: 'Полиуретановый', dot: '#5a4a8a' },
    { id: 'Акриловый', label: 'Акриловый', dot: '#b9790e' },
    { id: 'Целлюлозный', label: 'Целлюлозный', dot: '#7b6a52' },
    { id: 'Полиэфирный', label: 'Полиэфирный', dot: '#b05428' },
    { id: 'Водный', label: 'Водный', dot: '#2b7a9b' }
  ];

  function searchTokens(query) {
    return norm(query).split(' ').filter(Boolean);
  }
  function currentTokens() {
    return searchTokens(state.query);
  }
  function searchMatches(item, tokens) {
    if (!tokens.length) return true;
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      const ct = compact(t);
      if (item.hay.text.indexOf(t) !== -1) continue;
      if (ct && item.hay.compact.indexOf(ct) !== -1) continue;
      return false;
    }
    return true;
  }
  function seriesMatches(itemSeries, filter) {
    if (!filter || filter === 'all') return true;
    return String(itemSeries == null ? '' : itemSeries).split('/').map(function (s) { return s.trim(); }).indexOf(filter) !== -1;
  }

  function matchesItem(item, tokens, overrides) {
    const o = overrides || {};
    const cat = o.category !== undefined ? o.category : state.category;
    const series = o.series !== undefined ? o.series : state.series;
    const chem = o.chem !== undefined ? o.chem : state.chem;

    if (item.type === 'product' && excluded.has(item.id)) return false;
    if (cat !== 'all' && item.cat !== cat) return false;
    if (series !== 'all' && !seriesMatches(item.series, series)) return false;
    if (chem !== 'all' && (item.type !== 'product' || item.chem !== chem)) return false;
    return searchMatches(item, tokens);
  }
  function countItems(tokens, overrides) {
    let n = 0;
    ITEMS.forEach(function (item) { if (matchesItem(item, tokens, overrides)) n++; });
    return n;
  }
  function isFiltering() {
    return !!(state.query.trim() || state.category !== 'all' || state.series !== 'all' || state.chem !== 'all');
  }

  /* ------------------------------------------------------------------------
     Общие фрагменты разметки
     ------------------------------------------------------------------------ */

  function seriesBadges(series) {
    return String(series == null ? '' : series).split('/').map(function (part) {
      return part.trim();
    }).filter(Boolean).map(function (part) {
      return '<span class="fc-series fc-series--' + esc(part.toLowerCase()) + '">' + esc(part) + '</span>';
    }).join('');
  }

  function pkgBadgeHtml(label, extraClass) {
    if (!label) return '';
    let mod = 'fc-pkg--missing';
    if (label === 'по заявке') mod = 'fc-pkg--claim';
    else if (label === 'из карточки') mod = 'fc-pkg--card';
    else if (label === 'из каталога' || label === 'каталог') mod = 'fc-pkg--catalog';
    return '<span class="fc-pkg ' + mod + (extraClass ? ' ' + extraClass : '') + '">' + esc(label) + '</span>';
  }

  function cardsPackBadge(label) {
    return label ? pkgBadgeHtml(label) : pkgBadgeHtml('из каталога');
  }

  const ROLE_LEGEND = {
    base: 'основа',
    accelerator: 'ускоритель',
    hardener: 'отвердитель',
    thinner: 'разбавитель'
  };

  function ratioLegend(p) {
    if (p.basis === 'water') return '1K · разбавляется водой';
    const names = [];
    (p.components || []).forEach(function (c) {
      const name = ROLE_LEGEND[c.role];
      if (name && names.indexOf(name) === -1) names.push(name);
    });
    const basis = p.basisLabel || '';
    return (basis + (names.length ? ' · ' + names.join(' : ') : '')).trim();
  }

  function hardenerDisplay(p) {
    const hs = (p.components || []).filter(function (c) {
      return c.role === 'hardener' || c.role === 'accelerator';
    }).sort(function (a, b) {
      const rank = function (c) { return c.role === 'hardener' ? 0 : 1; };
      return rank(a) - rank(b);
    });
    if (!hs.length) return { main: 'Не требуется', sub: '1K · без отвердителя' };
    if (hs.length === 1) {
      return { main: hs[0].code, sub: hs[0].parts + ' ч. на 100 ч. основы' };
    }
    return {
      main: hs.map(function (c) { return c.code + ' ' + c.parts; }).join(' + '),
      sub: 'частей на 100 ч. основы'
    };
  }

  function characteristicsDisplay(p) {
    const s = p.specs || {};
    const noSolid = isMissing(s.solid);
    const noDensity = isMissing(s.density);
    if (noSolid && noDensity) return { main: '—', sub: 'нет данных в каталоге' };
    if (noSolid) return { main: s.density, sub: 'плотность · сухой остаток: ' + MISSING };
    if (noDensity) return { main: s.solid, sub: 'сухой остаток · плотность: ' + MISSING };
    return { main: s.solid, sub: 'сухой остаток · плотность ' + s.density };
  }

  function usedInHtml(list) {
    const items = list || [];
    if (!items.length) return '<span class="ccard__used-empty">В карточках 79 товаров не указан</span>';
    return items.map(function (u) {
      const prod = PRODUCT_BY_ID.get(u.id);
      if (!prod) return '';
      const parts = u.parts ? ' · ' + esc(u.parts) + ' ч.' : '';
      return '<button type="button" class="fc-used-link" data-open-product="' + esc(prod.id) + '" title="' + esc(prod.code + ' — ' + prod.nameRu) + '">' +
        esc(prod.code) + parts +
      '</button>';
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Карточки товаров
     ------------------------------------------------------------------------ */

  function productCardHtml(p) {
    const cat = CATEGORY_BY_ID.get(p.category) || { color: '#d7192d', soft: '#fbeaec' };
    const hard = hardenerDisplay(p);
    const chars = characteristicsDisplay(p);
    const pkgValue = p.packaging
      ? '<span class="pcard__value">' + esc(p.packaging) + pkgBadgeHtml(p.packagingBadge) + '</span>'
      : '<span class="pcard__value"><span class="pcard__missing">' + MISSING + '</span></span>';

    const finishTag = p.finish && p.finish !== p.kind ? '<span class="pcard__tag">' + esc(p.finish) + '</span>' : '';
    const tags =
      '<span class="pcard__tag pcard__tag--kind">' + esc(p.kind) + '</span>' +
      (p.chemistry ? '<span class="pcard__tag">' + esc(p.chemistry) + '</span>' : '') +
      finishTag;

    return '<article class="pcard" data-product-card="' + esc(p.id) + '" style="--cat:' + esc(cat.color) + ';--cat-soft:' + esc(cat.soft) + '">' +
      '<div class="pcard__top">' +
        '<div class="pcard__ids">' +
          '<span class="pcard__code">' + esc(p.code) + '</span>' +
          seriesBadges(p.series) +
        '</div>' +
        '<button type="button" class="pcard__exclude" data-exclude="' + esc(p.id) + '" aria-label="Исключить товар ' + esc(p.code) + ' — ' + esc(p.nameRu) + '" title="Исключить товар">' +
          icon('x') +
        '</button>' +
      '</div>' +
      '<button type="button" class="pcard__open" data-open-product="' + esc(p.id) + '" aria-haspopup="dialog">' +
        '<span class="pcard__name">' + esc(p.nameRu) + '</span>' +
        '<span class="pcard__en" lang="en">' + esc(p.nameEn) + '</span>' +
        '<span class="pcard__tags">' + tags + '</span>' +
        '<span class="pcard__facts">' +
          '<span class="pcard__fact">' +
            '<span class="pcard__label">Пропорция</span>' +
            '<span class="pcard__value"><strong>' + esc(p.ratio) + '</strong><small>' + esc(ratioLegend(p)) + '</small></span>' +
          '</span>' +
          '<span class="pcard__fact">' +
            '<span class="pcard__label">Отвердитель</span>' +
            '<span class="pcard__value"><strong>' + esc(hard.main) + '</strong><small>' + esc(hard.sub) + '</small></span>' +
          '</span>' +
          '<span class="pcard__fact">' +
            '<span class="pcard__label">Фасовка</span>' +
            pkgValue +
          '</span>' +
          '<span class="pcard__fact">' +
            '<span class="pcard__label">Характеристики</span>' +
            '<span class="pcard__value"><strong>' + esc(chars.main) + '</strong><small>' + esc(chars.sub) + '</small></span>' +
          '</span>' +
        '</span>' +
        '<span class="pcard__foot">' +
          '<span class="pcard__dry">' + icon('clock') + '<span>Сушка: ' + esc(p.dryingShort || MISSING) + '</span></span>' +
          '<span class="pcard__more">Подробнее ' + icon('arrow-right') + '</span>' +
        '</span>' +
      '</button>' +
    '</article>';
  }

  function hardenerCardHtml(h, sec) {
    const pkg = h.packaging
      ? '<div class="ccard__pack"><span>' + esc(h.packaging) + '</span>' + cardsPackBadge(h.packagingBadge) + '</div>'
      : '<div class="ccard__pack ccard__pack--missing">' + MISSING + '</div>';
    return '<article class="ccard" data-component-card="' + esc(h.id) + '" style="--sec:' + esc(sec.color) + '">' +
      '<div class="ccard__top">' +
        '<span class="ccard__code">' + esc(h.code) + '</span>' +
        seriesBadges(h.series) +
        '<span class="ccard__kind">' + esc(h.kind) + '</span>' +
      '</div>' +
      '<h3 class="ccard__name">' + esc(h.nameRu) + '</h3>' +
      (h.note ? '<p class="ccard__note">' + esc(capFirst(h.note)) + '</p>' : '') +
      '<div class="ccard__facts">' +
        '<div class="ccard__fact">' +
          '<span class="ccard__fact-label">Фасовка</span>' +
          pkg +
        '</div>' +
        '<div class="ccard__fact">' +
          '<span class="ccard__fact-label">Входит в системы (' + (h.usedIn || []).length + ')</span>' +
          '<div class="ccard__used">' + usedInHtml(h.usedIn) + '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function thinnerCardHtml(t, sec) {
    const pkg = t.packaging
      ? '<div class="ccard__pack"><span>' + esc(t.packaging) + '</span>' + cardsPackBadge(t.packagingBadge) + '</div>'
      : '<div class="ccard__pack ccard__pack--missing">' + MISSING + '</div>';
    const page = t.page || {};
    const pageLink = page.pdf
      ? '<a class="fc-page-link" href="catalog/pages/' + esc(page.pdf) + '.jpg" target="_blank" rel="noopener noreferrer">' +
          icon('page') + 'Страница каталога · PDF ' + esc(page.pdf) + ' (печатная ' + esc(page.printed) + ')' +
        '</a>'
      : '';
    return '<article class="ccard" data-component-card="' + esc(t.id) + '" style="--sec:' + esc(sec.color) + '">' +
      '<div class="ccard__top">' +
        '<span class="ccard__code">' + esc(t.code) + '</span>' +
        seriesBadges(t.series) +
        '<span class="ccard__kind">' + esc(t.kind) + '</span>' +
      '</div>' +
      '<h3 class="ccard__name">' + esc(t.nameRu) + '</h3>' +
      (t.nameEn ? '<p class="ccard__en" lang="en">' + esc(t.nameEn) + '</p>' : '') +
      (t.summary ? '<p class="ccard__note">' + esc(t.summary) + '</p>' : '') +
      '<div class="ccard__facts">' +
        '<div class="ccard__fact">' +
          '<span class="ccard__fact-label">Плотность</span>' +
          '<div class="ccard__pack">' + esc(t.density || MISSING) + '</div>' +
        '</div>' +
        '<div class="ccard__fact">' +
          '<span class="ccard__fact-label">Фасовка <span class="ccard__pack-note">' + esc(t.packagingNote || '') + '</span></span>' +
          pkg +
        '</div>' +
        '<div class="ccard__fact">' +
          '<span class="ccard__fact-label">Применяется в (' + (t.usedIn || []).length + ')</span>' +
          '<div class="ccard__used">' + usedInHtml(t.usedIn) + '</div>' +
        '</div>' +
        (pageLink ? '<div class="ccard__fact">' + pageLink + '</div>' : '') +
      '</div>' +
    '</article>';
  }

  /* ------------------------------------------------------------------------
     Разделы и подгруппы
     ------------------------------------------------------------------------ */

  function sectionType(sec) {
    if (PRODUCT_CAT_SET.has(sec.id)) return 'product';
    if (sec.id === 'hardeners') return 'hardener';
    return 'thinner';
  }

  function sectionTotal(sec) {
    if (PRODUCT_CAT_SET.has(sec.id)) return PRODUCTS.filter(function (p) { return p.category === sec.id; }).length;
    if (sec.id === 'hardeners') return HARDENERS.length;
    return THINNERS.length;
  }

  function sectionLead(sec) {
    const base = sec.subtitle || '';
    if (sec.id === 'hardeners') {
      return base + '. В каталоге для них нет полноценных карточек — приведены коды, назначение, пропорции и совпадения с продуктами.';
    }
    if (sec.id === 'thinners') {
      return base + '. Фасовка и плотность — по разделу THINNERS каталога (PDF стр. 100–102).';
    }
    return base + '. Пропорции, отвердители и характеристики — из карточек каталога и сводной таблицы TDT.';
  }

  function seriesHint(series, type) {
    if (type === 'product') {
      const map = { ULTRA: 'PDF стр. 10–23', SUPER: 'PDF стр. 26–64', FINE: 'PDF стр. 68–93' };
      return 'Карточки каталога · ' + (map[series] || '');
    }
    if (type === 'hardener') return 'Коды и назначение — из карточек и таблиц смешения каталога';
    return 'Раздел THINNERS каталога · PDF стр. 100–102';
  }

  function sectionCountText(sec, visibleCount) {
    const type = sectionType(sec);
    const total = sectionTotal(sec);
    if (visibleCount === total) return countLabel(total, type);
    return visibleCount + ' из ' + countLabel(total, type);
  }

  function sectionHtml(sec, visibleInSection, tokens) {
    void tokens;
    const type = sectionType(sec);
    const total = sectionTotal(sec);
    const countText = visibleInSection.length === total
      ? countLabel(total, type)
      : visibleInSection.length + ' из ' + countLabel(total, type);

    const order = type === 'product' ? PRODUCT_SERIES : COMPONENT_SERIES;
    let groups = '';

    order.forEach(function (series) {
      const groupItems = visibleInSection.filter(function (it) { return it.series === series; });
      if (!groupItems.length) return;

      let cards = '';
      let gridClass = 'fc-grid';
      let count = 0;

      if (type === 'product') {
        const prods = groupItems.map(function (it) { return PRODUCT_BY_ID.get(it.id); }).filter(Boolean)
          .sort(function (a, b) { return a.page.pdf - b.page.pdf; });
        count = prods.length;
        cards = prods.map(productCardHtml).join('');
      } else if (type === 'hardener') {
        const hs = groupItems.map(function (it) { return HARDENER_BY_ID.get(it.id); }).filter(Boolean);
        count = hs.length;
        cards = hs.map(function (h) { return hardenerCardHtml(h, sec); }).join('');
      } else {
        const ts = groupItems.map(function (it) { return THINNER_BY_ID.get(it.id); }).filter(Boolean);
        count = ts.length;
        gridClass = 'fc-grid fc-grid--thinners';
        cards = ts.map(function (t) { return thinnerCardHtml(t, sec); }).join('');
      }

      groups += '<div class="fc-subgroup" data-series="' + esc(series) + '">' +
        '<div class="fc-subgroup__head">' +
          '<h3 class="fc-subgroup__title">' + seriesBadges(series) + '<span class="fc-subgroup__name">' + esc(sec.title) + '</span></h3>' +
          '<span class="fc-subgroup__hint">' + esc(seriesHint(series, type)) + '</span>' +
          '<span class="fc-subgroup__count">' + esc(countLabel(count, type)) + '</span>' +
        '</div>' +
        '<div class="' + gridClass + '">' + cards + '</div>' +
      '</div>';
    });

    return '<section class="fc-section" id="sec-' + esc(sec.id) + '" data-section="' + esc(sec.id) + '" style="--sec:' + esc(sec.color) + ';--sec-soft:' + esc(sec.soft) + '" aria-labelledby="sec-title-' + esc(sec.id) + '">' +
      '<header class="fc-section__head">' +
        '<div class="fc-section__num" aria-hidden="true">' + esc(sec.num) + '</div>' +
        '<div class="fc-section__intro">' +
          '<div class="fc-section__kicker">Раздел ' + esc(sec.num) + ' <span>· ' + esc(countText) + '</span></div>' +
          '<h2 class="fc-section__title" id="sec-title-' + esc(sec.id) + '">' + esc(sec.title) + '</h2>' +
          '<p class="fc-section__lead">' + esc(sectionLead(sec)) + '</p>' +
        '</div>' +
      '</header>' +
      '<div class="fc-subgroups">' + groups + '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------------
     Отрисовка каталога, навигации, счётчиков
     ------------------------------------------------------------------------ */

  function buildChipGroup(container, attr, options) {
    container.innerHTML = options.map(function (opt) {
      return '<button type="button" class="chip" data-' + attr + '="' + esc(opt.id) + '" aria-pressed="false">' +
        (opt.dot ? '<span class="chip__dot" style="--dot:' + esc(opt.dot) + '" aria-hidden="true"></span>' : '') +
        esc(opt.label) +
        '<span class="chip__count">0</span>' +
      '</button>';
    }).join('');
  }

  function buildChips() {
    buildChipGroup(categoryChips, 'cat', CATEGORY_CHIPS);
    buildChipGroup(seriesChips, 'series', SERIES_CHIPS);
    buildChipGroup(chemChips, 'chem', CHEM_CHIPS);
  }

  function syncChipGroup(container, attr, activeId, counts) {
    $$('.chip', container).forEach(function (btn) {
      const id = btn.getAttribute('data-' + attr);
      const on = id === activeId;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
      const countEl = $('.chip__count', btn);
      if (countEl) countEl.textContent = String(counts[id] || 0);
    });
  }

  function syncChips(tokens) {
    const catCounts = {};
    CATEGORY_CHIPS.forEach(function (c) {
      catCounts[c.id] = countItems(tokens, { category: c.id });
    });
    const seriesCounts = {};
    SERIES_CHIPS.forEach(function (c) {
      seriesCounts[c.id] = countItems(tokens, { series: c.id });
    });
    const chemCounts = {};
    CHEM_CHIPS.forEach(function (c) {
      chemCounts[c.id] = countItems(tokens, { chem: c.id });
    });
    syncChipGroup(categoryChips, 'cat', state.category, catCounts);
    syncChipGroup(seriesChips, 'series', state.series, seriesCounts);
    syncChipGroup(chemChips, 'chem', state.chem, chemCounts);
  }

  function renderSecnav(visible) {
    const counts = {};
    visible.forEach(function (it) { counts[it.cat] = (counts[it.cat] || 0) + 1; });
    const links = CATEGORIES.filter(function (sec) { return (counts[sec.id] || 0) > 0; }).map(function (sec) {
      return '<a class="secnav__item" href="#sec-' + esc(sec.id) + '" data-scroll-target="sec-' + esc(sec.id) + '" style="--dot:' + esc(sec.color) + '">' +
        '<span class="secnav__dot" aria-hidden="true"></span>' +
        '<span class="secnav__num" aria-hidden="true">' + esc(sec.num) + '</span>' +
        esc(sec.title) +
        '<span class="secnav__count" aria-label="' + esc(countLabel(counts[sec.id], sectionType(sec))) + '">' + counts[sec.id] + '</span>' +
      '</a>';
    }).join('');
    const nav = secnav.closest('.fc-secnav');
    if (nav) nav.hidden = !links;
    secnav.innerHTML = links;
    updateActiveSecnav();
  }

  function renderCatalog(visible) {
    const filtering = isFiltering();
    const hasVisibleProducts = visible.some(function (it) { return it.type === 'product'; });
    const allExcluded = !filtering && PRODUCTS.length > 0 && excluded.size >= PRODUCTS.length;
    if (!visible.length || (allExcluded && !hasVisibleProducts)) {
      catalogSections.innerHTML = '';
      catalogSections.hidden = true;
      emptyState.hidden = false;

      const q = state.query.trim();
      const emptyUse = $('.fc-empty__icon use', emptyState);
      let title = 'Ничего не найдено';
      let text = 'Измените запрос или сбросьте фильтры.';

      if (allExcluded) {
        title = 'Все товары исключены';
        text = 'Вы исключили все ' + PRODUCTS.length + ' ' + plural(PRODUCTS.length, FORMS.product) +
          ' из каталога. Их можно вернуть по одному или все сразу.';
        if (emptyUse) emptyUse.setAttribute('href', '#i-undo');
      } else {
        if (emptyUse) emptyUse.setAttribute('href', '#i-search');
        if (q) {
          text = 'По запросу «' + q + '» ничего не найдено. Измените запрос или сбросьте фильтры.';
        } else if (filtering) {
          text = 'По выбранным фильтрам ничего нет. Измените условия или сбросьте фильтры.';
        } else {
          text = 'По выбранным условиям ничего нет. Сбросьте фильтры или верните исключённые товары.';
        }
        if (excluded.size) {
          text += ' Часть товаров исключена — их можно вернуть.';
        }
      }

      emptyTitle.textContent = title;
      emptyText.textContent = text;
      emptyResetFilters.hidden = !filtering;
      emptyReturnAll.hidden = excluded.size === 0;
      emptyReturnAll.textContent = excluded.size ? 'Вернуть исключённые (' + excluded.size + ')' : 'Вернуть исключённые';
      return;
    }

    emptyState.hidden = true;
    catalogSections.hidden = false;

    let html = '';
    CATEGORIES.forEach(function (sec) {
      const inSec = visible.filter(function (it) { return it.cat === sec.id; });
      if (!inSec.length) return;
      html += sectionHtml(sec, inSec, currentTokens());
    });
    catalogSections.innerHTML = html;
  }

  function updateToolbarMeta(visible) {
    const tokens = currentTokens();
    const vp = visible.filter(function (it) { return it.type === 'product'; }).length;
    const vh = visible.filter(function (it) { return it.type === 'hardener'; }).length;
    const vt = visible.filter(function (it) { return it.type === 'thinner'; }).length;

    let countHtml = 'Показано <strong>' + vp + '</strong> из ' + PRODUCTS.length + ' товаров';
    if (excluded.size) countHtml += ' · исключено: <strong>' + excluded.size + '</strong>';
    countHtml += ' · отвердителей: ' + vh + ' из ' + HARDENERS.length + ' · разбавителей: ' + vt + ' из ' + THINNERS.length;
    catalogCount.innerHTML = countHtml;

    excludedCount.textContent = String(excluded.size);
    excludedToggle.classList.toggle('has-items', excluded.size > 0);
    excludedToggle.setAttribute('aria-label', 'Исключённые товары: ' + excluded.size + '. Открыть список');

    const hasQuery = state.query.length > 0;
    searchWrap.classList.toggle('has-value', hasQuery);
    searchClear.hidden = !hasQuery;

    const filtering = isFiltering();
    resetBtn.hidden = !filtering;
    returnAllBtn.hidden = excluded.size === 0;
    returnAllLabel.textContent = excluded.size ? 'Вернуть исключённые (' + excluded.size + ')' : 'Вернуть исключённые';

    void tokens;
  }

  function refreshCatalog() {
    const tokens = currentTokens();
    syncChips(tokens);
    const visible = ITEMS.filter(function (item) { return matchesItem(item, tokens); });
    renderCatalog(visible);
    renderSecnav(visible);
    updateToolbarMeta(visible);
    updateActiveSecnav();
  }

  /* ------------------------------------------------------------------------
     Активный раздел в быстрых ссылках
     ------------------------------------------------------------------------ */

  function stickyToolbarHeight() {
    if (!toolbar) return 0;
    return window.getComputedStyle(toolbar).position === 'sticky' ? toolbar.offsetHeight : 0;
  }

  function updateActiveSecnav() {
    const links = $$('[data-scroll-target]', secnav);
    if (!links.length) return;
    const offset = stickyToolbarHeight() + 110;
    let activeId = links[0].getAttribute('data-scroll-target');
    const nearBottom = window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4;
    if (nearBottom) {
      activeId = links[links.length - 1].getAttribute('data-scroll-target');
    } else {
      links.forEach(function (link) {
        const el = document.getElementById(link.getAttribute('data-scroll-target'));
        if (el && el.getBoundingClientRect().top <= offset) activeId = el.id;
      });
    }
    links.forEach(function (link) {
      const on = link.getAttribute('data-scroll-target') === activeId;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function scrollToElement(el) {
    if (!el) return;
    const offset = stickyToolbarHeight() + 16;
    const top = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------------
     Исключённые товары и drawer
     ------------------------------------------------------------------------ */

  let drawerOpen = false;
  let drawerReturnFocus = null;

  function drawerItemHtml(p) {
    const cat = CATEGORY_BY_ID.get(p.category) || { color: '#d7192d' };
    return '<div class="fc-excl-item" style="--cat:' + esc(cat.color) + '">' +
      '<div class="fc-excl-item__main">' +
        '<span class="fc-excl-item__code">' + esc(p.code) + '</span>' +
        '<span class="fc-excl-item__name">' + esc(p.nameRu) + '</span>' +
        '<span class="fc-excl-item__meta">' + esc(CAT_SHORT[p.category] || p.categoryLabel) + ' · ' + esc(p.series) + ' · ' + esc(p.kind) + '</span>' +
      '</div>' +
      '<div class="fc-excl-item__actions">' +
        '<button type="button" class="fc-mini-btn fc-mini-btn--primary" data-restore="' + esc(p.id) + '">Вернуть</button>' +
        '<button type="button" class="fc-mini-btn" data-open-product="' + esc(p.id) + '" aria-haspopup="dialog">Открыть</button>' +
      '</div>' +
    '</div>';
  }

  function renderDrawer() {
    const excludedProducts = PRODUCTS.filter(function (p) { return excluded.has(p.id); });
    excludedCount.textContent = String(excluded.size);
    excludedToggle.classList.toggle('has-items', excluded.size > 0);
    excludedToggle.setAttribute('aria-label', 'Исключённые товары: ' + excluded.size + '. Открыть список');

    if (!excludedProducts.length) {
      drawerLead.textContent = 'Товары, которые вы убрали крестиком. Их можно вернуть по одному или все сразу.';
      excludedList.innerHTML = '<div class="fc-drawer-empty">' +
        '<div class="fc-drawer-empty__icon" aria-hidden="true">' + icon('check') + '</div>' +
        '<strong>Пока никого не исключили</strong>' +
        '<p>Нажмите «✕» на карточке товара — он исчезнет из каталога и появится здесь. Исключения сохраняются в этом браузере.</p>' +
      '</div>';
    } else {
      drawerLead.textContent = 'Скрыто из каталога: ' + countLabel(excludedProducts.length, 'product') + '. Верните нужные по одному или все сразу.';
      excludedList.innerHTML = '<div class="fc-drawer__list">' + excludedProducts.map(drawerItemHtml).join('') + '</div>';
    }
    drawerReturnAll.disabled = !excludedProducts.length;
    drawerResetAll.disabled = !excludedProducts.length && !isFiltering();
  }

  function openDrawer() {
    if (drawerOpen || modalOpen) return;
    renderDrawer();
    drawerReturnFocus = isVisible(document.activeElement) ? document.activeElement : null;
    drawerOpen = true;
    excludedDrawer.hidden = false;
    page.setAttribute('inert', '');
    document.body.classList.add('is-locked');
    excludedPanel.focus({ preventScroll: true });
  }

  function closeDrawerUI(opts) {
    if (!drawerOpen) return;
    const options = opts || {};
    drawerOpen = false;
    excludedDrawer.hidden = true;
    if (!modalOpen) {
      page.removeAttribute('inert');
      document.body.classList.remove('is-locked');
    }
    const ret = drawerReturnFocus;
    drawerReturnFocus = null;
    if (options.restoreFocus !== false && isVisible(ret)) {
      ret.focus({ preventScroll: true });
    }
  }

  function refreshAfterExclusion() {
    persistExcluded();
    refreshCatalog();
    renderDrawer();
    if (drawerOpen && (!document.activeElement || document.activeElement === document.body)) {
      excludedPanel.focus({ preventScroll: true });
    }
  }

  function excludeProduct(id) {
    const p = PRODUCT_BY_ID.get(id);
    if (!p || excluded.has(id)) return;
    excluded.add(id);
    refreshAfterExclusion();
    showToast('Товар ' + p.code + ' исключён из каталога', 'Вернуть', function () {
      restoreProduct(id);
    });
  }

  function restoreProduct(id, opts) {
    const p = PRODUCT_BY_ID.get(id);
    if (!p || !excluded.has(id)) return;
    const options = opts || {};
    excluded.delete(id);
    refreshAfterExclusion();
    if (!options.silent) showToast('Товар ' + p.code + ' возвращён в каталог');
  }

  function restoreAllExcluded() {
    const n = excluded.size;
    if (!n) return;
    excluded.clear();
    refreshAfterExclusion();
    const text = n === 1
      ? 'Исключённый товар возвращён в каталог'
      : 'Возвращены все ' + n + ' ' + plural(n, EXCLUDED_FORMS);
    showToast(text);
  }

  function clearFilterState() {
    state.query = '';
    state.category = 'all';
    state.series = 'all';
    state.chem = 'all';
    searchInput.value = '';
  }

  function resetFilters() {
    clearFilterState();
    refreshCatalog();
  }

  function resetAllFromDrawer() {
    const hadExcluded = excluded.size > 0;
    excluded.clear();
    clearFilterState();
    persistExcluded();
    refreshCatalog();
    renderDrawer();
    closeDrawerUI({ restoreFocus: false });
    const ret = isVisible(drawerReturnFocus) ? drawerReturnFocus : null;
    drawerReturnFocus = null;
    if (ret) ret.focus({ preventScroll: true });
    showToast(hadExcluded ? 'Исключения и фильтры сброшены' : 'Фильтры сброшены');
  }

  /* ------------------------------------------------------------------------
     Уведомления
     ------------------------------------------------------------------------ */

  let toastTimer = null;

  function hideToast() {
    if (toastTimer) {
      window.clearTimeout(toastTimer);
      toastTimer = null;
    }
    toast.hidden = true;
    toastAction.onclick = null;
    toastAction.hidden = true;
  }

  function showToast(text, actionLabel, actionFn) {
    if (toastTimer) {
      window.clearTimeout(toastTimer);
      toastTimer = null;
    }
    toastText.textContent = text;
    if (actionLabel && typeof actionFn === 'function') {
      toastAction.hidden = false;
      toastAction.textContent = actionLabel;
      toastAction.onclick = function () {
        hideToast();
        actionFn();
      };
    } else {
      toastAction.hidden = true;
      toastAction.onclick = null;
    }
    toast.hidden = false;
    toastTimer = window.setTimeout(hideToast, 5600);
  }

  /* ------------------------------------------------------------------------
     Модальная карточка товара
     ------------------------------------------------------------------------ */

  let modalOpen = false;
  let currentProductId = null;
  let lastModalFocus = null;

  function metricHtml(label, value, sub, missing) {
    return '<div class="metric">' +
      '<div class="metric__label">' + esc(label) + '</div>' +
      '<div class="metric__value' + (missing ? ' is-missing' : '') + '">' + esc(value) + '</div>' +
      (sub ? '<div class="metric__sub">' + esc(sub) + '</div>' : '') +
    '</div>';
  }

  function blockHtml(title, html) {
    return '<section class="m-block">' +
      '<h3 class="m-section__title">' + esc(title) + '</h3>' +
      html +
    '</section>';
  }

  function mixRowsHtml(p) {
    const rows = [];
    (p.components || []).forEach(function (c) {
      rows.push('<div class="fc-mix-row' + (c.role === 'base' ? ' fc-mix-row--base' : '') + '">' +
        '<span class="fc-mix-row__code">' + esc(c.code) + '</span>' +
        '<span class="fc-mix-row__label">' + esc(c.label) + '</span>' +
        '<span class="fc-mix-row__parts">' + esc(c.parts) + ' ч.</span>' +
      '</div>');
    });
    if (p.basis === 'water') {
      const m = /вода\s+([\d–\-]+%)/i.exec(p.ratio || '');
      let water = m ? m[1].replace('-', '–') : '';
      if (!water && p.tdtThinning) water = p.tdtThinning.replace(/\(вода\)/ig, '').trim();
      if (water) {
        rows.push('<div class="fc-mix-row">' +
          '<span class="fc-mix-row__code">Вода</span>' +
          '<span class="fc-mix-row__label">Разбавитель</span>' +
          '<span class="fc-mix-row__parts">' + esc(water) + '</span>' +
        '</div>');
      }
    }
    return rows.join('');
  }

  function mixSectionHtml(p) {
    let note = '';
    if (p.basis === 'water') {
      note = 'однокомпонентный состав, разбавляется водой.';
    } else {
      note = 'части компонентов ' + (p.basisLabel || '') + ' (из карточки продукта).';
    }

    let tdtText = '';
    if (!p.tdtPage) {
      tdtText = 'В сводной таблице TDT (PDF стр. 122–125) строка для этого продукта отсутствует — пропорция приведена по карточке.';
    } else {
      const bits = [];
      if (p.tdtMix) bits.push(p.tdtMix);
      if (p.tdtThinning) bits.push('разбавление ' + p.tdtThinning);
      tdtText = 'TDT (PDF стр. ' + p.tdtPage + '): ' + (bits.length ? bits.join(' · ') : 'данные не распознаны') + '.';
    }

    return '<div class="fc-mix-card">' +
      '<div class="fc-mix-head">' +
        '<span class="fc-ratio">' + esc(p.ratio) + '</span>' +
        '<span class="fc-mix-basis">' + esc(p.basisLabel || '') + '</span>' +
      '</div>' +
      '<div class="fc-mix-list">' + mixRowsHtml(p) + '</div>' +
      '<p class="fc-mix-note"><strong>Пропорция:</strong> ' + esc(note) + '<br>' + esc(tdtText) + '</p>' +
    '</div>';
  }

  function specsSectionHtml(p) {
    const s = p.specs || {};
    const rows = [
      ['Плотность', s.density, 'плотность'],
      ['Сухой остаток', s.solid, 'сухой остаток'],
      ['Жизнеспособность', s.potLife, 'жизнеспособность'],
      ['Вязкость в упаковке', s.viscPack, 'вязкость в упаковке'],
      ['Рабочая вязкость', s.viscApp, 'рабочая вязкость'],
      ['Расход', s.dosage, 'расход']
    ];
    const missing = [];
    const rowsHtml = rows.map(function (r) {
      const missingValue = isMissing(r[1]);
      if (missingValue) missing.push(r[2]);
      return '<div class="m-specs__row">' +
        '<dt>' + esc(r[0]) + '</dt>' +
        '<dd' + (missingValue ? ' class="is-missing"' : '') + '>' + esc(missingValue ? MISSING : r[1]) + '</dd>' +
      '</div>';
    }).join('');

    let source = '';
    if (p.tdtPage) {
      source = 'Источник: сводная таблица TDT, PDF стр. ' + p.tdtPage + ', и карточка продукта, PDF стр. ' + p.page.pdf + '.';
    } else {
      source = 'Строка в сводной таблице TDT отсутствует; значения — из карточки продукта, PDF стр. ' + p.page.pdf + '.';
    }
    if (missing.length) {
      source += ' Нет данных в каталоге: ' + missing.join(', ') + '.';
    }
    return '<div class="m-specs">' + rowsHtml + '</div><p class="m-note">' + esc(source) + '</p>';
  }

  function dryingSectionHtml(p) {
    const drying = (p.specs && p.specs.drying) || [];
    if (!drying.length) {
      return '<p class="m-note">Сроки высыхания в карточке не указаны — ' + MISSING + '.</p>';
    }
    const cards = drying.map(function (d) {
      return '<div class="dry-card">' +
        '<div class="dry-card__label">' + esc(d.label) + '</div>' +
        '<div class="dry-card__value">' + esc(d.value) + '</div>' +
      '</div>';
    }).join('');
    return '<div class="m-drying">' + cards + '</div>' +
      '<p class="m-note">Источник: блок DRYING TIME карточки продукта (PDF стр. ' + p.page.pdf + ').</p>';
  }

  function productModalHtml(p) {
    const cat = CATEGORY_BY_ID.get(p.category) || { num: '', title: p.categoryLabel, color: '#a50f20', soft: '#fbeaec' };
    const style = '--m-color:' + cat.color + ';--m-soft:' + cat.soft;
    const s = p.specs || {};
    const hard = hardenerDisplay(p);

    const heroBadges =
      '<span class="badge badge--plain">' + esc(p.kind) + '</span>' +
      seriesBadges(p.series) +
      (p.chemistry && p.chemistry !== p.kind ? '<span class="badge badge--plain">' + esc(p.chemistry) + '</span>' : '') +
      (p.finish && p.finish !== p.kind && p.finish !== p.chemistry ? '<span class="badge badge--plain">' + esc(p.finish) + '</span>' : '');

    const metaItems =
      '<span class="m-meta__item">' + esc(cat.num) + ' · ' + esc(cat.title) + '</span>' +
      '<span class="m-meta__item">Серия ' + esc(p.series) + '</span>' +
      '<span class="m-meta__item">Карточка: PDF стр. ' + esc(p.page.pdf) + ' · печатная ' + esc(p.page.printed) + '</span>' +
      '<span class="m-meta__item">' + (p.tdtPage ? 'TDT: PDF стр. ' + esc(p.tdtPage) : 'TDT: строки нет') + '</span>';

    const hero = '<div class="m-hero" style="' + style + '">' +
      '<div class="m-hero__top">' +
        '<span class="m-code">' + esc(p.code) + '</span>' +
        '<div class="m-hero__badges">' + heroBadges + '</div>' +
      '</div>' +
      '<h2 class="m-title" id="modalTitle">' + esc(p.nameRu) + '</h2>' +
      '<p class="m-lead">' + esc(p.summary || '') + '</p>' +
      '<div class="m-meta">' + metaItems + '</div>' +
    '</div>';

    const pkgMetric = p.packaging
      ? metricHtml('Фасовка', p.packaging, p.packagingBadge ? p.packagingBadge : '', false)
      : metricHtml('Фасовка', 'нет данных', 'в каталоге не указана', true);

    const metrics = '<div class="m-metrics">' +
      metricHtml('Пропорция', p.ratio, ratioLegend(p), false) +
      metricHtml('Отвердитель', hard.main, hard.sub, false) +
      pkgMetric +
      metricHtml('Сушка', p.dryingShort || 'нет данных', 'по карточке продукта', isMissing(p.dryingShort)) +
    '</div>';

    let main = '';

    main += blockHtml('Описание (EN)',
      '<p class="m-text" lang="en">' + esc(p.descEn || MISSING) + '</p>' +
      (p.useEn ? '<div class="m-usebox"><span class="m-usebox__label">Область применения (EN)</span><p lang="en">' + esc(p.useEn) + '</p></div>' : '')
    );

    main += blockHtml('Состав и пропорция', mixSectionHtml(p));
    main += blockHtml('Технические характеристики', specsSectionHtml(p));
    main += blockHtml('Сроки высыхания', dryingSectionHtml(p));

    if (p.notes && p.notes.length) {
      main += blockHtml('Примечания и расхождения в каталоге',
        '<ul class="m-notes">' + p.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>'
      );
    }

    /* Боковая колонка: фасовка, компоненты, страницы каталога */
    const pkgBadge = p.packaging ? pkgBadgeHtml(p.packagingBadge) : '';
    const pkgNote = p.packaging
      ? (p.packagingNote || '')
      : 'Фасовка не указана ни в карточке продукта, ни в сводной таблице TDT.';

    const packagingCard = '<div class="side-card">' +
      '<div class="side-card__head"><span class="side-card__kicker">Упаковка</span><div class="side-card__title">Фасовка</div></div>' +
      '<div class="fc-side-pkg">' +
        '<div class="fc-side-pkg__value' + (p.packaging ? '' : ' is-missing') + '">' + esc(p.packaging || MISSING) + '</div>' +
        pkgBadge +
        '<div class="fc-side-pkg__note">' + esc(pkgNote) + '</div>' +
      '</div>' +
    '</div>';

    const sideRows = [
      ['Отвердитель', p.hardenerShort || 'Не требуется (1K)'],
      ['Разбавитель', p.thinnerShort || 'Не предусмотрено'],
      ['Пропорция TDT', p.tdtMix || (p.tdtPage ? 'данные не распознаны' : 'строки нет в TDT')],
      ['Разбавление по TDT', p.tdtThinning || '—']
    ];
    const sideRowsHtml = sideRows.map(function (r) {
      const missing = isMissing(r[1]) || r[1] === '—' || r[1] === 'строки нет в TDT' || r[1] === 'данные не распознаны';
      return '<div class="fc-side-row"><dt>' + esc(r[0]) + '</dt><dd' + (missing ? ' class="is-missing"' : '') + '>' + esc(r[1]) + '</dd></div>';
    }).join('');

    const componentsCard = '<div class="side-card">' +
      '<div class="side-card__head"><span class="side-card__kicker">Система</span><div class="side-card__title">Компоненты и пропорции</div></div>' +
      '<dl class="fc-side-dl">' + sideRowsHtml + '</dl>' +
    '</div>';

    const pageHref = 'catalog/pages/' + p.page.pdf + '.jpg';
    const tdtLink = p.tdtPage
      ? '<a class="fc-page-link" href="catalog/pages/' + esc(p.tdtPage) + '.jpg" target="_blank" rel="noopener noreferrer">' +
          icon('page') + 'Сводная таблица TDT · PDF стр. ' + esc(p.tdtPage) +
        '</a>'
      : '<p class="fc-side-pkg__note">Строки TDT для этого продукта нет — источник только карточка (PDF стр. ' + esc(p.page.pdf) + ').</p>';

    const pagesCard = '<div class="side-card">' +
      '<div class="side-card__head"><span class="side-card__kicker">Первоисточник</span><div class="side-card__title">Страницы каталога</div></div>' +
      '<a class="page-prev" href="' + pageHref + '" target="_blank" rel="noopener noreferrer" aria-label="Открыть страницу каталога PDF ' + esc(p.page.pdf) + ' в новом окне">' +
        '<img src="' + pageHref + '" alt="Filli Boya Wood Coatings — карточка ' + esc(p.code) + ', страница PDF ' + esc(p.page.pdf) + '" loading="lazy" decoding="async">' +
        '<span class="page-prev__zoom">' + icon('zoom') + 'Увеличить</span>' +
      '</a>' +
      '<div class="page-caption"><strong>Карточка продукта</strong>PDF стр. ' + esc(p.page.pdf) + ' · печатная ' + esc(p.page.printed) + '</div>' +
      tdtLink +
    '</div>';

    const side = '<aside class="m-side" aria-label="Дополнительно о продукте">' +
      packagingCard + componentsCard + pagesCard +
    '</aside>';

    const source = '<p class="fc-modal-source">Источник: ' +
      '<a href="' + pageHref + '" target="_blank" rel="noopener noreferrer">карточка продукта · PDF стр. ' + esc(p.page.pdf) + ' (печатная ' + esc(p.page.printed) + ') ' + icon('external') + '</a>' +
      (p.tdtPage ? ' · <a href="catalog/pages/' + esc(p.tdtPage) + '.jpg" target="_blank" rel="noopener noreferrer">TDT · PDF стр. ' + esc(p.tdtPage) + ' ' + icon('external') + '</a>' : '') +
      ' · <a href="' + esc(DATA.meta.sourceUrl || 'https://nipponpaint-industrialgroup.com/brochures/filli-wood-coatings/index.html') + '" target="_blank" rel="noopener noreferrer">официальный каталог ' + icon('external') + '</a>' +
    '</p>';

    return hero +
      '<div class="m-body" style="' + style + '">' +
        metrics +
        '<div class="m-grid">' +
          '<div class="m-main">' + main + source + '</div>' +
          side +
        '</div>' +
      '</div>';
  }

  function syncModalExcludeButton(p) {
    if (!p) {
      modalExclude.hidden = true;
      return;
    }
    const isEx = excluded.has(p.id);
    modalExclude.hidden = false;
    modalExclude.classList.toggle('is-restore', isEx);
    const label = modalExclude.querySelector('span');
    if (label) label.textContent = isEx ? 'Вернуть в каталог' : 'Исключить';
    modalExclude.setAttribute('aria-label', (isEx ? 'Вернуть товар ' : 'Исключить товар ') + p.code + (isEx ? ' в каталог' : ' из каталога'));
  }

  function renderModal(p) {
    const cat = CATEGORY_BY_ID.get(p.category);
    modalEyebrow.textContent = 'Карточка продукта · ' + (cat ? cat.num + ' ' + cat.title : p.categoryLabel);
    modalContent.innerHTML = productModalHtml(p);
    syncModalExcludeButton(p);
    modalDialog.setAttribute('aria-labelledby', 'modalTitle');
  }

  function productIdFromHash() {
    const h = window.location.hash || '';
    if (h.indexOf('#product=') !== 0) return null;
    const raw = h.slice('#product='.length);
    if (!raw) return null;
    try { return decodeURIComponent(raw); } catch (err) { return raw; }
  }
  function hashForProduct(id) {
    return '#product=' + encodeURIComponent(id);
  }

  function openProduct(id, opts) {
    const options = opts || {};
    const source = options.source || 'user';
    const p = PRODUCT_BY_ID.get(id);
    if (!p) return;

    if (drawerOpen) closeDrawerUI({ restoreFocus: false });

    const wasOpen = modalOpen;
    if (!wasOpen) {
      lastModalFocus = isVisible(document.activeElement) ? document.activeElement : null;
      modalOpen = true;
      modal.hidden = false;
      page.setAttribute('inert', '');
      document.body.classList.add('is-locked');
    }

    currentProductId = id;
    renderModal(p);

    if (source === 'user') {
      window.history.pushState({ modal: true, productId: id }, '', hashForProduct(id));
    } else if (source === 'related') {
      const prev = window.history.state;
      const direct = !!(prev && prev.direct);
      window.history.replaceState({ modal: true, productId: id, direct: direct }, '', hashForProduct(id));
    } else if (source === 'init') {
      window.history.replaceState({ modal: true, productId: id, direct: true }, '', hashForProduct(id));
    }

    document.title = p.code + ' — ' + p.nameRu + ' · Filli Boya';
    modalScroll.scrollTop = 0;
    modalDialog.focus({ preventScroll: true });
  }

  function closeModalUI() {
    if (!modalOpen) return;
    modalOpen = false;
    currentProductId = null;
    modal.hidden = true;
    modal.removeAttribute('inert');
    modalContent.innerHTML = '';
    if (!drawerOpen) {
      page.removeAttribute('inert');
      document.body.classList.remove('is-locked');
    }
    document.title = baseTitle;
    const ret = lastModalFocus;
    lastModalFocus = null;
    if (isVisible(ret) && !ret.closest('[hidden]')) ret.focus({ preventScroll: true });
  }

  function requestCloseModal() {
    if (!modalOpen) return;
    const st = window.history.state;
    if (st && st.modal && !st.direct) {
      closeModalUI();
      window.history.back();
    } else {
      if (productIdFromHash() !== null) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      closeModalUI();
    }
  }

  function syncFromLocation() {
    const id = productIdFromHash();
    if (id) {
      if (!PRODUCT_BY_ID.has(id)) {
        if (modalOpen) closeModalUI();
        if ((window.location.hash || '').indexOf('#product=') === 0) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        return;
      }
      if (!modalOpen) {
        openProduct(id, { source: 'history' });
      } else if (currentProductId !== id) {
        const p = PRODUCT_BY_ID.get(id);
        currentProductId = id;
        renderModal(p);
        document.title = p.code + ' — ' + p.nameRu + ' · Filli Boya';
        modalScroll.scrollTop = 0;
      }
    } else if (modalOpen) {
      closeModalUI();
    }
  }

  /* ------------------------------------------------------------------------
     Клавиатура и фокус
     ------------------------------------------------------------------------ */

  function trapTab(event, layer) {
    const focusables = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', layer).filter(function (el) {
      return !el.disabled && !el.hidden && isVisible(el) && !el.closest('[inert]') && !el.closest('[hidden]');
    });
    if (!focusables.length) {
      event.preventDefault();
      layer.focus({ preventScroll: true });
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || active === layer || !layer.contains(active)) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      }
    } else if (active === last || !layer.contains(active)) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (drawerOpen) { event.preventDefault(); closeDrawerUI(); return; }
      if (modalOpen) { event.preventDefault(); requestCloseModal(); return; }
    }
    if (event.key === 'Tab') {
      if (drawerOpen) { trapTab(event, excludedPanel); return; }
      if (modalOpen) { trapTab(event, modalDialog); return; }
    }
    if (!modalOpen && !drawerOpen) {
      const key = String(event.key || '').toLowerCase();
      if ((event.key === '/' && !isTypingTarget(event.target)) || ((event.metaKey || event.ctrlKey) && key === 'k')) {
        event.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  /* ------------------------------------------------------------------------
     События
     ------------------------------------------------------------------------ */

  /* Поиск */
  searchInput.addEventListener('input', function () {
    state.query = searchInput.value;
    refreshCatalog();
  });
  searchClear.addEventListener('click', function () {
    state.query = '';
    searchInput.value = '';
    refreshCatalog();
    searchInput.focus();
  });

  /* Фильтры */
  categoryChips.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.getAttribute('data-cat');
    refreshCatalog();
  });
  seriesChips.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-series]');
    if (!btn) return;
    state.series = btn.getAttribute('data-series');
    refreshCatalog();
  });
  chemChips.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-chem]');
    if (!btn) return;
    state.chem = btn.getAttribute('data-chem');
    refreshCatalog();
  });
  resetBtn.addEventListener('click', resetFilters);

  /* Пустые состояния и возврат исключённых из панели фильтров */
  emptyResetFilters.addEventListener('click', resetFilters);
  emptyReturnAll.addEventListener('click', restoreAllExcluded);
  returnAllBtn.addEventListener('click', restoreAllExcluded);

  /* Карточки: крестик исключения и открытие */
  document.addEventListener('click', function (event) {
    const excludeBtn = event.target.closest('[data-exclude]');
    if (excludeBtn) {
      event.preventDefault();
      excludeProduct(excludeBtn.getAttribute('data-exclude'));
      return;
    }
    const openBtn = event.target.closest('[data-open-product]');
    if (openBtn) {
      event.preventDefault();
      const id = openBtn.getAttribute('data-open-product');
      if (!PRODUCT_BY_ID.has(id)) return;
      if (modalOpen) {
        if (id !== currentProductId) openProduct(id, { source: 'related' });
      } else {
        openProduct(id, { source: 'user' });
      }
    }
  });

  /* Быстрые ссылки на разделы */
  secnav.addEventListener('click', function (event) {
    const link = event.target.closest('[data-scroll-target]');
    if (!link) return;
    event.preventDefault();
    const target = document.getElementById(link.getAttribute('data-scroll-target'));
    if (target) scrollToElement(target);
  });

  /* Панель исключённых */
  excludedToggle.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', function () { closeDrawerUI(); });
  excludedDrawer.addEventListener('click', function (event) {
    if (event.target.closest('[data-drawer-close]')) closeDrawerUI();
  });
  excludedList.addEventListener('click', function (event) {
    const restoreBtn = event.target.closest('[data-restore]');
    if (restoreBtn) {
      event.preventDefault();
      restoreProduct(restoreBtn.getAttribute('data-restore'));
    }
  });
  drawerReturnAll.addEventListener('click', restoreAllExcluded);
  drawerResetAll.addEventListener('click', resetAllFromDrawer);

  /* Модальная карточка */
  modalClose.addEventListener('click', requestCloseModal);
  modal.addEventListener('click', function (event) {
    if (event.target.closest('[data-modal-close]')) requestCloseModal();
  });
  modalExclude.addEventListener('click', function () {
    if (!currentProductId) return;
    const id = currentProductId;
    if (excluded.has(id)) restoreProduct(id);
    else excludeProduct(id);
    requestCloseModal();
  });

  /* Тост */
  toastClose.addEventListener('click', hideToast);

  /* История и hash */
  window.addEventListener('popstate', syncFromLocation);
  window.addEventListener('hashchange', syncFromLocation);

  /* Активный раздел при прокрутке */
  let scrollTicking = false;
  window.addEventListener('scroll', function () {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateActiveSecnav();
    });
  }, { passive: true });

  /* ------------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------------ */

  buildChips();
  renderDrawer();
  refreshCatalog();

  const initialId = productIdFromHash();
  if (initialId) {
    if (PRODUCT_BY_ID.has(initialId)) {
      openProduct(initialId, { source: 'init' });
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }
})();
