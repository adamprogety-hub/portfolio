import type { MonoSlide } from '@/components/ui/MonochromeCaseModal';

export type ChapterId = 'presentations' | 'web' | 'brandbook' | 'branding' | 'опыт';

export type AnimaLayoutKind = 'apps' | 'table' | 'flow' | 'bars';

export interface AnimaSlideItem {
  id: string;
  title: string;
  tag: string;
  year: string;
  // Electric studio dual-hue palette (Reference Screenshots 1 & 2)
  cLeft: string;
  cMid: string;
  cRight: string;
  icon: 'cube' | 'cpu' | 'globe' | 'layers' | 'sparkle' | 'shield' | 'palette' | 'chart';
  kind: AnimaLayoutKind;
  apps?: { name: string; icon: 'cube' | 'cpu' | 'globe' | 'layers' | 'sparkle' | 'shield' | 'palette' | 'chart' }[];
  table?: { col1: string; col2: string; col3: string; rows: { id: string; status: string; cat: string; open?: boolean }[] };
  flow?: { rule: string; target: string; items: { name: string; desc: string }[]; elseTarget: string };
  bars?: { metrics: { label: string; filled: number }[]; boxes: { title: string; sub: string }[] };
  modalSlides: MonoSlide[];
}

// Curated electric high-chroma studio palettes taken directly from Reference Screenshots 1 & 2
const PAL = {
  blueCyan:     { cLeft: '#005CE6', cMid: '#00A6FF', cRight: '#5CF4FF' }, // Workforce Identity
  orangePink:   { cLeft: '#ED5114', cMid: '#FA656E', cRight: '#FF8AE8' }, // Endpoint Detection
  purpleCoral:  { cLeft: '#5F17BE', cMid: '#B52B88', cRight: '#FF5C6C' }, // Endpoint Management
  orangeAmber:  { cLeft: '#EA480E', cMid: '#F9761E', cRight: '#FFB545' }, // Vulnerability Mgmt
  blueEmerald:  { cLeft: '#114CE8', cMid: '#159E9A', cRight: '#46F09B' }, // Blue-Green fin
  violetOrchid: { cLeft: '#7B22EC', cMid: '#C04AE8', cRight: '#FF8AF0' }, // Violet-Pink fin
  crimsonOrange:{ cLeft: '#D92638', cMid: '#F25A1D', cRight: '#FF9E44' }, // Red-Orange fin
} as const;

