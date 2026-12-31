import type { ChapterId } from './chapterSlides';

export const HERO_END = 0.068;
export const CH_FULL_DUR = 0.194;
const SLIDER_PLATEAU_OFFSET = 0.104;
export const TILE_RETURN = { start: 0.136, duration: 0.016 } as const;
export const GRID = { scale: 3.32, tilt: 0.072, radius: 0.052, gap: 0.068 } as const;

const catalog: {
  id: ChapterId;
  hidden?: boolean;
  title: string;
  accent: string;
  col: number;
  row: number;
  rotDir: number;
}[] = [
  { id: 'presentations', title: 'Презентации', accent: '#FF8FA8', col: 2, row: 1, rotDir: -1 },
  { id: 'web', title: 'Веб', accent: '#7CD4FD', col: 2, row: 0, rotDir: 1, hidden: true },
  { id: 'brandbook', title: 'Брендбук', accent: '#C98BB9', col: 0, row: 0, rotDir: -1, hidden: true },
  { id: 'branding', title: 'Брендирование', accent: '#F5A66C', col: 2, row: 2, rotDir: 1 },
  { id: 'опыт', title: 'Опыт', accent: '#6EE7B7', col: 0, row: 2, rotDir: -1, hidden: true },
];

export const CHAPTERS = catalog
  .filter((chapter) => !chapter.hidden)
  .map((chapter, i) => ({ ...chapter, num: String(i + 1).padStart(2, '0') }));

export function chapterStart(index: number) {
  return HERO_END + index * CH_FULL_DUR;
}

// The last chapter hands its tile to the footer before the usual grid pullback.
export const SCENE_DURATION = chapterStart(CHAPTERS.length - 1) + TILE_RETURN.start + TILE_RETURN.duration;

// Deep links and the menu should land in the same fully opened slider.
export function chapterProgress(index: number) {
  return (chapterStart(index) + SLIDER_PLATEAU_OFFSET) / SCENE_DURATION;
}

// The sticky viewport can change height as mobile browser controls disappear.
// Navigation and ScrollTrigger must measure the same travel distance.
export function sceneDistance(track: HTMLElement) {
  const stage = track.querySelector<HTMLElement>('.sg-unified-sticky');
  return Math.max(1, track.offsetHeight - (stage?.offsetHeight ?? window.innerHeight));
}
