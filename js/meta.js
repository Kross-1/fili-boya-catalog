/* Filli Boya Wood Coatings — метаданные, разделы и подписи. */

const SOURCE = {
  catalogUrl: 'https://nipponpaint-industrialgroup.com/brochures/filli-wood-coatings/index.html',
  catalogTitle: 'Filli Boya Wood Coatings — Product Catalogue (130 стр.)',
  invoiceNote: '30 строк из фотографии заявки; оборудование, стенды, этикетки и колерный автомат в обзор не включены.'
};

const META = {
  productCount: 26,
  sectionCount: 6,
  invoiceLineCount: 30,
  invoiceQtyByLines: 1092,
  invoiceQtyDocument: 1090,
  groups: [
    { id: 'SUPER', label: 'SUPER', count: 14, color: '#d7192d' },
    { id: 'FINE', label: 'FINE', count: 10, color: '#4f9a2f' },
    { id: 'ColorWood', label: 'ColorWood', count: 2, color: '#b47b00' }
  ]
};

const SECTIONS = [
  {
    id: 'paints',
    num: '01',
    title: 'Краски',
    tag: 'Непрозрачные финишные покрытия',
    lead: 'Дают цвет и защиту поверхности. В заявке — белые полиуретановые краски SUPER и FINE, а также колеруемая база ColorWood. Внутри раздела продукты разделены по сериям и типу цвета.',
    color: '#c62828',
    soft: '#fbeaec',
    subgroups: [
      { id: 'paints-super', title: 'Белые · Полиуретановые краски SUPER', hint: 'Двухкомпонентные краски 2+1, глянец Matt-10 и Matt-25, фасовка 12 кг' },
      { id: 'paints-fine', title: 'Белые · Полиуретановые краски FINE', hint: 'Двухкомпонентные краски 2+1, глянец Matt-10, Matt-25 и Matt-40, фасовка 12 кг' },
      { id: 'paints-cw', title: 'Колеруемые базы · ColorWood', hint: 'Это не готовый белый цвет: база колеруется пастами ColorWood. В заявке указана BASE-3 без кода цвета' }
    ]
  },
  {
    id: 'varnishes',
    num: '02',
    title: 'Лаки',
    tag: 'Прозрачные защитные покрытия',
    lead: 'Прозрачные финишные лаки сохраняют видимый рисунок дерева и защищают его от царапин, воды и бытовой химии. В заявке — матовые полиуретановые и акриловые лаки SUPER.',
    color: '#1d5d8f',
    soft: '#e8f1f8',
    subgroups: [
      { id: 'varnishes-pu', title: 'Прозрачные · Полиуретановые лаки SUPER', hint: 'Двухкомпонентные матовые лаки 2+1 Anti-Scratch, глянец Matt-25 и Matt-40' },
      { id: 'varnishes-acrylic', title: 'Прозрачные · Акриловые лаки SUPER', hint: 'Двухкомпонентные матовые лаки 10+1 Smooth, глянец Matt-10 и Matt-25' }
    ]
  },
  {
    id: 'primers',
    num: '03',
    title: 'Грунты',
    tag: 'Белые · Подготовка под краску',
    lead: 'Выравнивают и укрывают поверхность, обеспечивают адгезию финишной краски. В заявке — два белых полиуретановых грунта FINE: экономичный One Star и стандартный 3+1.',
    color: '#a86512',
    soft: '#fbf1e3',
    subgroups: [
      { id: 'primers-fine', title: 'Белые · Полиуретановые грунты FINE', hint: 'Двухкомпонентные грунты 3+1 под финишные краски, фасовка 18 кг' }
    ]
  },
  {
    id: 'sealers',
    num: '04',
    title: 'Порозаполнители',
    tag: 'Прозрачные · Грунт-лаки',
    lead: 'В заявке они обозначены как DOLGU VER — это порозаполнители. Прозрачные составы заполняют поры древесины, быстро шлифуются и готовят поверхность под финишный лак.',
    color: '#2b7465',
    soft: '#e6f3ef',
    subgroups: [
      { id: 'sealers-super', title: 'Прозрачные · SUPER Full Fill 2+1', hint: 'Высоконаполненный порозаполнитель под лаки, фасовка 12 кг' },
      { id: 'sealers-fine', title: 'Прозрачные · FINE Express', hint: 'Быстросохнущий порозаполнитель под лаки, фасовка 12 кг' }
    ]
  },
  {
    id: 'hardeners',
    num: '05',
    title: 'Отвердители',
    tag: 'Компонент B · Вторая часть двухкомпонентных систем',
    lead: 'В заявке обозначены как SERT или HARD. Добавляются к основе в строгой пропорции; без отвердителя двухкомпонентные краски, лаки, грунты и порозаполнители не набирают прочность. В таблице — для какой системы предназначен каждый.',
    color: '#5a4a8a',
    soft: '#efecf8',
    subgroups: [
      { id: 'hardeners-super-paint', title: 'Для полиуретановых красок SUPER', hint: 'PH 604 — для Sharp, PH 611 — для Smooth' },
      { id: 'hardeners-super-varnish', title: 'Для лаков SUPER', hint: 'PH 609 — для полиуретанового Anti-Scratch, AH 619 — для акрилового Smooth' },
      { id: 'hardeners-fine', title: 'Для красок, грунтов и порозаполнителя FINE', hint: 'PH 425 — для краски, PH 412 и PH 417 — для грунтов, PH 419 — для Express' },
      { id: 'hardeners-other', title: 'Для порозаполнителя SUPER и системы ColorWood', hint: 'PH 601 — для Full Fill, PH 634 — для колеруемых баз ColorWood PU' }
    ]
  },
  {
    id: 'thinners',
    num: '06',
    title: 'Разбавители',
    tag: 'Прозрачные жидкости · Регулировка вязкости',
    lead: 'Добавляются в готовую смесь для рабочей вязкости и хорошего растекания. Дозировка индивидуальна для каждого продукта и указана в его карточке.',
    color: '#2c6870',
    soft: '#e6f2f3',
    subgroups: [
      { id: 'thinners-super', title: 'Для полиуретановых систем SUPER', hint: 'PT 607 — штатный разбавитель красок и лаков SUPER, фасовка 12 кг' }
    ]
  }
];

