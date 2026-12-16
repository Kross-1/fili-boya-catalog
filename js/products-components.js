/* Отвердители и разбавитель. */

PRODUCTS.push(
  {
    id: 'ph-604',
    section: 'hardeners',
    subgroup: 'hardeners-super-paint',
    group: 'SUPER',
    code: 'PH 604',
    nameRu: 'Отвердитель PH 604 для краски SUPER Sharp 2+1',
    nameEn: 'Hardener for SUPER Polyurethane Matt Paint 2+1 Sharp (PL 604.XX)',
    invoiceNames: ['FS PU MAT BY SERT 2+1 SHARP 6KG'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '6 кг',
    invoiceQty: 48,
    invoicePositions: [{ pos: 1, qty: 10 }, { pos: 5, qty: 38 }],
    match: 'exact',
    matchNote: '«SERT» в заявке — отвердитель (sertleştirici). «BY» — белый; строка «FS PU MAT BY SERT 2+1 SHARP» означает отвердитель для белой краски SUPER Sharp 2+1.',
    catalogPage: { pdf: 51, printed: 49, images: [51] },
    forShort: 'Краска SUPER Sharp 2+1 (PL 604.10)',
    ratioShort: '100 : 70 : 20–25',
    summary: 'Компонент B (отвердитель) для двухкомпонентной белой краски SUPER Sharp 2+1 (PL 604.XX). Добавляется в основу перед нанесением.',
    description: 'Отвердитель для полиуретановой матовой краски SUPER Sharp 2+1. В заявке обозначен словом SERT (сокращение от турецкого sertleştirici — «отвердитель»). Без него краска PL 604.XX не набирает прочность и не образует полноценную полиуретановую плёнку.',
    use: 'Компонент B для краски SUPER Sharp 2+1 (PL 604.XX). В заявке используется с белой краской PL 604.10 Matt-10.',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'PL 604.XX', sub: 'краска SUPER Sharp 2+1' },
      { label: 'Пропорция', value: '100 : 70 : 20–25', sub: 'краска : PH 604 : PT 607' },
      { label: 'В заявке', value: '48 шт.', sub: '2 строки, фасовка 6 кг' },
      { label: 'Тип компонента', value: 'Компонент B', sub: 'отвердитель' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по объёму',
      highlight: 'PH 604',
      parts: [
        { code: 'PL 604.XX', name: 'Краска SUPER Sharp 2+1', parts: '100', role: 'Основа (компонент A)', productId: 'pl-604-10' },
        { code: 'PH 604', name: 'Отвердитель SUPER Sharp 2+1', parts: '70', role: 'Отвердитель (компонент B)' },
        { code: 'PT 607', name: 'Разбавитель SUPER полиуретановый', parts: '20–25', role: 'Разбавитель', productId: 'pt-607' }
      ],
      note: 'На 100 объёмных частей краски PL 604.XX нужно 70 частей отвердителя PH 604 и 20–25 частей разбавителя PT 607. Отвердитель PH 604 — это отдельный компонент, он не взаимозаменяем с PH 611 (для Smooth) и PH 425 (для FINE).'
    },
    notes: [
      'В заявке встречается двумя строками: 10 шт. и 38 шт., итого 48 шт. по 6 кг.',
      'Отдельной технической карточки отвердителя в каталоге нет: каталог приводит только код компонента B и пропорцию в карточке краски PL 604.XX.'
    ],
    related: ['pl-604-10', 'pt-607']
  },

  {
    id: 'ph-611',
    section: 'hardeners',
    subgroup: 'hardeners-super-paint',
    group: 'SUPER',
    code: 'PH 611',
    nameRu: 'Отвердитель PH 611 для краски SUPER Smooth 2+1',
    nameEn: 'Hardener for SUPER Polyurethane Matt Paint 2+1 Smooth (PL 611.XX)',
    invoiceNames: ['FS PU MAT BY SERT 2+1 SMOOTH 6KG'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '6 кг',
    invoiceQty: 60,
    invoicePositions: [{ pos: 17, qty: 30 }, { pos: 23, qty: 30 }],
    match: 'exact',
    matchNote: '«SERT» — отвердитель. Строка «FS PU MAT BY SERT 2+1 SMOOTH 6KG» означает отвердитель для белой краски SUPER Smooth 2+1.',
    catalogPage: { pdf: 49, printed: 47, images: [49] },
    forShort: 'Краска SUPER Smooth 2+1 (PL 611.10 / PL 611.25)',
    ratioShort: '100 : 70 : 14–21',
    summary: 'Компонент B (отвердитель) для полиуретановой матовой краски SUPER Smooth 2+1 (PL 611.XX). Подходит для обеих степеней матовости из заявки — Matt-10 и Matt-25.',
    description: 'Отвердитель для полиуретановой матовой краски SUPER Smooth 2+1. В заявке обозначен как SERT. Добавляется в основу PL 611.XX в пропорции 70 объёмных частей на 100 частей краски.',
    use: 'Компонент B для краски SUPER Smooth 2+1 (PL 611.XX). В заявке используется с белыми красками PL 611.10 (Matt-10) и PL 611.25 (Matt-25).',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'PL 611.XX', sub: 'краска SUPER Smooth 2+1' },
      { label: 'Пропорция', value: '100 : 70 : 14–21', sub: 'краска : PH 611 : PT 607' },
      { label: 'В заявке', value: '60 шт.', sub: '2 строки, фасовка 6 кг' },
      { label: 'Тип компонента', value: 'Компонент B', sub: 'отвердитель' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по объёму',
      highlight: 'PH 611',
      parts: [
        { code: 'PL 611.XX', name: 'Краска SUPER Smooth 2+1', parts: '100', role: 'Основа (компонент A)', productId: 'pl-611-10' },
        { code: 'PH 611', name: 'Отвердитель SUPER Smooth 2+1', parts: '70', role: 'Отвердитель (компонент B)' },
        { code: 'PT 607', name: 'Разбавитель SUPER полиуретановый', parts: '14–21', role: 'Разбавитель', productId: 'pt-607' }
      ],
      note: 'На 100 объёмных частей краски PL 611.XX нужно 70 частей отвердителя PH 611 и 14–21 часть разбавителя PT 607. Один отвердитель подходит для всех степеней матовости PL 611.XX (05/10/25/40).'
    },
    notes: [
      'В заявке — две строки по 30 шт., итого 60 шт. по 6 кг.',
      'Не путать с PH 604 (для краски Sharp) и PH 425 (для краски FINE).'
    ],
    related: ['pl-611-10', 'pl-611-25', 'pt-607']
  },

  {
    id: 'ph-609',
    section: 'hardeners',
    subgroup: 'hardeners-super-varnish',
    group: 'SUPER',
    code: 'PH 609',
    nameRu: 'Отвердитель PH 609 для лака SUPER Anti-Scratch 2+1',
    nameEn: 'Hardener for SUPER Polyurethane Matt Varnish 2+1 Anti-Scratch (PV 609.XX)',
    invoiceNames: ['FS PU MATT-40-25-10 VARN HARD. 3KG'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '3 кг (по заявке)',
    invoiceQty: 40,
    invoicePositions: [{ pos: 7, qty: 40 }],
    match: 'exact',
    matchNote: '«VARN HARD.» — отвердитель для лака. В заявке указан один отвердитель на степени Matt-40 / 25 / 10, что соответствует системе PV 609.XX с общим компонентом B PH 609.',
    catalogPage: { pdf: 36, printed: 34, images: [36] },
    forShort: 'Лак SUPER Anti-Scratch 2+1 (PV 609.25 / PV 609.40)',
    ratioShort: '100 : 50 : 60',
    summary: 'Компонент B (отвердитель) для полиуретанового матового лака SUPER Anti-Scratch 2+1 (PV 609.XX). Один и тот же отвердитель используется для всех степеней матовости лака.',
    description: 'Отвердитель для полиуретанового матового лака SUPER Anti-Scratch 2+1. Добавляется в лак PV 609.XX в пропорции 50 объёмных частей на 100 частей лака.',
    use: 'Компонент B для полиуретанового лака SUPER Anti-Scratch 2+1 (PV 609.XX). В заявке используется с лаками PV 609.25 (Matt-25) и PV 609.40 (Matt-40).',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'PV 609.XX', sub: 'лак SUPER Anti-Scratch 2+1' },
      { label: 'Пропорция', value: '100 : 50 : 60', sub: 'лак : PH 609 : PT 607' },
      { label: 'В заявке', value: '40 шт.', sub: 'фасовка 3 кг по заявке' },
      { label: 'Тип компонента', value: 'Компонент B', sub: 'отвердитель' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по объёму',
      highlight: 'PH 609',
      parts: [
        { code: 'PV 609.XX', name: 'Лак SUPER Anti-Scratch 2+1', parts: '100', role: 'Основа (компонент A)', productId: 'pv-609-25' },
        { code: 'PH 609', name: 'Отвердитель для лака SUPER', parts: '50', role: 'Отвердитель (компонент B)' },
        { code: 'PT 607', name: 'Разбавитель SUPER полиуретановый', parts: '60', role: 'Разбавитель', productId: 'pt-607' }
      ],
      note: 'На 100 объёмных частей лака PV 609.XX нужно 50 частей отвердителя PH 609 и 60 частей разбавителя PT 607. Один отвердитель PH 609 подходит для всех степеней матовости PV 609.XX.'
    },
    notes: [
      'В заявке фасовка указана как 3 кг, 40 шт. Каталог не приводит фасовку отвердителя. По пропорции 100 : 50 : 60 (объём) проверьте, что объёма банки хватает: на 12 кг лака (≈12,2 л) требуется ≈6,1 л отвердителя.',
      'Не путать с AH 619 — отвердителем для акрилового лака AV 619.XX.'
    ],
    related: ['pv-609-25', 'pv-609-40', 'pt-607']
  },

  {
    id: 'ah-619',
    section: 'hardeners',
    subgroup: 'hardeners-super-varnish',
    group: 'SUPER',
    code: 'AH 619',
    nameRu: 'Отвердитель AH 619 для акрилового лака SUPER Smooth 10+1',
    nameEn: 'Hardener for SUPER Acrylic Matt Varnish 10+1 Smooth (AV 619.XX)',
    invoiceNames: ['FS ACRY. MATT VARN.10+1SMOOTH HARD.1.5KG'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '1,5 кг',
    invoiceQty: 28,
    invoicePositions: [{ pos: 20, qty: 28 }],
    match: 'exact',
    matchNote: '«FS ACRY. MATT VARN. 10+1 SMOOTH HARD.» — отвердитель для акрилового лака AV 619.XX. Совпадает с кодом компонента B AH 619 в каталоге.',
    catalogPage: { pdf: 29, printed: 27, images: [29, 125] },
    forShort: 'Лак акриловый SUPER Smooth 10+1 (AV 619.10 / AV 619.25)',
    ratioShort: '100 : 10 (10+1)',
    summary: 'Компонент B (отвердитель) для акрилового матового лака SUPER Smooth 10+1 (AV 619.XX). Пропорция 10+1: 100 частей лака на 10 частей отвердителя.',
    description: 'Отвердитель для двухкомпонентного акрилового матового лака SUPER Smooth 10+1. Добавляется в лак AV 619.XX в пропорции 10+1 (100 частей лака : 10 частей отвердителя).',
    use: 'Компонент B для акрилового лака SUPER Smooth 10+1 (AV 619.XX). В заявке используется с лаками AV 619.10 (Matt-10) и AV 619.25 (Matt-25).',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'AV 619.XX', sub: 'лак акриловый SUPER Smooth 10+1' },
      { label: 'Пропорция', value: '10 + 1', sub: '100 : 10 по массе' },
      { label: 'В заявке', value: '28 шт.', sub: 'фасовка 1,5 кг' },
      { label: 'Тип компонента', value: 'Компонент B', sub: 'отвердитель' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по массе',
      highlight: 'AH 619',
      parts: [
        { code: 'AV 619.XX', name: 'Акриловый лак SUPER Smooth 10+1', parts: '100', role: 'Основа (компонент A)', productId: 'av-619-10' },
        { code: 'AH 619', name: 'Отвердитель для акрилового лака SUPER', parts: '10', role: 'Отвердитель (компонент B)' }
      ],
      note: 'Пропорция 10+1: на 100 частей лака AV 619.XX — 10 частей отвердителя AH 619 (по массе, техническая таблица каталога, стр. 123). Фасовка 1,5 кг соответствует банке лака 15 кг. В таблице на стр. 27 каталога опечатка — не используйте её для расчёта.'
    },
    notes: [
      'В заявке 28 банок по 1,5 кг — соответствует 28 банкам лака по 15 кг (14 + 14).',
      'AH 619 — акриловый отвердитель; не взаимозаменяем с PH 609 для полиуретанового лака.'
    ],
    related: ['av-619-10', 'av-619-25']
  },

  {
    id: 'ph-425',
    section: 'hardeners',
    subgroup: 'hardeners-fine',
    group: 'FINE',
    code: 'PH 425',
    nameRu: 'Отвердитель PH 425 для краски FINE 2+1',
    nameEn: 'Hardener for FINE Polyurethane Matt Paint 2+1 (PL 425.XX)',
    invoiceNames: ['FF PU MATT P HARD 2+1 EXPERT 6kg'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '6 кг',
    invoiceQty: 80,
    invoicePositions: [{ pos: 27, qty: 80 }],
    match: 'closest',
    matchNote: 'В заявке — «FF PU MATT P HARD 2+1 EXPERT 6kg». В каталоге отвердитель для FINE Polyurethane Matt Paint 2+1 называется PH 425; слово EXPERT в карточке отсутствует. Подобрано ближайшее соответствие.',
    catalogPage: { pdf: 80, printed: 78, images: [80] },
    forShort: 'Краска FINE 2+1 (PL 425.10 / .25 / .40)',
    ratioShort: '100 : 50 : 30–35',
    summary: 'Компонент B (отвердитель) для полиуретановой матовой краски FINE 2+1 (PL 425.XX). Один отвердитель на все степени матовости из заявки — Matt-10, Matt-25 и Matt-40.',
    description: 'Отвердитель для полиуретановой матовой краски FINE 2+1. Добавляется в основу PL 425.XX в пропорции 50 объёмных частей на 100 частей краски.',
    use: 'Компонент B для краски FINE 2+1 (PL 425.XX). В заявке используется с красками PL 425.10, PL 425.25 и PL 425.40.',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'PL 425.XX', sub: 'краска FINE 2+1' },
      { label: 'Пропорция', value: '100 : 50 : 30–35', sub: 'краска : PH 425 : PT 407' },
      { label: 'В заявке', value: '80 шт.', sub: 'фасовка 6 кг' },
      { label: 'Тип компонента', value: 'Компонент B', sub: 'отвердитель' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по объёму',
      highlight: 'PH 425',
      parts: [
        { code: 'PL 425.XX', name: 'Краска FINE 2+1', parts: '100', role: 'Основа (компонент A)', productId: 'pl-425-10' },
        { code: 'PH 425', name: 'Отвердитель для краски FINE 2+1', parts: '50', role: 'Отвердитель (компонент B)' },
        { code: 'PT 407', name: 'Разбавитель FINE полиуретановый', parts: '30–35', role: 'Разбавитель' }
      ],
      note: 'На 100 объёмных частей краски PL 425.XX нужно 50 частей отвердителя PH 425 и 30–35 частей разбавителя PT 407. Подходит для всех степеней матовости PL 425.XX.'
    },
    notes: [
      'В заявке 80 банок по 6 кг — под три вида краски FINE (10, 25, 40) в заявке.',
      'Название «EXPERT» в каталоге не раскрыто; соответствие PH 425 — ближайшее. При заказе сверьте код на этикетке.'
    ],
    related: ['pl-425-10', 'pl-425-25', 'pl-425-40']
  },

  {
    id: 'ph-412',
    section: 'hardeners',
    subgroup: 'hardeners-fine',
    group: 'FINE',
    code: 'PH 412',
    nameRu: 'Отвердитель PH 412 для грунта FINE One Star 3+1',
    nameEn: 'Hardener for FINE Polyurethane Primer 3+1 One Star (PP 402)',
    invoiceNames: ['FF PU PR HARD 3+1 ONE STAR 6kg'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '6 кг',
    invoiceQty: 130,
    invoicePositions: [{ pos: 13, qty: 130 }],
    match: 'exact',
    matchNote: 'Строка заявки напрямую указывает отвердитель для грунта FINE 3+1 ONE STAR; в каталоге компонент B грунта PP 402 — PH 412.',
    catalogPage: { pdf: 76, printed: 74, images: [76] },
    forShort: 'Грунт FINE 3+1 One Star (PP 402)',
    ratioShort: '100 : 50 : 15',
    summary: 'Компонент B (отвердитель) для экономичного полиуретанового грунта FINE One Star 3+1 (PP 402).',
    description: 'Отвердитель для грунта FINE One Star 3+1. Добавляется в основу PP 402 в пропорции 50 объёмных частей на 100 частей грунта.',
    use: 'Компонент B для грунта FINE One Star 3+1 (PP 402).',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'PP 402', sub: 'грунт FINE One Star 3+1' },
      { label: 'Пропорция', value: '100 : 50 : 15', sub: 'грунт : PH 412 : PT 407' },
      { label: 'В заявке', value: '130 шт.', sub: 'фасовка 6 кг' },
      { label: 'Тип компонента', value: 'Компонент B', sub: 'отвердитель' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по объёму',
      highlight: 'PH 412',
      parts: [
        { code: 'PP 402', name: 'Грунт FINE One Star 3+1', parts: '100', role: 'Основа (компонент A)', productId: 'pp-402' },
        { code: 'PH 412', name: 'Отвердитель для грунта FINE One Star 3+1', parts: '50', role: 'Отвердитель (компонент B)' },
        { code: 'PT 407', name: 'Разбавитель FINE полиуретановый', parts: '15', role: 'Разбавитель' }
      ],
      note: 'На 100 объёмных частей грунта PP 402 нужно 50 частей отвердителя PH 412 и 15 частей разбавителя PT 407. Для стандартного грунта PP 407 используется другой отвердитель — PH 417 и другая пропорция (25 частей NT 405).'
    },
    notes: [
      'В заявке 130 банок по 6 кг — под 150 банок грунта PP 402 (18 кг).',
      'Не путать с PH 417 для грунта PP 407.'
    ],
    related: ['pp-402']
  },

  {
    id: 'ph-417',
    section: 'hardeners',
    subgroup: 'hardeners-fine',
    group: 'FINE',
    code: 'PH 417',
    nameRu: 'Отвердитель PH 417 для грунта FINE 3+1',
    nameEn: 'Hardener for FINE Polyurethane Primer 3+1 (PP 407)',
    invoiceNames: ['FF PU PRIMER HARD. 6KG'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '6 кг',
    invoiceQty: 50,
    invoicePositions: [{ pos: 28, qty: 50 }],
    match: 'assumed',
    matchNote: 'В заявке строка «FF PU PRIMER HARD. 6KG» без пометки One Star. Предположительно это отвердитель PH 417 для стандартного грунта PP 407 (строка «WHITE SUMMER»), так как для One Star отдельно заказан PH 412 (130 шт.). Нужно подтвердить по этикетке.',
    catalogPage: { pdf: 75, printed: 73, images: [75] },
    forShort: 'Грунт FINE 3+1 (PP 407)',
    ratioShort: '100 : 50 : 25',
    summary: 'Компонент B (отвердитель) для полиуретанового грунта FINE 3+1 (PP 407). В заявке — предположительно строка «FF PU PRIMER HARD. 6KG».',
    description: 'Отвердитель для грунта FINE 3+1. Добавляется в основу PP 407 в пропорции 50 объёмных частей на 100 частей грунта. В каталоге код компонента B указан в шапке карточки продукта — PH 417; в таблице смешения код не продублирован.',
    use: 'Компонент B для грунта FINE 3+1 (PP 407).',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'PP 407', sub: 'грунт FINE 3+1' },
      { label: 'Пропорция', value: '100 : 50 : 25', sub: 'грунт : PH 417 : NT 405' },
      { label: 'В заявке', value: '50 шт.', sub: 'фасовка 6 кг' },
      { label: 'Статус', value: 'Уточнить', sub: 'предположительное соответствие' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по объёму',
      highlight: 'PH 417',
      parts: [
        { code: 'PP 407', name: 'Грунт FINE 3+1', parts: '100', role: 'Основа (компонент A)', productId: 'pp-407' },
        { code: 'PH 417', name: 'Отвердитель для грунта FINE 3+1', parts: '50', role: 'Отвердитель (компонент B)' },
        { code: 'NT 405', name: 'Разбавитель FINE целлюлозный', parts: '25', role: 'Разбавитель' }
      ],
      note: 'На 100 объёмных частей грунта PP 407 нужно 50 частей отвердителя PH 417 и 25 частей целлюлозного разбавителя NT 405. Это не PH 412 (он идёт к грунту One Star PP 402).'
    },
    notes: [
      'Соответствие строки «FF PU PRIMER HARD. 6KG» именно к PP 407 — предположение. Обязательно сверьте код на банке: PH 417 (для PP 407) или PH 412 (для PP 402).',
      'Количество 50 шт. совпадает с количеством грунта PP 407 в заявке (50 банок).'
    ],
    related: ['pp-407', 'pp-402']
  },

  {
    id: 'ph-419',
    section: 'hardeners',
    subgroup: 'hardeners-fine',
    group: 'FINE',
    code: 'PH 419',
    nameRu: 'Отвердитель PH 419 для порозаполнителя FINE Express',
    nameEn: 'Hardener for FINE Polyurethane Sanding Sealer Express (PF 409)',
    invoiceNames: ['FF PU DOLGU VER SERT OZEL YAZ 6kg'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '6 кг',
    invoiceQty: 50,
    invoicePositions: [{ pos: 29, qty: 50 }],
    match: 'closest',
    matchNote: '«FF PU DOLGU VER SERT OZEL YAZ» — отвердитель для порозаполнителя FINE ÖZEL (Express). В каталоге компонент B — PH 419. Пометка YAZ («летний») в каталоге отдельно не раскрыта; возможно, это сезонная модификация.',
    catalogPage: { pdf: 70, printed: 68, images: [70] },
    forShort: 'Порозаполнитель FINE Express (PF 409)',
    ratioShort: '100 : 50 : 25–30',
    summary: 'Компонент B (отвердитель) для полиуретанового порозаполнителя FINE Express (PF 409). В заявке — «SERT OZEL YAZ».',
    description: 'Отвердитель для порозаполнителя FINE Express. Добавляется в основу PF 409 в пропорции 50 объёмных частей на 100 частей продукта.',
    use: 'Компонент B для порозаполнителя FINE Express (PF 409). В заявке — 50 банок по 6 кг.',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'PF 409', sub: 'порозаполнитель FINE Express' },
      { label: 'Пропорция', value: '100 : 50 : 25–30', sub: 'PF 409 : PH 419 : NT 405' },
      { label: 'В заявке', value: '50 шт.', sub: 'фасовка 6 кг' },
      { label: 'Статус', value: 'Ближайшее', sub: 'YAZ в каталоге не раскрыт' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по объёму',
      highlight: 'PH 419',
      parts: [
        { code: 'PF 409', name: 'Порозаполнитель FINE Express', parts: '100', role: 'Основа (компонент A)', productId: 'pf-409' },
        { code: 'PH 419', name: 'Отвердитель для порозаполнителя FINE Express', parts: '50', role: 'Отвердитель (компонент B)' },
        { code: 'NT 405', name: 'Разбавитель FINE целлюлозный', parts: '25–30', role: 'Разбавитель' }
      ],
      note: 'На 100 объёмных частей PF 409 нужно 50 частей отвердителя PH 419 и 25–30 частей целлюлозного разбавителя NT 405. В таблице каталога на стр. 68 в первой строке опечатка «PH 407»; по шапке карточки компонент A — PF 409.'
    },
    notes: [
      'Количество 50 шт. соответствует 20 банкам порозаполнителя PF 409 с запасом (в заявке 20 банок PF 409 по 12 кг).',
      'Пометка YAZ / «летний» вариант: в каталоге сезонные модификации отвердителей не описаны. Если поставщик поставил именно летний отвердитель, пропорция может отличаться — сверьте этикетку.'
    ],
    related: ['pf-409']
  },

  {
    id: 'ph-601',
    section: 'hardeners',
    subgroup: 'hardeners-other',
    group: 'SUPER',
    code: 'PH 601 (PFH 601)',
    nameRu: 'Отвердитель PH 601 для порозаполнителя SUPER Full Fill 2+1',
    nameEn: 'Hardener for SUPER Polyurethane Sanding Sealer 2+1 Full Fill (PF 601)',
    invoiceNames: ['FS PU DOLGU VER SERT 2+1 FULL FILL 6KG'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '6 кг',
    invoiceQty: 20,
    invoicePositions: [{ pos: 12, qty: 20 }],
    match: 'exact',
    matchNote: '«FS PU DOLGU VER SERT 2+1 FULL FILL» — отвердитель для порозаполнителя SUPER Full Fill. В шапке карточки каталога обозначен PFH 601, в таблице смешения и заявке — PH 601.',
    catalogPage: { pdf: 33, printed: 31, images: [33] },
    forShort: 'Порозаполнитель SUPER Full Fill 2+1 (PF 601)',
    ratioShort: '100 : 47 : 17–23',
    summary: 'Компонент B (отвердитель) для полиуретанового порозаполнителя SUPER Full Fill 2+1 (PF 601).',
    description: 'Отвердитель для порозаполнителя SUPER Full Fill 2+1. Добавляется в основу PF 601 в пропорции 47 объёмных частей на 100 частей порозаполнителя.',
    use: 'Компонент B для порозаполнителя SUPER Full Fill 2+1 (PF 601).',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'PF 601', sub: 'порозаполнитель SUPER Full Fill' },
      { label: 'Пропорция', value: '100 : 47 : 17–23', sub: 'PF 601 : PH 601 : NT 605' },
      { label: 'В заявке', value: '20 шт.', sub: 'фасовка 6 кг' },
      { label: 'Обозначение', value: 'PH 601', sub: 'в шапке каталога — PFH 601' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: {
      basis: 'по объёму',
      highlight: 'PH 601',
      parts: [
        { code: 'PF 601', name: 'Порозаполнитель SUPER Full Fill 2+1', parts: '100', role: 'Основа (компонент A)', productId: 'pf-601' },
        { code: 'PH 601', name: 'Отвердитель для порозаполнителя SUPER Full Fill (PFH 601)', parts: '47', role: 'Отвердитель (компонент B)' },
        { code: 'NT 605', name: 'Разбавитель SUPER целлюлозный', parts: '17–23', role: 'Разбавитель' }
      ],
      note: 'На 100 объёмных частей PF 601 нужно 47 частей отвердителя PH 601 (PFH 601) и 17–23 части целлюлозного разбавителя NT 605.'
    },
    notes: [
      'В заявке 20 банок по 6 кг — ровно под 20 банок порозаполнителя PF 601 по 12 кг.',
      'В каталоге используются два обозначения одного компонента: PFH 601 (шапка карточки) и PH 601 (таблица смешения).'
    ],
    related: ['pf-601']
  },

  {
    id: 'ph-634',
    section: 'hardeners',
    subgroup: 'hardeners-other',
    group: 'ColorWood',
    code: 'FS CW PU PAINT HARDENER · PH 634',
    nameRu: 'Отвердитель PH 634 для колеруемых баз ColorWood PU',
    nameEn: 'FS CW PU PAINT HARDENER — PH 634 (ColorWood Polyurethane Hardener)',
    invoiceNames: ['FS CW PU P HARD 6,75KG'],
    colorType: 'component',
    colorLabel: 'Компонент B · отвердитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '6,75 кг',
    invoiceQty: 18,
    invoicePositions: [{ pos: 14, qty: 18 }],
    match: 'exact',
    matchNote: 'Строка заявки «FS CW PU P HARD 6,75KG» расшифровывается как FS CW PU PAINT HARDENER (PH 634) из таблицы ColorWood на стр. 95 каталога.',
    noTds: true,
    catalogPage: { pdf: 97, printed: 95, images: [97] },
    forShort: 'Колеруемые базы ColorWood PU (в заявке — BASE-3)',
    ratioShort: 'нет в каталоге',
    summary: 'Компонент B (отвердитель) для полиуретановых колеруемых баз ColorWood. В каталоге указаны только название, код PH 634 и назначение; пропорция и ТТХ не приведены.',
    description: 'Отвердитель FS CW PU PAINT HARDENER (PH 634) для полиуретановых баз ColorWood: глянцевых, матовых Matt-10, Matt-25 и Matt-40. В заявке используется с базой FS CW PU MATT-10 BASE-3 (PZ 603.10). Каталог не приводит для отвердителя техническую карточку, пропорцию смешения и время сушки.',
    use: 'Компонент B для колеруемых полиуретановых баз ColorWood PU. В заявке — совместно с FS CW PU MATT-10 BASE-3 (20 банок по 10,20 кг).',
    specs: [],
    appRows: [],
    keyMetrics: [
      { label: 'Для системы', value: 'ColorWood PU', sub: 'колеруемые базы, в заявке BASE-3' },
      { label: 'Пропорция', value: 'нет данных', sub: 'в каталоге не указана' },
      { label: 'В заявке', value: '18 шт.', sub: 'фасовка 6,75 кг' },
      { label: 'ТТХ в каталоге', value: 'нет', sub: 'только название и код PH 634' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '',
    mixing: null,
    notes: [
      'Каталог не приводит пропорцию смешения, время сушки и другие ТТХ для PH 634 и баз ColorWood. Эти данные нужно запросить в TDS у поставщика.',
      'В заявке 18 банок по 6,75 кг против 20 банок базы по 10,20 кг — проверьте рекомендуемую пропорцию и достаточность отвердителя.'
    ],
    related: ['cw-pu-matt-10-base-3']
  },

  {
    id: 'pt-607',
    section: 'thinners',
    subgroup: 'thinners-super',
    group: 'SUPER',
    code: 'PT 607',
    nameRu: 'Разбавитель полиуретановый SUPER PT 607',
    nameEn: 'SUPER Polyurethane Thinner (FS PU TINER)',
    invoiceNames: ['FS PU THINNER 12KG'],
    colorType: 'transparent',
    colorLabel: 'Прозрачная жидкость · разбавитель',
    glossShort: '—',
    glossLabel: '',
    packaging: '12 кг',
    invoiceQty: 50,
    invoicePositions: [{ pos: 6, qty: 50 }],
    match: 'exact',
    matchNote: 'Строка заявки «FS PU THINNER 12KG» совпадает с локальной маркировкой разбавителя PT 607 в каталоге (FS PU TINER).',
    catalogPage: { pdf: 101, printed: 99, images: [101] },
    forShort: 'Полиуретановые продукты SUPER',
    ratioShort: 'по системе',
    densityShort: '0,85 ± 0,03 г/см³',
    summary: 'Полиуретановый разбавитель для продуктов Filli Boya серии SUPER. Смесь растворителей с высокой растворяющей способностью; улучшает растекание финишных покрытий и качество поверхности.',
    description: 'Смесь растворителей с высокой растворяющей способностью, разработанная для полиуретановых продуктов Filli Boya серии SUPER. Применяется как разбавитель во всех полиуретановых продуктах серии SUPER; в частности, обеспечивает хорошее растекание финишных покрытий и высокое качество поверхности.',
    use: 'Разбавитель для всех полиуретановых продуктов Filli Boya серии SUPER. Дозировка индивидуальна и указана в таблице смешения каждого продукта.',
    specs: [
      { label: 'Плотность', value: '0,85 ± 0,03 г/см³' },
      { label: 'Фасовка по каталогу', value: '12 кг · 3 кг' },
      { label: 'Фасовка по заявке', value: '12 кг' },
      { label: 'Назначение', value: 'Разбавитель для полиуретановых продуктов серии SUPER' }
    ],
    appRows: [],
    keyMetrics: [
      { label: 'Плотность', value: '0,85', sub: '± 0,03 г/см³' },
      { label: 'Фасовка', value: '12 кг', sub: 'в каталоге также 3 кг' },
      { label: 'В заявке', value: '50 шт.', sub: 'строка № 6' },
      { label: 'Системы', value: 'SUPER PU', sub: 'краски и лаки SUPER' }
    ],
    dryingCards: [],
    consumption: '',
    storage: '1 год в герметичной заводской упаковке. Хранить в проветриваемом месте, вдали от прямых солнечных лучей, при температуре 5–30 °C, с соблюдением мер пожарной безопасности.',
    mixing: null,
    notes: [
      'Дозировка PT 607 не является универсальной: для PL 611.XX — 14–21 часть, для PL 604.XX — 20–25 частей, для PV 609.XX — 60 частей на 100 частей основы (по объёму).',
      'Для порозаполнителя PF 601 в каталоге указан целлюлозный разбавитель NT 605, а для продуктов FINE — PT 407 или NT 405. PT 607 предназначен для полиуретановых систем SUPER.'
    ],
    related: ['pl-611-10', 'pl-611-25', 'pl-604-10', 'pv-609-25', 'pv-609-40']
  }
);
