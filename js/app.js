/* ==========================================================================
   Filli Boya — интерфейс: каталог, фильтры, карточка продукта, сверка с заявкой
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Справочники и утилиты
     ------------------------------------------------------------------------ */

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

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
  function plural(n, one, few, many) {
    const forms = Array.isArray(one) ? one : [one, few, many];
    const n10 = Math.abs(n) % 10;
    const n100 = Math.abs(n) % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return forms[1];
    return forms[2];
  }
  function pluralize(n, forms) {
    return n + ' ' + plural(n, forms);
  }
  function icon(name, cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  const PRODUCT_FORMS = ['продукт', 'продукта', 'продуктов'];
  const LINE_FORMS = ['строка', 'строки', 'строк'];
  const SECTION_FORMS = ['раздел', 'раздела', 'разделов'];
  const SUBGROUP_FORMS = ['подраздел', 'подраздела', 'подразделов'];

  const CATALOG_BASE = SOURCE.catalogUrl.replace(/index\.html.*$/, '');
  function pageOriginUrl(pdf) { return CATALOG_BASE + 'pages/' + pdf + '.jpg'; }

  const byId = new Map();
  PRODUCTS.forEach(function (p) { byId.set(p.id, p); });

  const sectionById = new Map();
  const subgroupById = new Map();
  SECTIONS.forEach(function (sec) {
    sectionById.set(sec.id, sec);
    sec.subgroups.forEach(function (sg) {
      subgroupById.set(sg.id, { id: sg.id, title: sg.title, hint: sg.hint, sectionId: sec.id });
    });
  });
  const TOTAL_PRODUCTS = PRODUCTS.length;
  const TOTAL_SUBGROUPS = SECTIONS.reduce(function (sum, sec) { return sum + sec.subgroups.length; }, 0);
  const TOTAL_QTY_LINES = INVOICE_LINES.reduce(function (sum, l) { return sum + l.qty; }, 0);
  const DOC_QTY = META.invoiceQtyDocument;
  const QTY_DIFF = TOTAL_QTY_LINES - DOC_QTY;

  function isFlagged(p) { return p.match !== 'exact' || !!p.noTds; }
  const FLAGGED_COUNT = PRODUCTS.filter(isFlagged).length;

  /* Поисковый индекс продуктов */
  const HAYSTACKS = new Map();
  PRODUCTS.forEach(function (p) {
    const sec = sectionById.get(p.section);
    const sg = subgroupById.get(p.subgroup);
    const parts = [
      p.code, p.nameRu, p.nameEn, p.summary, p.description, p.use, p.colorLabel, p.group,
      p.glossShort, p.glossLabel, p.forShort, p.packaging, p.matchNote,
      sec.title, sec.tag, sec.lead, sg ? sg.title : '', sg ? sg.hint : '',
      (p.invoiceNames || []).join(' '), (p.notes || []).join(' ')
    ];
    INVOICE_LINES.forEach(function (l) { if (l.productId === p.id) parts.push(l.raw); });
    const text = parts.join(' ');
    HAYSTACKS.set(p.id, { text: norm(text), compact: compact(text) });
  });

  function searchTokens(query) {
    return norm(query).split(' ').filter(Boolean);
  }
  function productMatchesSearch(p, tokens) {
    if (!tokens.length) return true;
    const hay = HAYSTACKS.get(p.id);
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      const ct = compact(t);
      if (hay.text.indexOf(t) !== -1) continue;
      if (ct && hay.compact.indexOf(ct) !== -1) continue;
      return false;
    }
    return true;
  }

  const TYPE_ITEMS = [
    { id: 'all', label: 'Все типы' },
    { id: 'white', label: 'Белые' },
    { id: 'transparent', label: 'Прозрачные' },
    { id: 'tinted', label: 'Колеруемые' },
    { id: 'component', label: 'Компоненты B' }
  ];

  const state = {
    query: '',
    group: 'all',
    type: 'all',
    flaggedOnly: false,
    invStatus: 'all'
  };

  function isFilteringCatalog() {
    return !!(state.query.trim() || state.group !== 'all' || state.type !== 'all' || state.flaggedOnly);
  }
  function productMatches(p, tokens) {
    if (state.group !== 'all' && p.group !== state.group) return false;
    if (state.type !== 'all' && p.colorType !== state.type) return false;
    if (state.flaggedOnly && !isFlagged(p)) return false;
    return productMatchesSearch(p, tokens);
  }
  function filteredProducts() {
    const tokens = searchTokens(state.query);
    return PRODUCTS.filter(function (p) { return productMatches(p, tokens); });
  }

  /* ------------------------------------------------------------------------
     DOM-ссылки
     ------------------------------------------------------------------------ */

  const page = $('#page');
  const toolbar = $('#toolbar');
  const heroStats = $('#heroStats');
  const searchWrap = $('#searchWrap');
  const searchInput = $('#searchInput');
  const searchClear = $('#searchClear');
  const groupChips = $('#groupChips');
  const typeChips = $('#typeChips');
  const flaggedToggle = $('#flaggedToggle');
  const flaggedCount = $('#flaggedCount');
  const resetBtn = $('#resetFilters');
  const catalogCount = $('#catalogCount');
  const secnav = $('#secnav');
  const catalog = $('#catalog');
  const invTiles = $('#invTiles');
  const invNotes = $('#invNotes');
  const invControls = $('#invControls');
  const invTableWrap = $('#invTableWrap');
  const legendGrid = $('#legendGrid');
  const reviewBlock = $('#reviewBlock');

  const modal = $('#modal');
  const modalDialog = $('#modalDialog');
  const modalScroll = $('#modalScroll');
  const modalContent = $('#modalContent');
  const modalEyebrow = $('#modalEyebrow');
  const modalClose = $('#modalClose');

  const lightbox = $('#lightbox');
  const lightboxDialog = $('#lightboxDialog');
  const lightboxBody = $('#lightboxBody');
  const lightboxImg = $('#lightboxImg');
  const lightboxCaption = $('#lightboxCaption');
  const lightboxHint = $('#lightboxHint');
  const lightboxOriginal = $('#lightboxOriginal');
  const lightboxClose = $('#lightboxClose');
  const lightboxRotate = $('#lightboxRotate');
  const lightboxRotateLabel = $('#lightboxRotateLabel');

  /* Страницы каталога, которые в исходнике повёрнуты на 90° (разворот таблицы).
     Для них подготовлена читаемая горизонтальная копия p<N>-rot.jpg. */
  const ROTATABLE_PAGES = { 125: true };

  const baseTitle = document.title;

  /* ------------------------------------------------------------------------
     Hero: сводка
     ------------------------------------------------------------------------ */

  function renderHeroStats() {
    const uniqueProducts = new Set(INVOICE_LINES.map(function (l) { return l.productId; })).size;
    const items = [
      { num: INVOICE_LINES.length, label: plural(INVOICE_LINES.length, LINE_FORMS) + ' в заявке', note: 'сверены с каталогом построчно' },
      { num: uniqueProducts, label: plural(uniqueProducts, PRODUCT_FORMS), note: SECTIONS.length + ' ' + plural(SECTIONS.length, SECTION_FORMS) + ' · ' + TOTAL_SUBGROUPS + ' ' + plural(TOTAL_SUBGROUPS, SUBGROUP_FORMS) },
      { num: TOTAL_QTY_LINES, label: 'единиц по строкам', note: 'сумма количеств всех ' + INVOICE_LINES.length + ' строк' },
      { num: DOC_QTY, label: 'единиц в документе', note: 'расхождение ' + Math.abs(QTY_DIFF) + ' ед. — проверить', warn: true }
    ];
    heroStats.innerHTML = items.map(function (it) {
      return '<div class="stat' + (it.warn ? ' stat--warn' : '') + '">' +
        '<div class="stat__num">' + esc(it.num) + '</div>' +
        '<div class="stat__label">' + esc(it.label) + '</div>' +
        '<div class="stat__note">' + esc(it.note) + '</div>' +
        '</div>';
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Панель фильтров
     ------------------------------------------------------------------------ */

  function countBy(list, key, value) {
    return list.filter(function (item) { return item[key] === value; }).length;
  }

  function renderGroupChips() {
    let html = '<button type="button" class="chip" data-group="all" aria-pressed="false">Все серии<span class="chip__count">' + TOTAL_PRODUCTS + '</span></button>';
    META.groups.forEach(function (g) {
      const count = countBy(PRODUCTS, 'group', g.id);
      html += '<button type="button" class="chip" data-group="' + esc(g.id) + '" aria-pressed="false">' +
        '<span class="chip__dot" style="--dot:' + esc(g.color) + '" aria-hidden="true"></span>' +
        esc(g.label) + '<span class="chip__count">' + count + '</span></button>';
    });
    groupChips.innerHTML = html;
  }

  function renderTypeChips() {
    let html = '';
    TYPE_ITEMS.forEach(function (t) {
      const count = t.id === 'all' ? TOTAL_PRODUCTS : countBy(PRODUCTS, 'colorType', t.id);
      html += '<button type="button" class="chip" data-type="' + esc(t.id) + '" aria-pressed="false">' +
        esc(t.label) + '<span class="chip__count">' + count + '</span></button>';
    });
    typeChips.innerHTML = html;
  }

  function syncChips() {
    $$('.chip', groupChips).forEach(function (btn) {
      const on = btn.getAttribute('data-group') === state.group;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    $$('.chip', typeChips).forEach(function (btn) {
      const on = btn.getAttribute('data-type') === state.type;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    flaggedToggle.checked = state.flaggedOnly;
    flaggedCount.textContent = String(FLAGGED_COUNT);
    resetBtn.hidden = !isFilteringCatalog();

    const hasQuery = state.query.length > 0;
    searchWrap.classList.toggle('has-value', hasQuery);
    searchClear.hidden = !hasQuery;
  }

  function applyFiltersUI(options) {
    const opts = options || {};
    syncChips();
    renderCatalog();
    if (!opts.keepFocusOnCount) {
      /* ничего не переводим фокусом — счётчик обновляется через aria-live */
    }
  }

  function resetFilters() {
    state.query = '';
    state.group = 'all';
    state.type = 'all';
    state.flaggedOnly = false;
    searchInput.value = '';
    applyFiltersUI();
  }

  /* ------------------------------------------------------------------------
     Каталог: разделы, подразделы, таблицы продуктов
     ------------------------------------------------------------------------ */

  function swatchHtml(colorType, small) {
    return '<span class="swatch swatch--' + esc(colorType) + (small ? ' swatch--sm' : '') + '" aria-hidden="true"></span>';
  }

  function ratioFromMixing(p) {
    if (p.mixing && p.mixing.parts && p.mixing.parts.length) {
      return p.mixing.parts.map(function (part) { return part.parts; }).join(' : ');
    }
    return 'нет данных';
  }

  const TABLE_MODES = {
    paints: {
      cls: '',
      headers: ['Продукт', 'Тип', 'Глянец', 'Фасовка', 'В заявке', ''],
      secondLabel: 'Тип',
      thirdLabel: 'Глянец',
      second: function (p) { return { html: '<span class="typecell">' + swatchHtml(p.colorType, true) + '<span class="cell-value">' + esc(p.colorLabel) + '</span></span>' }; },
      third: function (p) { return { text: p.glossShort || '—' }; }
    },
    varnishes: {
      cls: '',
      headers: ['Продукт', 'Тип', 'Глянец', 'Фасовка', 'В заявке', ''],
      secondLabel: 'Тип',
      thirdLabel: 'Глянец',
      second: function (p) { return { html: '<span class="typecell">' + swatchHtml(p.colorType, true) + '<span class="cell-value">' + esc(p.colorLabel) + '</span></span>' }; },
      third: function (p) { return { text: p.glossShort || '—' }; }
    },
    primers: {
      cls: '',
      headers: ['Продукт', 'Тип', 'Пропорция', 'Фасовка', 'В заявке', ''],
      secondLabel: 'Тип',
      thirdLabel: 'Пропорция',
      second: function (p) { return { html: '<span class="typecell">' + swatchHtml(p.colorType, true) + '<span class="cell-value">' + esc(p.colorLabel) + '</span></span>' }; },
      third: function (p) { return { text: ratioFromMixing(p) }; }
    },
    sealers: {
      cls: '',
      headers: ['Продукт', 'Тип', 'Пропорция', 'Фасовка', 'В заявке', ''],
      secondLabel: 'Тип',
      thirdLabel: 'Пропорция',
      second: function (p) { return { html: '<span class="typecell">' + swatchHtml(p.colorType, true) + '<span class="cell-value">' + esc(p.colorLabel) + '</span></span>' }; },
      third: function (p) { return { text: ratioFromMixing(p) }; }
    },
    hardeners: {
      cls: 'ptable--systems',
      headers: ['Продукт', 'Для системы', 'Пропорция', 'Фасовка', 'В заявке', ''],
      secondLabel: 'Для системы',
      thirdLabel: 'Пропорция',
      second: function (p) { return { text: p.forShort || '—' }; },
      third: function (p) { return { text: p.ratioShort || 'нет данных' }; }
    },
    thinners: {
      cls: '',
      headers: ['Продукт', 'Назначение', 'Плотность', 'Фасовка', 'В заявке', ''],
      secondLabel: 'Назначение',
      thirdLabel: 'Плотность',
      second: function (p) { return { text: p.forShort || '—' }; },
      third: function (p) { return { text: p.densityShort || '—' }; }
    }
  };

  function modeForSection(sectionId) {
    return TABLE_MODES[sectionId] || TABLE_MODES.paints;
  }

  function rowBadges(p) {
    let html = '';
    if (p.noTds) html += '<span class="badge badge--notds">Нет ТТХ в каталоге</span>';
    if (p.match !== 'exact') {
      const m = MATCH_LABELS[p.match];
      html += '<span class="badge ' + esc(m.class) + '">' + esc(m.label) + '</span>';
    }
    return html;
  }

  function productRowHtml(p, mode) {
    const second = mode.second(p);
    const third = mode.third(p);
    const positions = (p.invoicePositions || []).map(function (it) { return it.pos; }).join(', ');
    const badges = rowBadges(p);

    const secondHtml = second.html || ('<span class="cell-value">' + esc(second.text) + '</span>');
    const thirdHtml = third.html || ('<span class="cell-value">' + esc(third.text) + '</span>');

    return '<button type="button" class="prow" data-product-id="' + esc(p.id) + '" aria-haspopup="dialog">' +
      '<span class="prow__cell prow__cell--product">' +
        swatchHtml(p.colorType, false) +
        '<span class="prow__main">' +
          '<span class="prow__code">' + esc(p.code) + '</span>' +
          '<span class="prow__name">' + esc(p.nameRu) + '</span>' +
          (badges ? '<span class="prow__badges">' + badges + '</span>' : '') +
        '</span>' +
      '</span>' +
      '<span class="prow__cell prow__cell--type"><span class="cell-label">' + esc(mode.secondLabel) + '</span>' + secondHtml + '</span>' +
      '<span class="prow__cell prow__cell--mid"><span class="cell-label">' + esc(mode.thirdLabel) + '</span>' + thirdHtml + '</span>' +
      '<span class="prow__cell prow__cell--pack"><span class="cell-label">Фасовка</span><span class="cell-value">' + esc(p.packaging || '—') + '</span></span>' +
      '<span class="prow__cell prow__cell--qty"><span class="cell-label">В заявке</span><span class="prow__qty">' + esc(p.invoiceQty) + '<small>шт.</small></span><span class="prow__lines">поз. ' + esc(positions) + '</span></span>' +
      '<span class="prow__arrow" aria-hidden="true">' + icon('arrow-right') + '</span>' +
    '</button>';
  }

  function productTableHtml(products, section) {
    const mode = modeForSection(section.id);
    const head = mode.headers.map(function (h) { return '<span>' + esc(h) + '</span>'; }).join('');
    return '<div class="ptable' + (mode.cls ? ' ' + mode.cls : '') + '" role="list" aria-label="Продукты: ' + esc(section.title) + '">' +
      '<div class="ptable__head" aria-hidden="true">' + head + '</div>' +
      products.map(function (p) { return productRowHtml(p, mode); }).join('') +
      '</div>';
  }

  function sectionHtml(sec, products, filtering) {
    const total = PRODUCTS.filter(function (p) { return p.section === sec.id; }).length;
    const countText = filtering ? (products.length + ' из ' + total) : pluralize(total, PRODUCT_FORMS);

    let subgroupsHtml = '';
    sec.subgroups.forEach(function (sg) {
      const inSg = products.filter(function (p) { return p.subgroup === sg.id; });
      if (!inSg.length) return;
      subgroupsHtml += '<div class="subgroup" data-subgroup="' + esc(sg.id) + '">' +
        '<div class="subgroup__head">' +
          '<h3 class="subgroup__title">' + esc(sg.title) + '</h3>' +
          '<span class="subgroup__hint">' + esc(sg.hint) + '</span>' +
        '</div>' +
        productTableHtml(inSg, sec) +
      '</div>';
    });

    return '<section class="cat-section" id="sec-' + esc(sec.id) + '" style="--sec-color:' + esc(sec.color) + ';--sec-soft:' + esc(sec.soft) + '" aria-labelledby="sec-title-' + esc(sec.id) + '">' +
      '<header class="cat-section__head">' +
        '<div class="cat-section__num" aria-hidden="true">' + esc(sec.num) + '</div>' +
        '<div class="cat-section__main">' +
          '<div class="cat-section__meta">' +
            '<span class="cat-section__tag">' + esc(sec.tag) + '</span>' +
            '<span class="cat-section__count">' + esc(countText) + '</span>' +
          '</div>' +
          '<h2 class="cat-section__title" id="sec-title-' + esc(sec.id) + '">' + esc(sec.title) + '</h2>' +
          '<p class="cat-section__lead">' + esc(sec.lead) + '</p>' +
        '</div>' +
      '</header>' +
      subgroupsHtml +
    '</section>';
  }

  function emptyStateHtml() {
    const filtering = isFilteringCatalog();
    const query = state.query.trim();
    let text;
    if (query) {
      text = 'По запросу «' + query + '» и выбранным фильтрам ничего не найдено. Попробуйте изменить запрос — например, ищите по коду «PL 611», слову «лак» или «отвердитель».';
    } else if (filtering) {
      text = 'С выбранными фильтрами продуктов нет. Сбросьте фильтры или выберите другую серию.';
    } else {
      text = 'Каталог пуст.';
    }
    return '<div class="empty">' +
      '<span class="empty__icon" aria-hidden="true">' + icon('search') + '</span>' +
      '<h2 class="empty__title">Ничего не найдено</h2>' +
      '<p class="empty__text">' + esc(text) + '</p>' +
      '<button type="button" class="btn btn--primary" data-reset-filters>' + icon('reset') + 'Сбросить фильтры</button>' +
    '</div>';
  }

  function renderCatalog() {
    const filtering = isFilteringCatalog();
    const tokens = searchTokens(state.query);
    const matched = PRODUCTS.filter(function (p) { return productMatches(p, tokens); });

    if (!matched.length) {
      catalog.innerHTML = emptyStateHtml();
    } else {
      const ids = new Set(matched.map(function (p) { return p.id; }));
      let html = '';
      SECTIONS.forEach(function (sec) {
        const inSection = matched.filter(function (p) { return p.section === sec.id; });
        if (!inSection.length) return;
        html += sectionHtml(sec, inSection, filtering);
      });
      catalog.innerHTML = html;
      void ids;
    }

    if (filtering) {
      catalogCount.innerHTML = 'Найдено: <strong>' + matched.length + '</strong> из ' + TOTAL_PRODUCTS;
    } else {
      catalogCount.innerHTML = '<strong>' + TOTAL_PRODUCTS + '</strong> ' + plural(TOTAL_PRODUCTS, PRODUCT_FORMS) + ' · ' + SECTIONS.length + ' ' + plural(SECTIONS.length, SECTION_FORMS);
    }
  }

  /* ------------------------------------------------------------------------
     Быстрые ссылки на разделы
     ------------------------------------------------------------------------ */

  function renderSecnav() {
    secnav.innerHTML = SECTIONS.map(function (sec) {
      const count = PRODUCTS.filter(function (p) { return p.section === sec.id; }).length;
      return '<a class="secnav__item" href="#sec-' + esc(sec.id) + '" data-scroll-target="sec-' + esc(sec.id) + '" style="--dot:' + esc(sec.color) + '">' +
        '<span class="secnav__dot" aria-hidden="true"></span>' +
        '<span class="secnav__num" aria-hidden="true">' + esc(sec.num) + '</span>' +
        esc(sec.title) +
        '<span class="secnav__count" aria-label="' + count + ' ' + plural(count, PRODUCT_FORMS) + '">' + count + '</span>' +
      '</a>';
    }).join('');
  }

  /* На узких экранах панель не липкая (см. page.css), поэтому её высоту не учитываем */
  function stickyToolbarHeight() {
    if (!toolbar) return 0;
    return getComputedStyle(toolbar).position === 'sticky' ? toolbar.offsetHeight : 0;
  }

  function scrollToElement(el) {
    if (!el) return;
    const offset = stickyToolbarHeight() + 16;
    const top = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------------
     Сверка с заявкой
     ------------------------------------------------------------------------ */

  function statusCounts() {
    return {
      all: INVOICE_LINES.length,
      exact: countBy(INVOICE_LINES, 'status', 'exact'),
      closest: countBy(INVOICE_LINES, 'status', 'closest'),
      assumed: countBy(INVOICE_LINES, 'status', 'assumed')
    };
  }

  function duplicateGroups() {
    const groups = new Map();
    INVOICE_LINES.forEach(function (l) {
      if (!groups.has(l.productId)) groups.set(l.productId, []);
      groups.get(l.productId).push(l);
    });
    const dups = [];
    groups.forEach(function (lines, productId) {
      if (lines.length > 1) dups.push({ product: byId.get(productId), lines: lines });
    });
    return dups;
  }

  function renderInvoiceStatic() {
    const counts = statusCounts();
    const uniqueProducts = new Set(INVOICE_LINES.map(function (l) { return l.productId; })).size;

    invTiles.innerHTML = '<div class="inv-tiles">' +
      '<div class="inv-tile"><div class="inv-tile__num">' + INVOICE_LINES.length + '</div><div class="inv-tile__label">' + plural(INVOICE_LINES.length, LINE_FORMS) + ' в заявке</div><div class="inv-tile__note">как в документе, включая повторы</div></div>' +
      '<div class="inv-tile"><div class="inv-tile__num">' + uniqueProducts + '</div><div class="inv-tile__label">' + plural(uniqueProducts, PRODUCT_FORMS) + ' в каталоге</div><div class="inv-tile__note">' + SECTIONS.length + ' ' + plural(SECTIONS.length, SECTION_FORMS) + ' · ' + TOTAL_SUBGROUPS + ' ' + plural(TOTAL_SUBGROUPS, SUBGROUP_FORMS) + '</div></div>' +
      '<div class="inv-tile"><div class="inv-tile__num">' + TOTAL_QTY_LINES + '</div><div class="inv-tile__label">единиц по строкам</div><div class="inv-tile__note">сумма количеств всех строк</div></div>' +
      '<div class="inv-tile inv-tile--warn"><div class="inv-tile__num">' + DOC_QTY + '</div><div class="inv-tile__label">единиц в документе</div><div class="inv-tile__note">расхождение ' + Math.abs(QTY_DIFF) + ' ед. — проверьте по оригиналу</div></div>' +
    '</div>';

    const dups = duplicateGroups();
    const dupText = dups.map(function (d) {
      const positions = d.lines.map(function (l) { return l.pos; });
      const qtys = d.lines.map(function (l) { return l.qty; });
      const sum = qtys.reduce(function (a, b) { return a + b; }, 0);
      const posLabel = positions.length === 2 ? ('строки ' + positions[0] + ' и ' + positions[1]) : ('строки ' + positions.join(', '));
      return d.product.code + ' — ' + posLabel + ' (' + qtys.join(' + ') + ' = ' + sum + ' шт.)';
    }).join('; ');

    invNotes.innerHTML = '<div class="inv-notes">' +
      '<div class="inv-note"><span class="inv-note__icon" aria-hidden="true">' + icon('alert') + '</span><div><strong>Расхождение в итогах.</strong> Сумма количеств по ' + INVOICE_LINES.length + ' строкам — ' + TOTAL_QTY_LINES + ' ед., в документе напечатано ' + DOC_QTY + ' ед. Разница ' + Math.abs(QTY_DIFF) + ' ед.: проверьте её по оригиналу заявки.</div></div>' +
      '<div class="inv-note"><span class="inv-note__icon" aria-hidden="true">' + icon('info') + '</span><div><strong>Повторяющиеся позиции.</strong> ' + dups.length + ' ' + plural(dups.length, ['продукт выписан', 'продукта выписаны', 'продуктов выписаны']) + ' двумя строками: ' + esc(dupText) + '. В каталоге они объединены в один продукт с суммарным количеством.</div></div>' +
    '</div>';

    const statusOrder = [
      { id: 'all', label: 'Все строки', cls: 'chip--all' },
      { id: 'exact', label: MATCH_LABELS.exact.label, cls: 'chip--exact' },
      { id: 'closest', label: MATCH_LABELS.closest.label, cls: 'chip--closest' },
      { id: 'assumed', label: MATCH_LABELS.assumed.label, cls: 'chip--assumed' }
    ];
    invControls.innerHTML = '<span class="inv-controls__label">Статус соответствия</span>' + statusOrder.map(function (s) {
      return '<button type="button" class="chip chip--status ' + s.cls + '" data-inv-status="' + s.id + '" aria-pressed="false">' +
        esc(s.label) + '<span class="chip__count">' + counts[s.id] + '</span></button>';
    }).join('');
  }

  function invoiceRowHtml(l) {
    const p = byId.get(l.productId);
    const m = MATCH_LABELS[l.status];
    return '<tr class="inv-row" data-product-id="' + esc(p.id) + '">' +
      '<td class="inv-num" data-label="Строка">' + esc(l.pos) + '</td>' +
      '<td class="inv-line" data-label="Наименование в заявке"><span class="inv-raw">' + esc(l.raw) + '</span></td>' +
      '<td class="inv-qty" data-label="Кол-во"><strong>' + esc(l.qty) + '</strong><span> шт.</span></td>' +
      '<td class="inv-product" data-label="Продукт каталога">' +
        '<button type="button" class="inv-link" data-product-id="' + esc(p.id) + '" aria-haspopup="dialog">' +
          '<span class="inv-link__code">' + esc(p.code) + '</span>' +
          '<span class="inv-link__name">' + esc(p.nameRu) + '</span>' +
        '</button>' +
        (p.noTds ? '<span class="inv-tag">Нет ТТХ в каталоге</span>' : '') +
      '</td>' +
      '<td class="inv-status" data-label="Соответствие"><span class="badge ' + esc(m.class) + '">' + esc(m.label) + '</span></td>' +
      '<td class="inv-comment" data-label="Комментарий">' + esc(l.comment) + '</td>' +
    '</tr>';
  }

  function renderInvoiceTable() {
    const rows = INVOICE_LINES.filter(function (l) {
      return state.invStatus === 'all' || l.status === state.invStatus;
    });

    if (!rows.length) {
      invTableWrap.innerHTML = '<div class="inv-empty">В этой группе нет строк заявки.</div>';
    } else {
      invTableWrap.innerHTML = '<table class="inv-table">' +
        '<colgroup><col class="col-num"><col class="col-line"><col class="col-qty"><col class="col-prod"><col class="col-status"><col class="col-comment"></colgroup>' +
        '<thead><tr>' +
          '<th scope="col">№</th>' +
          '<th scope="col">Наименование в заявке</th>' +
          '<th scope="col" class="th-qty">Кол-во</th>' +
          '<th scope="col">Продукт каталога</th>' +
          '<th scope="col">Соответствие</th>' +
          '<th scope="col">Комментарий</th>' +
        '</tr></thead>' +
        '<tbody>' + rows.map(invoiceRowHtml).join('') + '</tbody>' +
      '</table>';
    }

    $$('.chip', invControls).forEach(function (btn) {
      const on = btn.getAttribute('data-inv-status') === state.invStatus;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  /* ------------------------------------------------------------------------
     Легенда и блок «Что проверить»
     ------------------------------------------------------------------------ */

  const GROUPS = [
    { id: 'SUPER', label: 'SUPER', color: '#d7192d', text: 'Основная серия заявки: полиуретановые и акриловые краски, лаки, порозаполнитель, отвердители и разбавитель PT 607.' },
    { id: 'FINE', label: 'FINE', color: '#4f9a2f', text: 'Вторая серия заявки: полиуретановые краски PL 425.XX, грунты PP 402 и PP 407, порозаполнитель PF 409 и их отвердители.' },
    { id: 'ColorWood', label: 'ColorWood', color: '#b47b00', text: 'Система колеруемых баз: база FS CW PU MATT-10 BASE-3 (PZ 603.10) и отвердитель PH 634. ТТХ этих позиций в каталоге отсутствуют.' }
  ];

  const STATUS_HELP = {
    exact: 'Код, название и назначение в строке заявки совпадают с каталогом. У колеруемой базы ColorWood и отвердителя PH 634 совпадает маркировка, но в каталоге нет ТТХ — они дополнительно отмечены значком «Нет ТТХ в каталоге».',
    closest: 'В заявке есть слово или пометка, которой нет в каталоге (например, EXPERT, WHITE SUMMER, YAZ). Подобран ближайший продукт той же системы — подтвердите код у поставщика.',
    assumed: 'Соответствие выбрано по косвенным признакам и требует проверки по этикетке до заказа.'
  };

  const COLOR_HELP = {
    white: 'Непрозрачные белые краски и грунты.',
    transparent: 'Лаки, порозаполнители и разбавитель — без пигмента.',
    tinted: 'База под колеровку пастами ColorWood, а не готовый белый цвет.',
    component: 'Отвердители (компонент B): добавляются к основе перед нанесением.'
  };

  function renderLegend() {
    const groupItems = GROUPS.map(function (g) {
      return '<li class="legend-item">' +
        '<span class="legend-group-dot" style="--dot:' + esc(g.color) + '" aria-hidden="true"></span>' +
        '<div class="legend-item__body"><div class="legend-item__title">' + esc(g.label) + '</div><div class="legend-item__text">' + esc(g.text) + '</div></div>' +
      '</li>';
    }).join('');

    const statusItems = ['exact', 'closest', 'assumed'].map(function (key) {
      const m = MATCH_LABELS[key];
      return '<li class="legend-item">' +
        '<div class="legend-item__body"><div class="legend-item__title"><span class="badge ' + esc(m.class) + '">' + esc(m.label) + '</span></div><div class="legend-item__text">' + esc(STATUS_HELP[key]) + '</div></div>' +
      '</li>';
    }).join('');

    const colorItems = ['white', 'transparent', 'tinted', 'component'].map(function (key) {
      const c = COLOR_LABELS[key];
      return '<li class="legend-item">' +
        swatchHtml(key, true) +
        '<div class="legend-item__body"><div class="legend-item__title">' + esc(c.label) + '</div><div class="legend-item__text">' + esc(COLOR_HELP[key]) + '</div></div>' +
      '</li>';
    }).join('');

    const abbrItems = INVOICE_ABBREVIATIONS.map(function (a) {
      return '<div class="abbr__row"><dt>' + esc(a.term) + '</dt><dd>' + esc(a.meaning) + '</dd></div>';
    }).join('');

    legendGrid.innerHTML = '<div class="legend-grid">' +
      '<div class="legend-card"><h3>Серии продуктов</h3><p class="legend-card__sub">Три группы, по которым продукты распределены в каталоге и фильтре.</p><ul class="legend-list">' + groupItems + '</ul></div>' +
      '<div class="legend-card"><h3>Статусы соответствия</h3><p class="legend-card__sub">Насколько строка заявки совпадает с каталогом.</p><ul class="legend-list">' + statusItems + '</ul></div>' +
      '<div class="legend-card"><h3>Цвет и тип продукта</h3><p class="legend-card__sub">Обозначения рядом с названием в таблицах и карточках.</p><ul class="legend-list">' + colorItems + '</ul></div>' +
      '<div class="legend-card legend-card--abbr"><h3>Сокращения в заявке</h3><p class="legend-card__sub">Как читать исходные наименования строк — турецкие и английские пометки поставщика.</p><dl class="abbr">' + abbrItems + '</dl></div>' +
    '</div>';
  }

  function reviewClass(tag) {
    if (tag === 'Требует подтверждения') return 'red';
    if (tag === 'Ближайшее соответствие') return 'gold';
    if (tag === 'Нет данных в каталоге' || tag === 'Нет в каталоге отдельно') return 'violet';
    return 'amber';
  }

  function renderReview() {
    const cards = REVIEW_NOTES.map(function (n) {
      return '<div class="review-card review-card--' + reviewClass(n.tag) + '">' +
        '<span class="review-card__tag">' + esc(n.tag) + '</span>' +
        '<div class="review-card__title">' + esc(n.title) + '</div>' +
        '<p class="review-card__text">' + esc(n.text) + '</p>' +
      '</div>';
    }).join('');

    reviewBlock.innerHTML = '<div class="review-block" id="review">' +
      '<div class="review-block__head">' +
        '<span class="kicker">Перед заказом</span>' +
        '<h3>Что проверить</h3>' +
        '<p>Опечатки и пробелы каталога, неоднозначные строки заявки и расхождение в итогах — коротко о том, что стоит уточнить у поставщика до оформления заказа.</p>' +
      '</div>' +
      '<div class="review-grid">' + cards + '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------------
     Карточка продукта: разметка
     ------------------------------------------------------------------------ */

  function sectionBlock(title, inner) {
    return '<section class="m-section"><h3 class="m-section__title">' + esc(title) + '</h3>' + inner + '</section>';
  }

  function dlRowsHtml(rows) {
    return '<dl class="m-specs">' + rows.map(function (r) {
      return '<div class="m-specs__row"><dt>' + esc(r.label) + '</dt><dd>' + esc(r.value) + '</dd></div>';
    }).join('') + '</dl>';
  }

  function mixingCardHtml(p) {
    const head = '<div class="side-card__head"><span class="side-card__kicker">Рецептура</span><div class="side-card__title">Смешение и пропорции</div></div>';

    if (!p.mixing) {
      const text = p.noTds
        ? 'Каталог не приводит пропорцию смешения и жизнеспособность смеси для этой позиции. Запросите TDS у поставщика.'
        : 'PT 607 не является самостоятельным покрытием: он добавляется в краски, лаки и порозаполнители SUPER. Дозировка зависит от продукта — она указана в разделе «С чем используется» ниже.';
      return '<div class="side-card">' + head + '<div class="mix-empty">' + esc(text) + '</div></div>';
    }

    const parts = p.mixing.parts.map(function (part) {
      /* «Это продукт» — только та строка рецептуры, которая обозначает сам открытый продукт:
         у отвердителей она задана полем highlight, у покрытий это основа (компонент A).
         Разбавители вроде PT 407 или NT 405, которых нет среди 26 позиций, помечать так нельзя. */
      const isSelf = !part.productId && (p.mixing.highlight ? part.code === p.mixing.highlight : part.role.indexOf('Основа') === 0);
      const linked = part.productId && byId.has(part.productId);
      const inner = '<span class="mix-part__num">' + esc(part.parts) + '</span>' +
        '<span class="mix-part__body">' +
          '<span class="mix-part__title"><span class="mix-part__code">' + esc(part.code) + '</span>' + (isSelf ? '<span class="mix-part__tag">Это продукт</span>' : '') + '</span>' +
          '<span class="mix-part__name">' + esc(part.name) + '</span>' +
          '<span class="mix-part__role">' + esc(part.role) + '</span>' +
        '</span>' +
        (linked ? '<span class="mix-part__go">Открыть ' + icon('arrow-right') + '</span>' : '');
      if (linked) {
        return '<button type="button" class="mix-part mix-part--link" data-product-id="' + esc(part.productId) + '" aria-label="Открыть карточку ' + esc(part.code) + '">' + inner + '</button>';
      }
      return '<div class="mix-part' + (isSelf ? ' is-self' : '') + '">' + inner + '</div>';
    }).join('');

    const ratio = p.mixing.parts.map(function (part) { return part.parts; }).join(' : ');

    return '<div class="side-card">' + head +
      '<div class="mix__head"><span class="mix__ratio">' + esc(ratio) + '</span><span class="mix__basis">' + esc(p.mixing.basis) + '</span></div>' +
      '<div class="mix__parts">' + parts + '</div>' +
      (p.mixing.note ? '<p class="mix__note">' + esc(p.mixing.note) + '</p>' : '') +
    '</div>';
  }

  function catalogCardHtml(p) {
    const images = p.catalogPage.images;
    const mainPdf = p.catalogPage.pdf;

    const previews = images.map(function (img) {
      const printed = img - 2;
      const isTech = img !== mainPdf;
      const landscape = !!ROTATABLE_PAGES[img];
      const strong = isTech ? 'Сводная техническая таблица, стр. ' + printed : 'Каталог Filli Boya Wood Coatings, стр. ' + printed;
      const alt = (isTech ? 'Сводная техническая таблица' : 'Страница каталога') + ' Filli Boya Wood Coatings, стр. ' + printed + ' — ' + p.code;
      const label = 'Открыть страницу ' + printed + (isTech ? ' (техническая таблица)' : '') + ' каталога крупнее';
      return '<button type="button" class="page-prev' + (landscape ? ' page-prev--landscape' : '') + '" data-page="' + img + '" data-printed="' + printed + '" data-tech="' + (isTech ? '1' : '0') + '" data-product-id="' + esc(p.id) + '" aria-label="' + esc(label) + '">' +
          '<img src="' + pageImageSrc(img, landscape) + '" width="' + (landscape ? '2263' : '1600') + '" height="' + (landscape ? '1600' : '2263') + '" loading="lazy" alt="' + esc(alt) + '">' +
          '<span class="page-prev__zoom">' + icon('zoom') + 'Увеличить</span>' +
        '</button>' +
        '<p class="page-caption"><strong>' + esc(strong) + '</strong><span>PDF ' + img + '</span></p>';
    }).join('');

    return '<div class="side-card">' +
      '<div class="side-card__head"><span class="side-card__kicker">Источник</span><div class="side-card__title">Страница каталога</div></div>' +
      previews +
      '<a class="side-link" href="' + esc(pageOriginUrl(mainPdf)) + '" target="_blank" rel="noopener noreferrer">Оригинал страницы в каталоге ' + icon('external') + '</a>' +
    '</div>';
  }

  function invoiceCardHtml(p) {
    const rows = (p.invoicePositions || []).map(function (item) {
      return '<div class="side-invoice__row"><span>Позиция ' + esc(item.pos) + '</span><strong>' + esc(item.qty) + ' шт.</strong></div>';
    }).join('');
    const names = (p.invoiceNames || []).map(function (raw) {
      return '<div class="raw-line" style="margin-top:6px">' + esc(raw) + '</div>';
    }).join('');
    const m = MATCH_LABELS[p.match];

    return '<div class="side-card">' +
      '<div class="side-card__head"><span class="side-card__kicker">Заявка</span><div class="side-card__title">В заявке</div></div>' +
      '<div class="side-invoice">' + rows + '<div class="side-total"><span>Итого</span><strong>' + esc(p.invoiceQty) + ' шт.</strong></div></div>' +
      '<div class="side-subhead">Строки заявки</div>' +
      names +
      '<div class="side-subhead">Соответствие каталогу</div>' +
      '<div class="side-status"><span class="badge ' + esc(m.class) + '">' + esc(m.label) + '</span>' + (p.noTds ? '<span class="badge badge--notds">Нет ТТХ в каталоге</span>' : '') + '</div>' +
      '<p class="side-note">' + esc(p.matchNote) + '</p>' +
    '</div>';
  }

  function relatedCardHtml(p) {
    if (p.section === 'thinners') {
      const used = [];
      PRODUCTS.forEach(function (q) {
        if (q.section === 'hardeners' || !q.mixing || !q.mixing.parts) return;
        const parts = q.mixing.parts.filter(function (part) { return part.productId === p.id; });
        if (!parts.length) return;
        used.push({ q: q, dose: parts.map(function (part) { return part.parts; }).join(' / ') });
      });
      if (!used.length) return '';
      return '<div class="side-card">' +
        '<div class="side-card__head"><span class="side-card__kicker">Совместимость</span><div class="side-card__title">С чем используется</div></div>' +
        '<div class="usage">' + used.map(function (u) {
          return '<button type="button" class="usage-link" data-product-id="' + esc(u.q.id) + '">' +
            '<span class="usage-link__top"><span class="usage-link__code">' + esc(u.q.code) + '</span><span class="usage-link__dose">' + esc(u.dose) + ' ч.</span></span>' +
            '<span class="usage-link__name">' + esc(u.q.nameRu) + '</span>' +
          '</button>';
        }).join('') + '</div>' +
        '<p class="side-note" style="margin-top:10px">Указано количество частей PT 607 на 100 частей основы по объёму — по таблицам смешения каталога.</p>' +
      '</div>';
    }

    const rel = (p.related || []).map(function (id) { return byId.get(id); }).filter(Boolean);
    if (!rel.length) return '';
    return '<div class="side-card">' +
      '<div class="side-card__head"><span class="side-card__kicker">Связи</span><div class="side-card__title">Связанные продукты</div></div>' +
      '<div class="related">' + rel.map(function (r) {
        return '<button type="button" class="related-link" data-product-id="' + esc(r.id) + '">' +
          '<span class="related-link__main"><span class="related-link__code">' + esc(r.code) + '</span><span class="related-link__name">' + esc(r.nameRu) + '</span></span>' +
          icon('arrow-right') +
        '</button>';
      }).join('') + '</div>' +
    '</div>';
  }

  function productModalHtml(p) {
    const sec = sectionById.get(p.section);
    const sg = subgroupById.get(p.subgroup);
    const m = MATCH_LABELS[p.match];
    const style = '--m-color:' + sec.color + ';--m-soft:' + sec.soft;

    /* Предупреждения */
    let alerts = '';
    if (p.noTds) {
      alerts += '<div class="m-alert m-alert--violet">' +
        '<span class="m-alert__icon" aria-hidden="true">' + icon('info') + '</span>' +
        '<div><strong>Каталог не содержит ТТХ и пропорций</strong>Для этой позиции в каталоге есть только название, код и назначение. Время сушки, пропорции смешения и технические характеристики запросите в TDS у поставщика.</div>' +
      '</div>';
    }
    if (p.match !== 'exact') {
      alerts += '<div class="m-alert">' +
        '<span class="m-alert__icon" aria-hidden="true">' + icon('alert') + '</span>' +
        '<div><strong>' + esc(m.label) + '</strong>' + esc(p.matchNote) + '</div>' +
      '</div>';
    }

    /* Шапка */
    const heroBadges =
      '<span class="badge badge--plain">' + esc(p.group) + '</span>' +
      (p.match !== 'exact' ? '<span class="badge ' + esc(m.class) + '">' + esc(m.label) + '</span>' : '') +
      (p.noTds ? '<span class="badge badge--notds">Нет ТТХ в каталоге</span>' : '');

    const metaItems = [
      '<span class="m-meta__item">' + swatchHtml(p.colorType, true) + esc(p.colorLabel) + '</span>',
      '<span class="m-meta__item">' + esc(sec.num) + ' · ' + esc(sec.title) + '</span>',
      '<span class="m-meta__item">' + esc(sg ? sg.title : '') + '</span>',
      p.glossLabel ? '<span class="m-meta__item">' + esc(p.glossLabel) + '</span>' : '',
      '<span class="m-meta__item">Фасовка: ' + esc(p.packaging) + '</span>'
    ].join('');

    const hero =
      '<div class="m-hero" style="' + style + '">' +
        '<div class="m-hero__top"><span class="m-code">' + esc(p.code) + '</span><div class="m-hero__badges">' + heroBadges + '</div></div>' +
        '<h2 class="m-title" id="modalTitle">' + esc(p.nameRu) + '</h2>' +
        '<p class="m-lead">' + esc(p.summary) + '</p>' +
        '<div class="m-meta">' + metaItems + '</div>' +
      '</div>';

    /* Ключевые показатели */
    const metrics = '<div class="m-metrics">' + (p.keyMetrics || []).map(function (k) {
      return '<div class="metric">' +
        '<div class="metric__label">' + esc(k.label) + '</div>' +
        '<div class="metric__value">' + esc(k.value) + '</div>' +
        (k.sub ? '<div class="metric__sub">' + esc(k.sub) + '</div>' : '') +
      '</div>';
    }).join('') + '</div>';

    /* Основная колонка */
    let main = '';

    main += sectionBlock('Описание',
      '<p class="m-text">' + esc(p.description) + '</p>' +
      '<div class="m-usebox"><span class="m-usebox__label">Где применять</span><p>' + esc(p.use) + '</p></div>'
    );

    if (p.specs && p.specs.length) {
      const hasDry = p.specs.some(function (r) { return /сухой остаток/i.test(r.label); });
      const hasLife = p.specs.some(function (r) { return /жизнеспособность/i.test(r.label); });
      let note = '';
      if (hasDry && hasLife) {
        note = 'Сухой остаток — доля нелетучих веществ по массе; жизнеспособность — время, в течение которого готовая смесь остаётся пригодной к работе.';
      } else if (hasDry) {
        note = 'Сухой остаток — доля нелетучих веществ по массе.';
      } else if (hasLife) {
        note = 'Жизнеспособность — время, в течение которого готовая смесь остаётся пригодной к работе.';
      }
      main += sectionBlock('Технические характеристики', dlRowsHtml(p.specs) + (note ? '<p class="m-note">' + esc(note) + '</p>' : ''));
    }

    if ((p.appRows && p.appRows.length) || p.consumption) {
      main += sectionBlock('Нанесение и расход',
        (p.appRows && p.appRows.length ? dlRowsHtml(p.appRows) : '') +
        (p.consumption ? '<p class="m-note">' + esc(p.consumption) + '</p>' : '')
      );
    }

    if (p.dryingCards && p.dryingCards.length) {
      const cards = p.dryingCards.map(function (d) {
        return '<div class="dry-card">' +
          '<div class="dry-card__label">' + esc(d.label) + '</div>' +
          '<div class="dry-card__value">' + esc(d.value) + '</div>' +
          (d.note ? '<div class="dry-card__note">' + esc(d.note) + '</div>' : '') +
        '</div>';
      }).join('');
      main += sectionBlock('Сроки высыхания', '<div class="m-drying">' + cards + '</div><p class="m-note">Сроки приведены для температуры 22 °C; при других условиях они меняются.</p>');
    }

    if (p.notes && p.notes.length) {
      main += sectionBlock('Примечания', '<ul class="m-notes">' + p.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>');
    }

    const storageRows = [
      { label: 'Фасовка по каталогу / заявке', value: p.packaging || 'не указана' },
      { label: 'Условия хранения', value: p.storage || 'в каталоге не указано' }
    ];
    main += sectionBlock('Хранение и фасовка',
      dlRowsHtml(storageRows) +
      '<div class="side-subhead">Название в каталоге</div>' +
      '<div class="raw-line" lang="en">' + esc(p.nameEn) + '</div>'
    );

    main = '<div class="m-main">' + main + '</div>';

    /* Боковая колонка */
    const side = '<aside class="m-side" aria-label="Дополнительно о продукте">' +
      mixingCardHtml(p) +
      catalogCardHtml(p) +
      invoiceCardHtml(p) +
      relatedCardHtml(p) +
    '</aside>';

    return hero +
      '<div class="m-body" style="' + style + '">' +
        alerts +
        metrics +
        '<div class="m-grid">' + main + side + '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Карточка продукта: открытие, закрытие, история
     ------------------------------------------------------------------------ */

  let modalOpen = false;
  let currentProductId = null;
  let lastFocus = null;
  let lightboxOpen = false;
  let lightboxPage = null;
  let lightboxReturnFocus = null;

  function productIdFromHash() {
    const h = location.hash || '';
    if (h.indexOf('#product=') !== 0) return null;
    const raw = h.slice('#product='.length);
    if (!raw) return null;
    try { return decodeURIComponent(raw); } catch (err) { return raw; }
  }
  function hashForProduct(id) { return '#product=' + encodeURIComponent(id); }

  function isVisible(el) {
    return !!(el && el.getClientRects && el.getClientRects().length);
  }

  function renderModal(p) {
    const sec = sectionById.get(p.section);
    modalEyebrow.textContent = 'Карточка продукта · ' + sec.title;
    modalContent.innerHTML = productModalHtml(p);
    modalDialog.setAttribute('aria-labelledby', 'modalTitle');
  }

  function openProduct(id, opts) {
    const options = opts || {};
    const source = options.source || 'user';
    const p = byId.get(id);
    if (!p) return;

    const wasOpen = modalOpen;
    if (!wasOpen) {
      lastFocus = isVisible(document.activeElement) ? document.activeElement : null;
      modalOpen = true;
      modal.hidden = false;
      page.setAttribute('inert', '');
      document.body.classList.add('is-locked');
    }

    currentProductId = id;
    renderModal(p);

    if (source === 'user') {
      history.pushState({ modal: true, productId: id }, '', hashForProduct(id));
    } else if (source === 'related') {
      const prev = history.state;
      const direct = !!(prev && prev.direct);
      history.replaceState({ modal: true, productId: id, direct: direct }, '', hashForProduct(id));
    } else if (source === 'init') {
      history.replaceState({ modal: true, productId: id, direct: true }, '', hashForProduct(id));
    }
    /* source === 'history' — история уже изменена браузером, её не трогаем */

    document.title = p.code + ' — ' + p.nameRu + ' · Filli Boya';
    modalScroll.scrollTop = 0;

    if (!wasOpen) {
      modalDialog.focus({ preventScroll: true });
    } else if (source === 'related' || source === 'history') {
      modalDialog.focus({ preventScroll: true });
    }
  }

  function closeModalUI() {
    if (!modalOpen) return;
    if (lightboxOpen) closeLightbox();
    modalOpen = false;
    currentProductId = null;
    modal.hidden = true;
    modalContent.innerHTML = '';
    modal.removeAttribute('inert');
    page.removeAttribute('inert');
    if (!lightboxOpen) document.body.classList.remove('is-locked');
    document.title = baseTitle;
    const ret = lastFocus;
    lastFocus = null;
    if (isVisible(ret)) ret.focus({ preventScroll: true });
  }

  function requestCloseModal() {
    if (!modalOpen) return;
    const st = history.state;
    if (st && st.modal && !st.direct) {
      history.back();
    } else {
      if (productIdFromHash() !== null) {
        history.replaceState(null, '', location.pathname + location.search);
      }
      closeModalUI();
    }
  }

  function syncFromLocation() {
    const id = productIdFromHash();
    if (id) {
      if (!byId.has(id)) {
        if (modalOpen) closeModalUI();
        history.replaceState(null, '', location.pathname + location.search);
        return;
      }
      if (!modalOpen || id !== currentProductId) openProduct(id, { source: 'history' });
    } else if (modalOpen) {
      closeModalUI();
    }
  }

  /* ------------------------------------------------------------------------
     Просмотр страницы каталога (лайтбокс)
     ------------------------------------------------------------------------ */

  let lightboxRotated = false;

  function pageImageSrc(pageImg, rotated) {
    return rotated && ROTATABLE_PAGES[pageImg]
      ? 'assets/catalog/p' + pageImg + '-rot.jpg'
      : 'assets/catalog/p' + pageImg + '.jpg';
  }

  function syncLightboxRotate() {
    const canRotate = !!(lightboxPage && ROTATABLE_PAGES[lightboxPage]);
    lightboxRotate.hidden = !canRotate;
    lightboxRotateLabel.textContent = lightboxRotated ? 'Исходный вид' : 'Повернуть';
    lightboxRotate.setAttribute('aria-label', lightboxRotated ? 'Показать страницу как в исходном каталоге (повёрнутой)' : 'Повернуть страницу для чтения');
  }

  function toggleLightboxRotate() {
    if (!lightboxPage || !ROTATABLE_PAGES[lightboxPage]) return;
    lightboxRotated = !lightboxRotated;
    lightboxImg.src = pageImageSrc(lightboxPage, lightboxRotated);
    lightboxBody.classList.remove('is-zoomed');
    lightboxBody.scrollTop = 0;
    lightboxBody.scrollLeft = 0;
    lightboxHint.textContent = 'Клик по странице — увеличить · Esc — закрыть';
    syncLightboxRotate();
  }

  function openLightbox(pageImg, trigger) {
    const p = currentProductId ? byId.get(currentProductId) : null;
    const printed = pageImg - 2;
    const isTech = p && p.catalogPage && p.catalogPage.pdf !== pageImg;

    if (!lightboxOpen) {
      lightboxReturnFocus = trigger || document.activeElement;
      lightboxOpen = true;
      lightbox.hidden = false;
      if (modalOpen) modal.setAttribute('inert', '');
      document.body.classList.add('is-locked');
    }
    lightboxPage = pageImg;
    lightboxRotated = !!ROTATABLE_PAGES[pageImg];
    syncLightboxRotate();

    lightboxImg.src = pageImageSrc(pageImg, lightboxRotated);
    lightboxImg.alt = (isTech ? 'Сводная техническая таблица' : 'Страница каталога') + ' Filli Boya Wood Coatings, стр. ' + printed + (p ? ' — ' + p.code : '');
    lightboxCaption.textContent = 'Filli Boya Wood Coatings — ' + (isTech ? 'техническая таблица, ' : '') + 'стр. ' + printed + ' (PDF ' + pageImg + ')' + (p ? ' · ' + p.code : '');
    lightboxOriginal.href = pageOriginUrl(pageImg);
    lightboxOriginal.setAttribute('aria-label', 'Открыть оригинал страницы ' + printed + ' в новом окне');

    lightboxBody.classList.remove('is-zoomed');
    lightboxBody.scrollTop = 0;
    lightboxBody.scrollLeft = 0;
    lightboxHint.textContent = 'Клик по странице — увеличить · Esc — закрыть';
    lightboxDialog.focus({ preventScroll: true });
    void lightboxPage;
  }

  function toggleLightboxZoom() {
    const zoomed = lightboxBody.classList.toggle('is-zoomed');
    if (zoomed) {
      lightboxHint.textContent = 'Клик по странице — уменьшить · Esc — закрыть';
      lightboxBody.scrollLeft = Math.max(0, (lightboxImg.clientWidth - lightboxBody.clientWidth) / 2);
    } else {
      lightboxHint.textContent = 'Клик по странице — увеличить · Esc — закрыть';
      lightboxBody.scrollLeft = 0;
    }
  }

  function closeLightbox() {
    if (!lightboxOpen) return;
    lightboxOpen = false;
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    lightboxImg.alt = '';
    if (modalOpen) modal.removeAttribute('inert');
    if (!modalOpen) document.body.classList.remove('is-locked');
    const ret = lightboxReturnFocus;
    lightboxReturnFocus = null;
    if (isVisible(ret)) ret.focus({ preventScroll: true });
    else if (modalOpen) modalDialog.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------------
     Клавиатура и фокус
     ------------------------------------------------------------------------ */

  function trapTab(event, layer) {
    const focusables = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', layer).filter(function (el) {
      return !el.disabled && !el.hidden && isVisible(el) && !el.closest('[inert]');
    });
    if (!focusables.length) {
      event.preventDefault();
      layer.focus();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || active === layer || !layer.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !layer.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (lightboxOpen) { event.preventDefault(); closeLightbox(); return; }
      if (modalOpen) { event.preventDefault(); requestCloseModal(); return; }
    }
    if (event.key === 'Tab') {
      if (lightboxOpen) { trapTab(event, lightboxDialog); return; }
      if (modalOpen) { trapTab(event, modalDialog); return; }
    }
    if (!modalOpen && !lightboxOpen) {
      const key = event.key.toLowerCase();
      const target = event.target;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
      if ((event.key === '/' && !typing) || ((event.metaKey || event.ctrlKey) && key === 'k')) {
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
    applyFiltersUI();
  });
  searchClear.addEventListener('click', function () {
    state.query = '';
    searchInput.value = '';
    applyFiltersUI();
    searchInput.focus();
  });

  /* Фильтры */
  groupChips.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-group]');
    if (!btn) return;
    state.group = btn.getAttribute('data-group');
    applyFiltersUI();
  });
  typeChips.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-type]');
    if (!btn) return;
    state.type = btn.getAttribute('data-type');
    applyFiltersUI();
  });
  flaggedToggle.addEventListener('change', function () {
    state.flaggedOnly = flaggedToggle.checked;
    applyFiltersUI();
  });
  resetBtn.addEventListener('click', resetFilters);

  /* Сброс из пустого состояния */
  catalog.addEventListener('click', function (event) {
    if (event.target.closest('[data-reset-filters]')) {
      resetFilters();
      return;
    }
    const row = event.target.closest('[data-product-id]');
    if (row) openProduct(row.getAttribute('data-product-id'), { source: 'user' });
  });

  /* Быстрые ссылки на разделы */
  secnav.addEventListener('click', function (event) {
    const link = event.target.closest('[data-scroll-target]');
    if (!link) return;
    event.preventDefault();
    const target = document.getElementById(link.getAttribute('data-scroll-target'));
    if (target) {
      scrollToElement(target);
    } else {
      scrollToElement(catalog);
    }
  });

  /* Сверка с заявкой */
  invControls.addEventListener('click', function (event) {
    const btn = event.target.closest('[data-inv-status]');
    if (!btn) return;
    state.invStatus = btn.getAttribute('data-inv-status');
    renderInvoiceTable();
  });
  invTableWrap.addEventListener('click', function (event) {
    const holder = event.target.closest('[data-product-id]');
    if (!holder) return;
    openProduct(holder.getAttribute('data-product-id'), { source: 'user' });
  });

  /* Карточка продукта */
  modalClose.addEventListener('click', requestCloseModal);
  modal.addEventListener('click', function (event) {
    if (event.target.closest('[data-modal-close]')) {
      requestCloseModal();
    }
  });
  modalContent.addEventListener('click', function (event) {
    const pageBtn = event.target.closest('[data-page]');
    if (pageBtn) {
      openLightbox(parseInt(pageBtn.getAttribute('data-page'), 10), pageBtn);
      return;
    }
    const link = event.target.closest('[data-product-id]');
    if (link) {
      const id = link.getAttribute('data-product-id');
      if (id !== currentProductId && byId.has(id)) openProduct(id, { source: 'related' });
    }
  });

  /* Лайтбокс */
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxRotate.addEventListener('click', toggleLightboxRotate);
  lightbox.addEventListener('click', function (event) {
    if (event.target.closest('[data-lightbox-close]')) closeLightbox();
  });
  lightboxImg.addEventListener('click', toggleLightboxZoom);

  /* История */
  window.addEventListener('popstate', syncFromLocation);
  window.addEventListener('hashchange', syncFromLocation);

  /* Высота липкой панели → отступ для якорей */
  function syncToolbarHeight() {
    if (!toolbar) return;
    document.documentElement.style.setProperty('--toolbar-h', stickyToolbarHeight() + 'px');
  }
  if ('ResizeObserver' in window && toolbar) {
    new ResizeObserver(syncToolbarHeight).observe(toolbar);
  }
  window.addEventListener('resize', syncToolbarHeight);

  /* ------------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------------ */

  renderHeroStats();
  renderGroupChips();
  renderTypeChips();
  renderSecnav();
  renderInvoiceStatic();
  renderInvoiceTable();
  renderLegend();
  renderReview();
  applyFiltersUI();
  syncToolbarHeight();

  const initialId = productIdFromHash();
  if (initialId) {
    if (byId.has(initialId)) {
      openProduct(initialId, { source: 'init' });
    } else {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }
})();
