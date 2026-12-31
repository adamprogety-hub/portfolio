export type ProductId = 'cofer' | 'diary' | 'desk' | 'wall';

export interface Product {
  kind: 'product';
  id: ProductId;
  title: string;
  // The cover pairs the first two studio shots. The transparent cutout
  // doubles as the poster while the WebGL scene is loading.
  shots: [file: string, label: string][];
}

export interface BrandFilm {
  kind: 'film';
  id: 'gifts';
  title: string;
  duration: string;
}

export type BrandItem = Product | BrandFilm;
export const COLLECTION = '/branding/mzta';

export const BRANDING: BrandItem[] = [
  {
    kind: 'product', id: 'cofer', title: 'Кофер',
    shots: [
      ['front', 'Кофер с гравировкой МЗТА'],
      ['logo', 'Гравировка на корпусе'],
      ['open', 'Кофер со снятой крышкой'],
      ['lid', 'Прозрачная крышка и уплотнитель'],
      ['hero', 'Красный лак при боковом освещении'],
    ],
  },
  {
    kind: 'product', id: 'diary', title: 'Ежедневник',
    shots: [
      ['cover', 'Ежедневник A5 с красным клапаном'],
      ['detail', 'Тиснение юбилейного знака'],
      ['angle', 'Красный обрез и закладка'],
      ['magnet', 'Магнитная застёжка'],
      ['spread', 'Разворот ежедневника'],
    ],
  },
  {
    kind: 'product', id: 'desk', title: 'Календарь-домик',
    shots: [
      ['angle', 'Настольный календарь на 2026 год'],
      ['wire', 'Пружина и календарная сетка'],
      ['cover', 'Обложка календаря'],
      ['fold', 'Конструкция подставки'],
      ['january', 'Оборотная сторона с тремя месяцами'],
    ],
  },
  {
    kind: 'product', id: 'wall', title: 'Настенный календарь',
    shots: [
      ['front', 'Настенный календарь с тремя блоками'],
      ['january', 'Январский блок с указателем даты'],
      ['angle', 'Календарь в перспективе'],
      ['header', 'Верхний блок с юбилейной графикой'],
      ['detail', 'Указатель даты крупным планом'],
    ],
  },
  { kind: 'film', id: 'gifts', title: 'Вручение подарков', duration: '2:29' },
];