export const CHAPTER_SLIDES: Record<ChapterId, AnimaSlideItem[]> = {
  presentations: [
    {
      id: 'pres-mzta-eco',
      title: 'МЗТА · Экосистема АСУ ТП',
      tag: 'Презентация',
      year: '2025',
      ...PAL.orangePink,
      icon: 'cpu',
      kind: 'table',
      table: {
        col1: 'Раздел дека',
        col2: 'Статус',
        col3: 'Формат',
        rows: [
          { id: '01 · Экосистема ПЛК', status: 'Готово', cat: '3D + Схемы' },
          { id: '02 · Архитектура SCADA', status: 'Ключевой', cat: 'Инфографика', open: true },
          { id: '03 · 100 лет инженерии', status: 'Готово', cat: 'Таймлайн' },
          { id: '04 · Матрица внедрения', status: 'Готово', cat: 'B2B-питч' },
        ],
      },
      modalSlides: [
        { bg: '#C2270A', fg: '#FFFFFF', label: '01 · Экосистема АСУ ТП нового поколения', note: 'Генеративный дизайн экосистемы автоматизации для бренда со 100-летней историей.' },
        { bg: '#161618', fg: '#FFFFFF', label: '02 · Архитектура контроллеров и SCADA', note: 'Модульная инфографика и единый визуальный язык презентации.' },
        { bg: '#220904', fg: '#FFFFFF', label: '03 · 100 лет инженерной школы', note: 'Монохромный макет — финальные слайды добавим позже.' },
      ],
    },
    {
      id: 'pres-rtk',
      title: 'РТК Автоматика · B2B-питчи',
      tag: 'Продажи',
      year: '2025',
      ...PAL.blueCyan,
      icon: 'layers',
      kind: 'apps',
      apps: [
        { name: 'Мастер-дек', icon: 'layers' },
        { name: 'Схемы АСУ', icon: 'cpu' },
        { name: 'Отрасли', icon: 'chart' },
        { name: 'КП-модули', icon: 'shield' },
      ],
      modalSlides: [
        { bg: '#0D3B46', fg: '#FFFFFF', label: '01 · Инженерные решения для B2B', note: 'База 20+ адаптируемых слайдов для коммерческих переговоров.' },
        { bg: '#091840', fg: '#FFFFFF', label: '02 · Дорожная карта и внедрение', note: 'Упаковка сложного технического контента.' },
      ],
    },
    {
      id: 'pres-datahouse-cloud',
      title: 'DataHouse · Облачные решения',
      tag: 'IT / Cloud',
      year: '2025',
      ...PAL.purpleCoral,
      icon: 'cube',
      kind: 'flow',
      flow: {
        rule: 'контур',
        target: 'GPU & Bare Metal кластеры',
        items: [
          { name: 'Виртуальные ЦОД', desc: 'Отказоустойчивая архитектура' },
          { name: 'Объектное хранилище', desc: 'Схемы репликации и SLA' },
        ],
        elseTarget: 'Прямой стык со стойками клиента',
      },
      modalSlides: [
        { bg: '#4C1D95', fg: '#FFFFFF', label: '01 · Облачная архитектура', note: 'Виртуальные машины, GPU-кластеры и Bare Metal.' },
      ],
    },
    {
      id: 'pres-datahouse-dc',
      title: 'DataHouse · Дата-центр Tier III',
      tag: 'Инфраструктура',
      year: '2024',
      ...PAL.orangeAmber,
      icon: 'shield',
      kind: 'bars',
      bars: {
        metrics: [
          { label: 'Надёжность Tier III', filled: 5 },
          { label: 'Энергорезерв 2N', filled: 5 },
          { label: 'Связность операторов', filled: 4 },
          { label: 'Периметр защиты', filled: 4 },
        ],
        boxes: [
          { title: 'Провайдеро-независимый ЦОД', sub: 'Екатеринбург · Аренда стоек и залов' },
          { title: 'Инженерная инфографика', sub: 'Холод, ИБП и газовое пожаротушение' },
        ],
      },
      modalSlides: [
        { bg: '#065F46', fg: '#FFFFFF', label: '01 · Инженерия дата-центра', note: 'Схемы резервирования питания и охлаждения.' },
      ],
    },
    {
      id: 'pres-superscada',
      title: 'SuperSCADA · Версии платформы',
      tag: 'Продукт',
      year: '2024',
      ...PAL.blueEmerald,
      icon: 'chart',
      kind: 'table',
      table: {
        col1: 'Редакция',
        col2: 'Режим',
        col3: 'Масштаб',
        rows: [
          { id: 'Trial Edition', status: 'Старт', cat: 'Пилот' },
          { id: 'Standard SCADA', status: 'База', cat: 'Узел' },
          { id: 'Professional', status: 'Хит', cat: 'Завод', open: true },
          { id: 'Enterprise', status: 'Custom', cat: 'Холдинг' },
        ],
      },
      modalSlides: [
        { bg: '#831843', fg: '#FFFFFF', label: '01 · Сравнение редакций', note: 'Чёткая логика выбора для промышленных заказчиков.' },
      ],
    },
    {
      id: 'pres-mzta-market',
      title: 'МЗТА · Рынок АСУ ТП',
      tag: 'Аналитика',
      year: '2024',
      ...PAL.violetOrchid,
      icon: 'chart',
      kind: 'bars',
      bars: {
        metrics: [
          { label: 'Импортозамещение', filled: 5 },
          { label: 'Сегмент ПЛК', filled: 4 },
          { label: 'Потенциал роста', filled: 5 },
          { label: 'Локализация ПО', filled: 4 },
        ],
        boxes: [
          { title: 'Аналитический доклад', sub: 'Сегментация игроков и прогноз ёмкости' },
          { title: 'Визуализация данных', sub: 'Сложные отчёты переведены в графики' },
        ],
      },
      modalSlides: [
        { bg: '#92400E', fg: '#FFFFFF', label: '01 · Сегментация рынка', note: 'Чистая инфографика на основе реальных данных.' },
      ],
    },
    {
      id: 'pres-invest',
      title: 'Инвестиционные питч-деки',
      tag: 'Инвест',
      year: '2025',
      ...PAL.crimsonOrange,
      icon: 'sparkle',
      kind: 'apps',
      apps: [
        { name: 'Unit-метрики', icon: 'chart' },
        { name: 'Объём рынка', icon: 'globe' },
        { name: 'Roadmap', icon: 'layers' },
        { name: 'Инвест-раунд', icon: 'sparkle' },
      ],
      modalSlides: [
        { bg: '#1E1B4B', fg: '#FFFFFF', label: '01 · Инвест-нарратив', note: 'Фокус на цифрах, росте и понятных выводах.' },
      ],
    },
  ],

  web: [
    {
      id: 'web-komega',
      title: 'Комега · 3D-лаборатория',
      tag: 'WebGL / 3D',
      year: '2026',
      ...PAL.blueCyan,
      icon: 'cube',
      kind: 'apps',
      apps: [
        { name: '3D-подиум', icon: 'cube' },
        { name: 'HMI-экраны', icon: 'cpu' },
        { name: 'Анимация', icon: 'sparkle' },
        { name: 'Модели ПЛК', icon: 'layers' },
      ],
      modalSlides: [
        { bg: '#0A3B7A', fg: '#FFFFFF', label: '01 · 3D-подиум контроллеров', note: 'Кинематографичные переходы между моделями.' },
      ],
    },
    {
      id: 'web-aura',
      title: 'Аурачистоты.рф',
      tag: 'Next.js',
      year: '2025',
      ...PAL.purpleCoral,
      icon: 'shield',
      kind: 'flow',
      flow: {
        rule: 'сценарий',
        target: 'Экстренная заявка 24/7',
        items: [
          { name: '6 направлений услуг', desc: 'Чёткий протокол работ и доверия' },
          { name: 'Форма срочной связи', desc: 'Отклик диспетчера за 2 минуты' },
        ],
        elseTarget: 'Schema.org разметка под Москву и МО',
      },
      modalSlides: [
        { bg: '#2E1065', fg: '#FFFFFF', label: '01 · Главный экран и доверие', note: 'Аккуратный тон для деликатной ниши.' },
      ],
    },
    {
      id: 'web-mzta',
      title: 'МЗТА · Продуктовая витрина',
      tag: 'B2B-портал',
      year: '2025',
      ...PAL.orangePink,
      icon: 'cpu',
      kind: 'table',
      table: {
        col1: 'Линейка',
        col2: 'Статус',
        col3: 'Модуль',
        rows: [
          { id: 'Контроллеры ПЛК', status: 'В проде', cat: 'Конфигуратор', open: true },
          { id: 'Модули ввода', status: 'Готово', cat: 'Каталог' },
          { id: 'Панели HMI', status: 'Готово', cat: '3D-обзор' },
          { id: 'Документация', status: 'Готово', cat: 'Загрузки' },
        ],
      },
      modalSlides: [
        { bg: '#9A2B0A', fg: '#FFFFFF', label: '01 · Дизайн-система каталога', note: 'Понятная навигация по сложным линейкам.' },
      ],
    },
    {
      id: 'web-datahouse',
      title: 'DataHouse · Облачная платформа',
      tag: 'Cloud Web',
      year: '2025',
      ...PAL.orangeAmber,
      icon: 'layers',
      kind: 'bars',
      bars: {
        metrics: [
          { label: 'Uptime 99.98%', filled: 5 },
          { label: 'GPU-конфигуратор', filled: 5 },
          { label: 'Скорость рендера', filled: 4 },
          { label: 'Конверсия в расчёт', filled: 4 },
        ],
        boxes: [
          { title: 'Тарифные калькуляторы', sub: 'Подбор Bare Metal, GPU и стоек онлайн' },
          { title: 'Чистая тех-архитектура', sub: 'Сложный продукт без перегруза' },
        ],
      },
      modalSlides: [
        { bg: '#064E3B', fg: '#FFFFFF', label: '01 · Архитектура и тарифы', note: 'Технический B2B-дизайн без перегруза.' },
      ],
    },
    {
      id: 'web-klesch',
      title: 'Защита участков · Квиз-сайт',
      tag: 'Landing',
      year: '2024',
      ...PAL.blueEmerald,
      icon: 'globe',
      kind: 'apps',
      apps: [
        { name: 'Квиз-расчёт', icon: 'sparkle' },
        { name: 'Карта выездов', icon: 'globe' },
        { name: 'Отзывы 4.9', icon: 'chart' },
        { name: 'Гарантия', icon: 'shield' },
      ],
      modalSlides: [
        { bg: '#2A4D18', fg: '#FFFFFF', label: '01 · Конверсионный квиз', note: 'Быстрый расчёт цены с телефона.' },
      ],
    },
    {
      id: 'web-superscada',
      title: 'SuperSCADA · Матрица версий',
      tag: 'Product Web',
      year: '2024',
      ...PAL.violetOrchid,
      icon: 'chart',
      kind: 'table',
      table: {
        col1: 'Пакет',
        col2: 'Доступ',
        col3: 'Среда',
        rows: [
          { id: 'SCADA Trial', status: 'Free', cat: 'Тест' },
          { id: 'SCADA Standard', status: 'Active', cat: 'Узел' },
          { id: 'SCADA Pro', status: 'Popular', cat: 'Завод', open: true },
          { id: 'SCADA Enterprise', status: 'Custom', cat: 'Кластер' },
        ],
      },
      modalSlides: [
        { bg: '#6B1349', fg: '#FFFFFF', label: '01 · Матрица редакций', note: 'Сравнение без визуального шума.' },
      ],
    },
    {
      id: 'web-creative',
      title: 'Шейдер-сайты под ключ',
      tag: 'WebGL2 / GSAP',
      year: '2026',
      ...PAL.crimsonOrange,
      icon: 'sparkle',
      kind: 'flow',
      flow: {
        rule: 'pipeline',
        target: 'Дизайн + код в одних руках',
        items: [
          { name: 'GLSL-шейдеры 60fps', desc: 'Живые фактуры и матовое зерно' },
          { name: 'GSAP ScrollTrigger', desc: 'Бесшовные переходы между главами' },
        ],
        elseTarget: 'Деплой на Next.js с точностью до пикселя',
      },
      modalSlides: [
        { bg: '#312E81', fg: '#FFFFFF', label: '01 · Интерактивная веб-графика', note: 'Плавные 60fps-анимации и чистая архитектура.' },
      ],
    },
  ],

  brandbook: [
    {
      id: 'bb-mzta',
      title: 'МЗТА · Гайдлайн экосистемы',
      tag: 'Брендбук',
      year: '2025',
      ...PAL.purpleCoral,
      icon: 'palette',
      kind: 'apps',
      apps: [
        { name: 'Логосистема', icon: 'layers' },
        { name: 'Палитры', icon: 'palette' },
        { name: 'Типографика', icon: 'chart' },
        { name: 'Сетки', icon: 'cube' },
      ],
      modalSlides: [
        { bg: '#4C1D95', fg: '#FFFFFF', label: '01 · Матрица суббрендов', note: 'Правила визуальной консистентности.' },
      ],
    },
    {
      id: 'bb-rtk',
      title: 'РТК Автоматика · Система',
      tag: 'Guideline',
      year: '2025',
      ...PAL.blueCyan,
      icon: 'layers',
      kind: 'table',
      table: {
        col1: 'Стандарт',
        col2: 'Статус',
        col3: 'Носитель',
        rows: [
          { id: 'Модульная сетка', status: 'Core', cat: 'Все форматы', open: true },
          { id: 'Пиктограммы', status: '120 SVG', cat: 'Схемы и КП' },
          { id: 'Таблицы данных', status: 'Готово', cat: 'Отчёты' },
          { id: 'Деловая графика', status: 'Готово', cat: 'Питч-деки' },
        ],
      },
      modalSlides: [
        { bg: '#075985', fg: '#FFFFFF', label: '01 · Базовые компоненты', note: 'Быстрая сборка КП отделом продаж.' },
      ],
    },
    {
      id: 'bb-type',
      title: 'Типографические стандарты',
      tag: 'Typography',
      year: '2025',
      ...PAL.orangePink,
      icon: 'chart',
      kind: 'bars',
      bars: {
        metrics: [
          { label: 'Display Serif / Sans', filled: 5 },
          { label: 'Модульная шкала', filled: 5 },
          { label: 'Контраст WCAG AA', filled: 5 },
          { label: 'Плотность таблиц', filled: 4 },
        ],
        boxes: [
          { title: 'Единый ритм заголовков', sub: 'Оптическое выравнивание на экране и в печати' },
          { title: 'Парные гарнитуры', sub: 'Контраст антиквы, гротеска и моноширины' },
        ],
      },
      modalSlides: [
        { bg: '#27272A', fg: '#FFFFFF', label: '01 · Иерархия текста', note: 'Единая шкала под веб, PDF и печать.' },
      ],
    },
    {
      id: 'bb-color',
      title: 'Цветовые токены и темы',
      tag: 'Color System',
      year: '2024',
      ...PAL.orangeAmber,
      icon: 'palette',
      kind: 'flow',
      flow: {
        rule: 'tokens',
        target: 'Синхронизация Figma → CSS',
        items: [
          { name: 'Surface & Primary', desc: 'Тёмная и светлая темы без грязи' },
          { name: 'Шейдерные пресеты', desc: 'Точные RGB-пары для фонов' },
        ],
        elseTarget: 'Проверенные CMYK и Pantone профили',
      },
      modalSlides: [
        { bg: '#9A3412', fg: '#FFFFFF', label: '01 · Токены DTCG', note: 'Контраст проверен по стандарту WCAG AA.' },
      ],
    },
    {
      id: 'bb-icons',
      title: 'Система иконок и чертежей',
      tag: 'Iconography',
      year: '2024',
      ...PAL.blueEmerald,
      icon: 'cpu',
      kind: 'apps',
      apps: [
        { name: 'Сетка 24×24', icon: 'cube' },
        { name: 'Штрих 1.5px', icon: 'layers' },
        { name: 'Изометрия', icon: 'cpu' },
        { name: 'SVG-спрайт', icon: 'sparkle' },
      ],
      modalSlides: [
        { bg: '#065F46', fg: '#FFFFFF', label: '01 · Библиотека иконок', note: 'Чёткая читаемость в таблицах и дашбордах.' },
      ],
    },
    {
      id: 'bb-ai',
      title: 'AI-стайлгайд и промптбук',
      tag: 'AI Rules',
      year: '2026',
      ...PAL.violetOrchid,
      icon: 'sparkle',
      kind: 'flow',
      flow: {
        rule: 'prompt',
        target: 'Регламент генерации визуалов',
        items: [
          { name: 'Свет и композиция', desc: 'Студийные схемы без пластика' },
          { name: 'Пост-обработка', desc: 'Единое зерно и цветокоррекция' },
        ],
        elseTarget: 'Команда генерирует кадры строго в стиле бренда',
      },
      modalSlides: [
        { bg: '#701A75', fg: '#FFFFFF', label: '01 · Генеративные правила', note: 'Единый стиль без случайных артефактов.' },
      ],
    },
    {
      id: 'bb-docs',
      title: 'Мастер-шаблоны документов',
      tag: 'Templates',
      year: '2025',
      ...PAL.crimsonOrange,
      icon: 'layers',
      kind: 'table',
      table: {
        col1: 'Шаблон',
        col2: 'Объём',
        col3: 'Среда',
        rows: [
          { id: 'Коммерческое КП', status: '16 стр', cat: 'Figma / PDF', open: true },
          { id: 'Питч-дек', status: '24 стр', cat: 'Keynote' },
          { id: 'Тех-паспорт', status: '8 стр', cat: 'Вёрстка' },
          { id: 'Отчёт совету', status: '20 стр', cat: 'Графики' },
        ],
      },
      modalSlides: [
        { bg: '#3730A3', fg: '#FFFFFF', label: '01 · Шаблоны слайдов', note: 'Экономят часы при подготовке новых встреч.' },
      ],
    },
  ],

  branding: [
    {
      id: 'br-booth',
      title: 'Выставочные стенды и экспо',
      tag: 'Expo',
      year: '2025',
      ...PAL.orangeAmber,
      icon: 'cube',
      kind: 'apps',
      apps: [
        { name: 'Стенд 36 м²', icon: 'cube' },
        { name: 'LED-экраны', icon: 'sparkle' },
        { name: 'Навигация', icon: 'globe' },
        { name: 'Каталоги', icon: 'layers' },
      ],
      modalSlides: [
        { bg: '#9A3412', fg: '#FFFFFF', label: '01 · Комплексная застройка', note: 'Выразительный силуэт в плотной экспозиции.' },
      ],
    },
    {
      id: 'br-pack',
      title: 'Упаковка приборов и серий',
      tag: 'Packaging',
      year: '2025',
      ...PAL.blueCyan,
      icon: 'layers',
      kind: 'table',
      table: {
        col1: 'Носитель',
        col2: 'Статус',
        col3: 'Серия',
        rows: [
          { id: 'Коробка ПЛК', status: 'Тираж', cat: 'Серия М', open: true },
          { id: 'Шильдики корпуса', status: 'ГОСТ', cat: 'Металл' },
          { id: 'Транспорт-бокс', status: 'Тираж', cat: 'Логистика' },
          { id: 'Быстрый старт', status: 'Печать', cat: 'Вкладыш' },
        ],
      },
      modalSlides: [
        { bg: '#1E40AF', fg: '#FFFFFF', label: '01 · Промышленная упаковка', note: 'Чистая кодировка серий и моделей.' },
      ],
    },
    {
      id: 'br-merch',
      title: 'Корпоративный мерч и боксы',
      tag: 'Merch',
      year: '2024',
      ...PAL.purpleCoral,
      icon: 'palette',
      kind: 'apps',
      apps: [
        { name: 'Welcome-бокс', icon: 'cube' },
        { name: 'Текстиль', icon: 'palette' },
        { name: 'Канцелярия', icon: 'layers' },
        { name: 'VIP-наборы', icon: 'sparkle' },
      ],
      modalSlides: [
        { bg: '#581C87', fg: '#FFFFFF', label: '01 · Коллекция носителей', note: 'Вещи, которыми действительно пользуются.' },
      ],
    },
    {
      id: 'br-ai-photo',
      title: 'AI-фотосессии и кампейны',
      tag: 'AI Media',
      year: '2026',
      ...PAL.orangePink,
      icon: 'sparkle',
      kind: 'bars',
      bars: {
        metrics: [
          { label: 'Скорость выпуска ×5', filled: 5 },
          { label: 'Фотореализм фактур', filled: 5 },
          { label: 'Контроль ракурсов', filled: 4 },
          { label: 'Серийность кадров', filled: 5 },
        ],
        boxes: [
          { title: 'Имиджевые съёмки без студии', sub: 'Продуктовые серии в едином студийном свете' },
          { title: 'Под все носители сразу', sub: 'Сайт, баннеры, презентации и релизы' },
        ],
      },
      modalSlides: [
        { bg: '#881337', fg: '#FFFFFF', label: '01 · Серия кампейнов', note: 'Ускорение продакшена в несколько раз.' },
      ],
    },
    {
      id: 'br-3d',
      title: '3D-графика и кей-вижуалы',
      tag: '3D Visuals',
      year: '2025',
      ...PAL.blueEmerald,
      icon: 'cube',
      kind: 'flow',
      flow: {
        rule: 'visual',
        target: 'Ключевой образ продукта',
        items: [
          { name: 'Предметный 3D-рендер', desc: 'Точные материалы корпуса и стекла' },
          { name: 'Анимированный фон', desc: 'Бесшовные петли для веба и сцены' },
        ],
        elseTarget: 'Ресайзы от мобильного экрана до билборда',
      },
      modalSlides: [
        { bg: '#115E59', fg: '#FFFFFF', label: '01 · Визуальный центр бренда', note: 'Форматы для веба, PDF и LED-экранов.' },
      ],
    },
    {
      id: 'br-smm',
      title: 'Диджитал-носители и каналы',
      tag: 'Digital',
      year: '2024',
      ...PAL.violetOrchid,
      icon: 'globe',
      kind: 'table',
      table: {
        col1: 'Канал',
        col2: 'Система',
        col3: 'Формат',
        rows: [
          { id: 'Telegram-канал', status: 'Сетка', cat: 'Обложки', open: true },
          { id: 'Промо-баннеры', status: 'Серия', cat: 'Релизы' },
          { id: 'Дайджесты', status: 'Шаблон', cat: 'Email / PDF' },
          { id: 'Кейсы', status: 'Сетка', cat: 'Портфолио' },
        ],
      },
      modalSlides: [
        { bg: '#365314', fg: '#FFFFFF', label: '01 · Системные шаблоны', note: 'Цельный тон во всех точках контакта.' },
      ],
    },
    {
      id: 'br-identity',
      title: 'Цельная визуальная айдентика',
      tag: 'Identity',
      year: '2026',
      ...PAL.crimsonOrange,
      icon: 'palette',
      kind: 'apps',
      apps: [
        { name: 'Аудит ниши', icon: 'chart' },
        { name: 'Знак и лого', icon: 'sparkle' },
        { name: 'Визуал-код', icon: 'palette' },
        { name: 'Носители', icon: 'shield' },
      ],
      modalSlides: [
        { bg: '#1E3A8A', fg: '#FFFFFF', label: '01 · Полный цикл айдентики', note: 'Узнаваемый образ компании.' },
      ],
    },
  ],

  опыт: [
    {
      id: 'exp-2026',
      title: 'AI & генеративный дизайн',
      tag: 'Сейчас',
      year: '2026',
      ...PAL.blueCyan,
      icon: 'sparkle',
      kind: 'apps',
      apps: [
        { name: 'Видео и 3D', icon: 'sparkle' },
        { name: 'Фотосессии', icon: 'palette' },
        { name: 'Презентации', icon: 'layers' },
        { name: 'Веб-системы', icon: 'globe' },
      ],
      modalSlides: [
        { bg: '#065F46', fg: '#FFFFFF', label: '2026 · Генеративный пайплайн', note: 'Быстрый продакшен при сохранении уровня.' },
      ],
    },
    {
      id: 'exp-mzta',
      title: 'Ведущий дизайнер · МЗТА',
      tag: 'Индустрия',
      year: '2023–25',
      ...PAL.orangePink,
      icon: 'cpu',
      kind: 'table',
      table: {
        col1: 'Направление',
        col2: 'Итог',
        col3: 'Роль',
        rows: [
          { id: 'Деки руководству', status: '15+ деков', cat: 'Арт-дирекция', open: true },
          { id: '3D-лаборатория', status: 'Релиз', cat: 'UI + 3D' },
          { id: 'Экосистема бренда', status: 'Гайдлайн', cat: 'Система' },
          { id: 'Отраслевые экспо', status: 'Стенды', cat: 'Застройка' },
        ],
      },
      modalSlides: [
        { bg: '#1E3A8A', fg: '#FFFFFF', label: 'МЗТА · Промышленный бренд', note: 'Упаковка сложных решений для ЛПР.' },
      ],
    },
    {
      id: 'exp-web',
      title: 'Сайты под ключ: дизайн + код',
      tag: 'Full-cycle',
      year: '2022–26',
      ...PAL.purpleCoral,
      icon: 'globe',
      kind: 'flow',
      flow: {
        rule: 'stack',
        target: 'Без потерь между макетом и вёрсткой',
        items: [
          { name: 'Next.js + TypeScript', desc: '6+ коммерческих сайтов в продакшене' },
          { name: 'GSAP + WebGL2', desc: 'Сложные скролл-сцены и шейдеры' },
        ],
        elseTarget: 'Готовый быстрый продукт из одних рук',
      },
      modalSlides: [
        { bg: '#4C1D95', fg: '#FFFFFF', label: 'Дизайн-код', note: 'Проектирую, анимирую и собираю сам.' },
      ],
    },
    {
      id: 'exp-eng',
      title: 'Инженерный бэкграунд',
      tag: 'База',
      year: 'Основа',
      ...PAL.orangeAmber,
      icon: 'shield',
      kind: 'bars',
      bars: {
        metrics: [
          { label: 'Погружение в техчасть', filled: 5 },
          { label: 'Структура и нарратив', filled: 5 },
          { label: 'Инфографика данных', filled: 5 },
          { label: 'Скорость итераций', filled: 4 },
        ],
        boxes: [
          { title: 'На одном языке с инженерами', sub: 'Разбираюсь в продукте без долгих брифингов' },
          { title: 'Смысл раньше декора', sub: 'Каждый экран решает конкретную задачу' },
        ],
      },
      modalSlides: [
        { bg: '#9A3412', fg: '#FFFFFF', label: 'Смысл раньше декора', note: 'Убедительные аргументы для инженеров и руководства.' },
      ],
    },
    {
      id: 'exp-collab',
      title: 'Прямая работа с ЛПР',
      tag: 'Процесс',
      year: 'Формат',
      ...PAL.blueEmerald,
      icon: 'layers',
      kind: 'table',
      table: {
        col1: 'Этап',
        col2: 'Темп',
        col3: 'Выход',
        rows: [
          { id: '01 · Бриф и задача', status: '1 день', cat: 'Структура' },
          { id: '02 · Визуал-концепт', status: '2–3 дня', cat: 'Экраны', open: true },
          { id: '03 · Сборка', status: 'Спринт', cat: 'Дизайн / Код' },
          { id: '04 · Передача', status: 'Релиз', cat: 'Исходники' },
        ],
      },
      modalSlides: [
        { bg: '#831843', fg: '#FFFFFF', label: 'Без лишней бюрократии', note: 'Чёткие сроки и понятный результат.' },
      ],
    },
    {
      id: 'exp-track',
      title: '5 лет в коммуникациях',
      tag: 'Опыт',
      year: '2021–26',
      ...PAL.violetOrchid,
      icon: 'chart',
      kind: 'bars',
      bars: {
        metrics: [
          { label: 'B2B-презентации (15+)', filled: 5 },
          { label: 'Веб под ключ (6+)', filled: 4 },
          { label: 'Бренд-системы и экспо', filled: 4 },
          { label: 'AI в продакшене', filled: 5 },
        ],
        boxes: [
          { title: 'Устойчивый визуальный уровень', sub: 'От инвест-питчей до 3D-платформ' },
          { title: 'Москва · Онлайн', sub: 'Прямая связь в Telegram и Max' },
        ],
      },
      modalSlides: [
        { bg: '#27272A', fg: '#FFFFFF', label: 'Опыт в продакшене', note: 'Стабильный уровень качества.' },
      ],
    },
    {
      id: 'exp-stack',
      title: 'Инструменты 2026',
      tag: 'Стек',
      year: 'Tools',
      ...PAL.crimsonOrange,
      icon: 'cpu',
      kind: 'apps',
      apps: [
        { name: 'Figma', icon: 'palette' },
        { name: 'Next.js', icon: 'globe' },
        { name: 'Blender 3D', icon: 'cube' },
        { name: 'AI-модели', icon: 'sparkle' },
      ],
      modalSlides: [
        { bg: '#115E59', fg: '#FFFFFF', label: 'Рабочий стек', note: 'Современные инструменты и живая графика.' },
      ],
    },
  ],
};