const MATCH_LABELS = {
  exact: { label: 'Точное соответствие', class: 'badge--exact' },
  closest: { label: 'Ближайшее соответствие', class: 'badge--closest' },
  assumed: { label: 'Требует подтверждения', class: 'badge--assumed' }
};

const COLOR_LABELS = {
  white: { label: 'Белый', class: 'color-chip--white' },
  transparent: { label: 'Прозрачный', class: 'color-chip--transparent' },
  tinted: { label: 'Колеруемая база', class: 'color-chip--tinted' },
  component: { label: 'Компонент B', class: 'color-chip--component' }
};

const INVOICE_ABBREVIATIONS = [
  { term: 'FS', meaning: 'Filli Super — серия SUPER' },
  { term: 'FF', meaning: 'Filli Fine — серия FINE' },
  { term: 'SERT · HARD', meaning: 'отвердитель (компонент B); SERT — от турецкого sertleştirici' },
  { term: 'BY · BEYAZ · WHITE', meaning: 'белый цвет; если пометки нет — лак, порозаполнитель или колеруемая база' },
  { term: 'VARN', meaning: 'лак (от турецкого vernik)' },
  { term: 'DOLGU VER', meaning: 'порозаполнитель, грунт-лак; в заявке — «долгу вер»' },
  { term: 'MATT-10 / 25 / 40', meaning: 'степень матовости: чем меньше число, тем матовее поверхность' },
  { term: 'ONE STAR', meaning: 'экономичная серия грунта FINE: PP 402 и отвердитель PH 412' },
  { term: 'SMOOTH · SHARP', meaning: 'линейки красок SUPER: Smooth — для PL 611, Sharp — для PL 604' },
  { term: 'FULL FILL · EXPRESS', meaning: 'порозаполнители: SUPER Full Fill (PF 601) и FINE Express (PF 409)' },
  { term: 'EXPERT · EXP.', meaning: 'обозначение из заявки; отдельной серии Expert в каталоге нет — см. ближайшие соответствия' }
];

const REVIEW_NOTES = [
  {
    tag: 'Опечатка каталога',
    title: 'AV 619.XX, стр. 27 (PDF 29)',
    text: 'В таблице смешения напечатаны компоненты от другой системы — 2+1 Real. Для акрилового лака верна пропорция 10+1; по сводной технической таблице (стр. 123, PDF 125) разведение составляет 20–25% по массе. В карточках AV 619.10 и AV 619.25 указана корректная пропорция.'
  },
  {
    tag: 'Опечатка каталога',
    title: 'PF 409, стр. 68 (PDF 70)',
    text: 'В первой строке таблицы смешения указан компонент «(PH 407)». По шапке карточки основа — PF 409; в карточках PF 409 и PH 419 используется правильная основа.'
  },
  {
    tag: 'Опечатка каталога',
    title: 'PL 425.XX, стр. 78 (PDF 80)',
    text: 'В таблице смешения название краски напечатано как «Matt-45-25-10». Код PL 425.XX при этом указан верно: это матовая краска FINE 2+1 со степенями Matt-5, 10, 25 и 40.'
  },
  {
    tag: 'Нет данных в каталоге',
    title: 'База ColorWood и отвердитель PH 634',
    text: 'Для FS CW PU MATT-10 BASE-3 (PZ 603.10) и отвердителя PH 634 каталог приводит только названия, коды и назначение. Технические характеристики, время сушки и пропорцию смешения нужно запросить у поставщика.'
  },
  {
    tag: 'Требует подтверждения',
    title: 'PH 417 для строки «FF PU PRIMER HARD. 6KG»',
    text: 'В строке заявки нет пометки One Star. Предполагаем отвердитель PH 417 для грунта PP 407, так как для One Star отдельно указан PH 412. Сверьте код на этикетке до заказа.'
  },
  {
    tag: 'Ближайшее соответствие',
    title: '«EXPERT WHITE» и «WHITE SUMMER»',
    text: 'В каталоге нет отдельных продуктов с такими названиями. Для красок FINE 2+1 подобраны PL 425.10, PL 425.25, PL 425.40 и отвердитель PH 425; для грунта «WHITE SUMMER» — PP 407. Подтвердите коды у поставщика.'
  },
  {
    tag: 'Нет в каталоге отдельно',
    title: 'Пометка «YAZ» у отвердителя PH 419',
    text: 'В заявке указано «FF PU DOLGU VER SERT OZEL YAZ 6KG». Сезонные варианты отвердителей в каталоге не описаны, поэтому подобран штатный PH 419 для порозаполнителя PF 409 Express.'
  },
  {
    tag: 'Расхождение в итогах',
    title: 'Сумма строк — 1092, в документе — 1090',
    text: 'При сложении количеств по 30 строкам заявки получается 1092 единицы, а в итоге документа указано 1090. Разница — 2 единицы; проверьте её по оригиналу заявки.'
  }
];
