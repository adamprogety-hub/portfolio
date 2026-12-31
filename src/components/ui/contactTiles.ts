import { GRID } from '@/data/chapters';

// Final poses are in viewport coordinates, measured from the top left.
// Scale is relative to one cell of the grid. Smaller cards sit farther away.
type Tile = {
  id: number;
  portrait: [x: number, y: number];
  landscape: [x: number, y: number];
  scale: number;
  tilt: [x: number, y: number, z: number];
};

export const contactTiles: Tile[] = [
  { id: 0, portrait: [0.06, 0.09], landscape: [0.09, 0.14], scale: 1.02, tilt: [8, -24, 18] },
  { id: 1, portrait: [0.44, 0.21], landscape: [0.37, 0.16], scale: 0.38, tilt: [-20, 15, -12] },
  { id: 2, portrait: [0.84, 0.18], landscape: [0.81, 0.13], scale: 0.76, tilt: [-12, 24, -16] },
  { id: 3, portrait: [0.05, 0.38], landscape: [0.14, 0.5],  scale: 0.44, tilt: [14, 14, -13] },
  { id: 4, portrait: [0.36, 0.74], landscape: [0.34, 0.9],  scale: 0.68, tilt: [12, -18, 12] },
  { id: 5, portrait: [1.01, 0.57], landscape: [0.91, 0.45], scale: 0.54, tilt: [-12, -14, 15] },
  { id: 6, portrait: [0, 0.79],    landscape: [0.04, 0.86], scale: 0.93, tilt: [14, 20, -20] },
  { id: 7, portrait: [0.63, 0.79], landscape: [0.63, 0.85], scale: 0.33, tilt: [18, -20, -8] },
  { id: 8, portrait: [0.97, 0.84], landscape: [0.94, 0.88], scale: 1.12, tilt: [-15, -21, 18] },
];

// Transparent planes must be composited from back to front.
contactTiles.sort((a, b) => a.scale - b.scale);

export function smoothStep(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

const radians = Math.PI / 180;
const cos = Math.cos(-GRID.tilt);
const sin = Math.sin(-GRID.tilt);
const pitch = (1 + GRID.gap) / GRID.scale;

export function contactPose(
  tile: Tile,
  progress: number,
  width: number,
  height: number,
  time: number,
  pointer: { x: number; y: number },
  reduced: boolean,
) {
  const { id, scale, tilt } = tile;
  const aspect = width / height;
  const [tx, ty] = aspect < 1 ? tile.portrait : tile.landscape;

  // Invert the shader camera so the first frame coincides with the 3×3 grid.
  const col = (id % 3 - 1) * pitch;
  const row = (1 - Math.floor(id / 3)) * pitch;
  const fromX = cos * col - sin * row / aspect;
  const fromY = sin * col * aspect + cos * row;

  // The centre clears first. Each layer settles at its own scroll position.
  const delay = id === 4 ? 0 : 0.04 + scale * 0.075;
  const t = smoothStep((progress - delay) / 0.86);
  const phase = id * 2.4 + time * (0.46 + scale * 0.21);
  const drift = reduced ? 0 : Math.min(width, height, 850) * 0.019 * scale;
  const dx = drift * (Math.cos(phase) - (pointer.x - 0.5) * 3.6 * scale);
  const dy = drift * (Math.sin(phase * 1.17) - (pointer.y - 0.5) * 3.6 * scale);
  const roll = reduced ? 0 : 0.027 * Math.sin(phase * 0.83);
  // Carry the near planes a little farther with the final part of the scroll.
  const parallax = reduced ? 0 : (1 - smoothStep((progress - 0.42) / 0.68)) * 0.055 * scale ** 2;

  return {
    x: fromX + (tx - 0.5 + dx / width - fromX) * t,
    y: fromY + (0.5 - ty - parallax + dy / height - fromY) * t,
    distance: 1 / (1 + (scale - 1) * t),
    blur: (0.02 + 0.84 * Math.max(0, 0.98 - scale) ** 2) * t,
    rx: tilt[0] * radians * t,
    ry: tilt[1] * radians * t,
    rz: -GRID.tilt + (tilt[2] * radians + roll + GRID.tilt) * t,
    alpha: 1 - (0.81 - scale * 0.63) * t,
  };
}
