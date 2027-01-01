'use client';

import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { GRID } from '@/data/chapters';
import { contactPose, contactTiles, smoothStep } from './contactTiles';

export interface GridCameraState {
  camScale: number;     // 1.0 = single tile fills viewport, 3.3 = full 3x3 grid
  camRot: number;       // radians
  camOffsetX: number;   // in tile units relative to center tile (1,1)
  camOffsetY: number;   // in tile units (+Y up in GL)
  focusCol: number;     // 0..2
  focusRow: number;     // 0..2 (0 = top, 2 = bottom)
  dimSiblings: number;  // 0 = all bright, 1 = siblings dimmed deeply
  cornerRadius: number; // 0 = sharp full-bleed, ~0.048 = rounded cards
  opacity: number;      // 0..1 global shader fade
  contact: number;      // 0..1 pull back from the last chapter, then separate the tiles
  paused: boolean;
  requestFrame?: () => void;
}

export interface TileOverlayRect {
  x: number;
  y: number;
  width: number;
  height: number;
  radiusPx: number;
}

interface ShaderGridCanvasProps {
  cameraRef: React.MutableRefObject<GridCameraState>;
  heroColors: [string, string, string];
  onFocusRect?: (rect: TileOverlayRect) => void;
  className?: string;
  style?: CSSProperties;
}

const VERTEX = `#version 300 es
uniform vec2 uResolution;
uniform float uCamScale;
uniform highp int uTile; // -1 draws the whole grid
uniform vec4 uCard;     // projected centre, distance, defocus radius
uniform vec4 uPose;     // Euler angles, opacity
out vec2 vUv;

mat2 rotateBy(float angle) {
  float c = cos(angle), s = sin(angle);
  return mat2(c, s, -s, c);
}

void main() {
  vec2 uv = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  if (uTile < 0) {
    vUv = uv;
    gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
    return;
  }

  // Extend the geometry past the rounded edge to carry its out-of-focus halo.
  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  vUv = 0.5 + (uv - 0.5) * (1.04 + 2.0 * uCard.w);
  vec3 p = vec3((vUv - 0.5) * aspect / uCamScale, 0.0);
  p.yz = rotateBy(uPose.x) * p.yz;
  p.xz = rotateBy(uPose.y) * p.xz;
  p.xy = rotateBy(uPose.z) * p.xy;
  float perspective = min(0.7, 1.5 / aspect.x);
  gl_Position = vec4(2.0 * (uCard.xy * uCard.z + p.xy / aspect), 0.0, uCard.z - p.z * perspective);
}`;

// Single-pass WebGL2 3x3 grid of 9 distinct, sculptural, grainy 3D cloth-fold shaders.
// Zero CSS radial gradients, zero repeating SVG noise — every tile is real GLSL with
// domain-warped 3D simplex noise, soft specular ridge lighting, SDF rounded corners,
// and true per-pixel animated film grain.
const FRAGMENT = `#version 300 es
precision highp float;

in vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform highp int uTile;
uniform vec4 uCard;
uniform vec4 uPose;

uniform float uCamScale;
uniform float uCamRot;
uniform vec2 uCamOffset;
uniform vec2 uFocusTile; // (col, row) where row 0 is top, 2 is bottom
uniform float uDimSiblings;
uniform float uCornerRadius;
uniform float uGap;
uniform float uOpacity;

uniform vec3 uHeroC1;
uniform vec3 uHeroC2;
uniform vec3 uHeroC3;

out vec4 outColor;

vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float roundedBoxSDF(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void getTilePalette(
  int id,
  out vec3 cShadow,
  out vec3 cMid,
  out vec3 cHigh,
  out vec3 cShift,
  out float angle,
  out float seed,
  out float freq
) {
  // 9 distinct, high-contrast, dark-editorial ShaderGradient palettes (no twin neighbors)
  if (id == 0) {
    // 03 БРЕНДБУК — Midnight Violet, Electric Indigo & Orchid Silk
    cShadow = vec3(0.075, 0.032, 0.145);
    cMid    = vec3(0.41, 0.17, 0.86);
    cHigh   = vec3(0.96, 0.50, 0.86);
    cShift  = vec3(0.16, 0.10, 0.52);
    angle = -0.62; seed = 11.4; freq = 0.72;
  } else if (id == 1) {
    // Companion — Obsidian Ink, Slate Steel & Chrome Pearl
    cShadow = vec3(0.052, 0.062, 0.095);
    cMid    = vec3(0.24, 0.34, 0.56);
    cHigh   = vec3(0.86, 0.89, 0.96);
    cShift  = vec3(0.42, 0.45, 0.58);
    angle = 0.68; seed = 23.1; freq = 0.66;
  } else if (id == 2) {
    // 02 ВЕБ — Deep Abyss, Electric Cobalt & Glacier Cyan
    cShadow = vec3(0.024, 0.062, 0.175);
    cMid    = vec3(0.05, 0.36, 0.98);
    cHigh   = vec3(0.32, 0.94, 0.98);
    cShift  = vec3(0.04, 0.44, 0.56);
    angle = 0.50; seed = 37.7; freq = 0.76;
  } else if (id == 3) {
    // Companion — Forest Espresso, Olive Moss & Chartreuse Linen
    cShadow = vec3(0.045, 0.095, 0.065);
    cMid    = vec3(0.18, 0.40, 0.25);
    cHigh   = vec3(0.76, 0.89, 0.58);
    cShift  = vec3(0.46, 0.42, 0.18);
    angle = -0.74; seed = 49.3; freq = 0.68;
  } else if (id == 4) {
    // CENTER (1,1): 00 HERO / 01 ПРЕЗЕНТАЦИИ — LIVE USER PRESET + deep velvet fold shadows
    cShadow = clamp(uHeroC1 * 0.16 + vec3(0.055, 0.018, 0.075), 0.0, 1.0);
    cMid    = uHeroC1;
    cHigh   = uHeroC2;
    cShift  = mix(uHeroC3, uHeroC1 * 0.62 + vec3(0.18, 0.06, 0.32), 0.42);
    angle = -0.54; seed = 3.2; freq = 0.74;
  } else if (id == 5) {
    // Companion — Wine Ink, Garnet Crimson & Warm Blush
    cShadow = vec3(0.135, 0.028, 0.068);
    cMid    = vec3(0.68, 0.13, 0.30);
    cHigh   = vec3(0.99, 0.64, 0.62);
    cShift  = vec3(0.32, 0.11, 0.34);
    angle = 0.78; seed = 61.9; freq = 0.70;
  } else if (id == 6) {
    // 05 ОПЫТ — Abyssal Pine, Saturated Teal & Aquamarine Mist
    cShadow = vec3(0.018, 0.082, 0.080);
    cMid    = vec3(0.04, 0.50, 0.40);
    cHigh   = vec3(0.36, 0.96, 0.80);
    cShift  = vec3(0.05, 0.30, 0.48);
    angle = -0.46; seed = 73.5; freq = 0.72;
  } else if (id == 7) {
    // Companion — Noir Plum, Electric Berry & Lilac Cream
    cShadow = vec3(0.095, 0.028, 0.118);
    cMid    = vec3(0.64, 0.13, 0.54);
    cHigh   = vec3(0.96, 0.62, 0.88);
    cShift  = vec3(0.30, 0.12, 0.58);
    angle = 0.56; seed = 85.2; freq = 0.70;
  } else {
    // 04 БРЕНДИРОВАНИЕ — Charred Espresso, Fiery Vermilion & Molten Gold
    cShadow = vec3(0.125, 0.036, 0.018);
    cMid    = vec3(0.92, 0.27, 0.06);
    cHigh   = vec3(1.00, 0.76, 0.36);
    cShift  = vec3(0.54, 0.12, 0.09);
    angle = -0.64; seed = 97.6; freq = 0.74;
  }
}

vec3 shadeTile(vec2 localUv, vec2 aspectVec, int id, float time, vec2 ptr, float defocus) {
  vec3 cShadow, cMid, cHigh, cShift;
  float ang, seed, freq;
  getTilePalette(id, cShadow, cMid, cHigh, cShift, ang, seed, freq);

  vec2 p = (localUv - 0.5) * aspectVec;
  // Soft liquid lens bend toward pointer
  vec2 ptrDelta = p - (ptr - 0.5) * aspectVec * 0.6;
  float ptrPull = exp(-dot(ptrDelta, ptrDelta) * 2.4);
  p += (ptr - 0.5) * 0.11 + ptrDelta * ptrPull * -0.06;

  float ca = cos(ang);
  float sa = sin(ang);
  vec2 rp = mat2(ca, -sa, sa, ca) * p;

  // Dynamic liquid flow speed
  float t = time * 0.23 + seed;

  // Stage 1: organic low-frequency silk displacement
  vec2 q = vec2(
    snoise(vec3(rp * (0.95 * freq) + vec2(t * 0.42, -t * 0.28), t * 0.36)),
    snoise(vec3(rp * (1.05 * freq) + vec2(-t * 0.31, t * 0.39) + 5.2, t * 0.34))
  );

  // Stage 2: nested domain warp + gentle rotational swirl (deep sculptural cloth bends)
  float swirlAng = (q.x - q.y) * 0.46 + sin(t * 0.35 + length(rp) * 1.4) * 0.16;
  float cs = cos(swirlAng);
  float ss = sin(swirlAng);
  vec2 rWarpInput = mat2(cs, -ss, ss, cs) * (rp + q * 0.38);

  vec2 r = vec2(
    snoise(vec3(rWarpInput * (1.35 * freq) + q * 0.65 + vec2(1.7, 9.2), t * 0.44)),
    snoise(vec3(rWarpInput * (1.42 * freq) - q * 0.58 + vec2(8.3, 2.8), t * 0.48))
  );

  vec2 warped = rp + q * 0.30 + r * 0.24;

  // Flowing chiaroscuro ribbon geometry with dramatic dark valleys & bright crests
  float creaseCoord = warped.x * 1.05 - warped.y * 0.46 + r.x * 0.34;
  float baseFlow = smoothstep(-0.82, 0.72, creaseCoord);

  // Secondary shifting color wave for richer internal color dynamics
  float colorWave = smoothstep(-0.55, 0.65, sin(warped.y * 1.85 + r.y * 1.35 + t * 0.45));

  // Primary sweeping silk highlight crest + tighter secondary caustic fold (softens smoothly during optical dissolve)
  float mainSharp = mix(5.6, 1.45, defocus);
  float secSharp = mix(7.8, 1.75, defocus);
  float mainRibbon = exp(-pow(warped.x * 0.96 + warped.y * 0.42 + q.x * 0.28 + 0.06, 2.0) * mainSharp);
  float secondRibbon = exp(-pow(warped.x * 0.68 - warped.y * 0.88 + r.y * 0.32 - 0.34, 2.0) * secSharp);

  // Deep sculptural self-shadow troughs curving alongside the bright crests
  float valley1 = smoothstep(0.18, 0.88, abs(sin(warped.x * 1.65 + warped.y * 0.75 + q.y * 1.15)));
  float valley2 = smoothstep(-0.25, 0.85, q.x * 0.55 - r.x * 0.65);
  float shadowMask = mix(mix(0.32, 0.58, defocus), 1.0, valley1 * 0.65 + valley2 * 0.35);

  vec3 baseCol = mix(cShadow, cMid, smoothstep(0.04, 0.90, baseFlow));
  baseCol = mix(baseCol, cShift, colorWave * 0.46);
  // Carve dramatic dark troughs before adding luminous crests
  vec3 col = mix(cShadow * 0.9, baseCol, shadowMask);

  float crestMix = clamp(mainRibbon * 0.92 + secondRibbon * 0.56, 0.0, 1.0);
  col = mix(col, cHigh, crestMix);

  // Soft velvet crest bloom (capped gently so highlights feel frosted/matte, never harsh neon)
  float softBloom = pow(clamp(mainRibbon, 0.0, 1.0), 2.4) * 0.14;
  col += mix(cHigh, vec3(0.96, 0.94, 0.92), 0.38) * softBloom;

  // Atmospheric dark corner & edge depth for rich gallery chiaroscuro
  float edgeDist = length((localUv - 0.5) * vec2(1.06, 1.14));
  col *= 1.0 - smoothstep(0.46, 1.08, edgeDist) * 0.28;

  // Subtle matte frosted-glass curve: velvety lifted blacks + soft highlight rolloff
  col = col / (1.0 + col * 0.16);
  col = mix(col, vec3(0.055, 0.052, 0.062) + col * 0.88, 0.14);

  return clamp(col, 0.0, 1.0);
}

void main() {
  vec3 bgObsidian = vec3(0.039, 0.039, 0.047); // #0A0A0C
  vec2 aspectVec = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);

  // World position in tile units (center tile (1,1) spans [-0.5, 0.5] x [-0.5, 0.5])
  vec2 centered = vUv - 0.5;
  // Rotate in aspect-corrected space so tilted rectangles stay perfectly rectangular!
  vec2 phys = centered * aspectVec;
  float cr = cos(-uCamRot);
  float sr = sin(-uCamRot);
  vec2 rotPhys = mat2(cr, -sr, sr, cr) * phys;
  vec2 world = (rotPhys / aspectVec) * uCamScale + uCamOffset;

  // Tile spacing includes gutter
  float pitch = 1.0 + uGap;
  // Shift so cell (1,1) is centered at world (0,0)
  vec2 gridPos = world / pitch;
  vec2 cellIdxFloat = floor(gridPos + 0.5);
  vec2 localCentered = (gridPos - cellIdxFloat) * pitch; // [-pitch/2 .. pitch/2]

  // Convert GL row (+Y up -> top row is +1, bottom row is -1) into logical col/row (0..2)
  int col = int(cellIdxFloat.x) + 1;
  int row = 1 - int(cellIdxFloat.y);
  if (uTile >= 0) {
    localCentered = vUv - 0.5;
    col = uTile % 3;
    row = uTile / 3;
  }

  vec3 color = bgObsidian;
  float alpha = uTile < 0 ? 1.0 : 0.0;
  float grainAmp = 0.016; // Whisper-soft noise in dark void so #0A0A0C stays rich obsidian

  if (col >= 0 && col <= 2 && row >= 0 && row <= 2) {
    int id = row * 3 + col;

    // Aspect-correct rounded box SDF with analytical AA (zero fwidth quad spikes across cell seams!)
    vec2 boxHalf = vec2(0.5, 0.5) * aspectVec;
    vec2 pBox = localCentered * aspectVec;
    float r = uCornerRadius * min(aspectVec.x, aspectVec.y);
    float d = roundedBoxSDF(pBox, boxHalf, r);
    float aa = max((uCamScale * 1.15) / max(uResolution.y, 1.0), 0.0018);
    if (uTile >= 0) aa = max(aa * uCard.z, uCard.w * min(aspectVec.x, 1.0));
    float mask = 1.0 - smoothstep(-aa, aa, d);

    if (mask > 0.001) {
      float defocus = 1.0 - smoothstep(0.08, 0.98, clamp(uOpacity, 0.0, 1.0));
      if (uTile >= 0) defocus = max(defocus, smoothstep(0.0, 0.27, uCard.w));
      vec2 localUv = localCentered + 0.5;
      // Preserve the scale of the folds on the short axis in portrait too.
      vec2 shaderAspect = aspectVec / min(aspectVec.x, 1.0);
      vec3 tileCol = shadeTile(localUv, shaderAspect, id, uTime, uPointer, defocus);

      // Subtle inner hairline rim for crisp optical card edges when zoomed out
      float rim = smoothstep(-0.012, -0.0015, d) * smoothstep(0.0, 0.04, uCornerRadius);
      tileCol += vec3(rim * 0.05 * (1.0 - defocus));

      // Dim non-focus siblings smoothly during lock-ins
      float distFocus = abs(float(col) - uFocusTile.x) + abs(float(row) - uFocusTile.y);
      float isFocus = distFocus < 0.1 ? 1.0 : 0.0;
      float dimFactor = mix(1.0, mix(0.11, 1.0, isFocus), uDimSiblings);
      tileCol *= dimFactor;

      // Tactile dual-layer matte frosted-glass grain inside cards, softens cleanly during optical dissolve
      grainAmp = mix(0.012, mix(0.026, 0.118, mix(1.0, isFocus, uDimSiblings)), mask) * mix(1.0, 0.32, defocus);

      if (uTile >= 0) {
        alpha = mask * uPose.w;
        color = tileCol;
      } else {
        color = mix(bgObsidian, tileCol, mask);
      }
    }
  }

  // Dual-layer matte finish: crisp micro film grain + subtle softer frosted-acrylic texture
  float fineGrain = hash12(gl_FragCoord.xy + fract(uTime * 0.85) * 137.0) - 0.5;
  float softGrain = hash12(floor(gl_FragCoord.xy * 0.5) + fract(uTime * 0.35) * 91.0) - 0.5;
  float grain = (fineGrain * 0.72 + softGrain * 0.28) * grainAmp;
  color = clamp(color + grain, 0.0, 1.0);

  vec3 finalCol = mix(bgObsidian, color, clamp(uOpacity, 0.0, 1.0));
  outColor = vec4(finalCol, alpha);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [1, 0.26, 0.04];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export default function ShaderGridCanvas({
  cameraRef,
  heroColors,
  onFocusRect,
  className = '',
  style,
}: ShaderGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const palette = useMemo(() => heroColors.map(hexToRgb), [heroColors]);
  const heroColorsRef = useRef(palette);
  const onFocusRectRef = useRef(onFocusRect);
  useEffect(() => {
    heroColorsRef.current = palette;
    onFocusRectRef.current = onFocusRect;
  }, [palette, onFocusRect]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      gl.deleteProgram(prog);
      return;
    }
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const loc = {
      res: gl.getUniformLocation(prog, 'uResolution'),
      time: gl.getUniformLocation(prog, 'uTime'),
      ptr: gl.getUniformLocation(prog, 'uPointer'),
      tile: gl.getUniformLocation(prog, 'uTile'),
      card: gl.getUniformLocation(prog, 'uCard'),
      pose: gl.getUniformLocation(prog, 'uPose'),
      camScale: gl.getUniformLocation(prog, 'uCamScale'),
      camRot: gl.getUniformLocation(prog, 'uCamRot'),
      camOffset: gl.getUniformLocation(prog, 'uCamOffset'),
      focusTile: gl.getUniformLocation(prog, 'uFocusTile'),
      dimSiblings: gl.getUniformLocation(prog, 'uDimSiblings'),
      cornerRadius: gl.getUniformLocation(prog, 'uCornerRadius'),
      gap: gl.getUniformLocation(prog, 'uGap'),
      opacity: gl.getUniformLocation(prog, 'uOpacity'),
      c1: gl.getUniformLocation(prog, 'uHeroC1'),
      c2: gl.getUniformLocation(prog, 'uHeroC2'),
      c3: gl.getUniformLocation(prog, 'uHeroC3'),
    };

    const [curC1, curC2, curC3] = heroColorsRef.current.map(color => color.slice());
    const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const cam = cameraRef.current;

    let raf = 0;
    let time = 3.2;
    let last = 0;
    let visible = true;
    let cleared = false;
    let resized = true;
    gl.clearColor(10 / 255, 10 / 255, 12 / 255, 1);
    let cssW = 1440;
    let cssH = 900;
    let pixelBudget = Infinity;
    let slowFrames = 0;
    let slowTime = 0;

    const sizeBuffer = () => {
      const adaptiveDpr = Math.max(0.6, Math.sqrt(pixelBudget / (cssW * cssH)));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5, adaptiveDpr);
      const width = Math.max(1, Math.round(cssW * dpr));
      const height = Math.max(1, Math.round(cssH * dpr));
      if (width === canvas.width && height === canvas.height) return;
      canvas.width = width;
      canvas.height = height;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      cssW = Math.max(1, parent.clientWidth);
      cssH = Math.max(1, parent.clientHeight);
      sizeBuffer();
      resized = true;
      wake();
    };

    // Adjust only the procedural texture after sustained missed frames.
    // Ignore isolated stalls and keep a floor for the grain and tile edges.
    const tuneResolution = (elapsed: number) => {
      if (elapsed < 26) {
        slowFrames = slowTime = 0;
        return;
      }
      slowFrames++;
      slowTime += Math.min(elapsed, 160);
      if (slowFrames < 8) return;
      const pixels = canvas.width * canvas.height;
      const target = Math.max(400_000, pixels * (20 * slowFrames / slowTime));
      slowFrames = slowTime = 0;
      if (target < pixels * 0.9 && target < pixelBudget) {
        pixelBudget = target;
        sizeBuffer();
      }
    };

    const onMove = (e: PointerEvent | Touch) => {
      ptr.tx = Math.max(0, Math.min(1, e.clientX / Math.max(window.innerWidth, 1)));
      ptr.ty = Math.max(0, Math.min(1, 1 - e.clientY / Math.max(window.innerHeight, 1)));
    };

    // Native scrolling cancels pointermove. Follow the finger passively and
    // ease back to neutral when it lifts without taking over the gesture.
    const onTouch = (e: TouchEvent) => {
      if (cameraRef.current.contact <= 0) return;
      if (e.touches.length === 1) onMove(e.touches[0]);
      else ptr.tx = ptr.ty = 0.5;
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      // Keep the last frame under the form. Resizing clears the WebGL
      // buffer, so render once even while paused after e.g. a rotation.
      if (cam.paused && !resized) return;
      resized = false;
      if (cam.opacity === 0 && !onFocusRectRef.current) {
        if (!cleared) gl.clear(gl.COLOR_BUFFER_BIT);
        cleared = true;
        return;
      }
      cleared = false;
      const still = cam.paused || (reducedMotion.matches && cam.contact > 0);
      if (last && !still) tuneResolution(now - last);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!still) time += dt;

      const [t1, t2, t3] = heroColorsRef.current;
      const lerp = 1 - Math.exp(-dt * 4.2);
      for (let i = 0; i < 3; i++) {
        curC1[i] += (t1[i] - curC1[i]) * lerp;
        curC2[i] += (t2[i] - curC2[i]) * lerp;
        curC3[i] += (t3[i] - curC3[i]) * lerp;
      }
      if (!still) {
        ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 3.0));
        ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 3.0));
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      const pull = smoothStep(cam.contact / 0.32);
      const spread = (cam.contact - 0.38) / 0.56;
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform1f(loc.time, time);
      gl.uniform2f(loc.ptr, ptr.x, ptr.y);
      gl.uniform1f(loc.camScale, cam.camScale + (GRID.scale - cam.camScale) * pull);
      gl.uniform1f(loc.camRot, cam.camRot + (GRID.tilt - cam.camRot) * pull);
      gl.uniform2f(loc.camOffset, cam.camOffsetX * (1 - pull), cam.camOffsetY * (1 - pull));
      gl.uniform2f(loc.focusTile, cam.focusCol, cam.focusRow);
      gl.uniform1f(loc.dimSiblings, cam.dimSiblings);
      gl.uniform1f(loc.cornerRadius, cam.cornerRadius + (GRID.radius - cam.cornerRadius) * pull);
      gl.uniform1f(loc.gap, GRID.gap);
      gl.uniform1f(loc.opacity, cam.opacity);
      gl.uniform3fv(loc.c1, curC1);
      gl.uniform3fv(loc.c2, curC2);
      gl.uniform3fv(loc.c3, curC3);
      if (spread <= 0) {
        gl.uniform1i(loc.tile, -1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else {
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        for (const tile of contactTiles) {
          const pose = contactPose(tile, spread, cssW, cssH, time, ptr, still);
          gl.uniform1i(loc.tile, tile.id);
          gl.uniform4f(loc.card, pose.x, pose.y, pose.distance, pose.blur);
          gl.uniform4f(loc.pose, pose.rx, pose.ry, pose.rz, pose.alpha);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.disable(gl.BLEND);
      }

      // Compute exact screen rect of center tile (1,1) for pixel-locked macOS window overlay
      if (onFocusRectRef.current) {
        const w = cssW / cam.camScale;
        const h = cssH / cam.camScale;
        const cx = (0.5 - cam.camOffsetX / cam.camScale) * cssW;
        const cy = (0.5 + cam.camOffsetY / cam.camScale) * cssH;
        const radiusPx = cam.cornerRadius * Math.min(w, h);
        onFocusRectRef.current({ x: cx - w * 0.5, y: cy - h * 0.5, width: w, height: h, radiusPx });
      }

      if (!still) raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const wake = () => {
      if (!resized && (cam.paused || (cleared && !cam.opacity && !onFocusRectRef.current))) return;
      if (visible && !document.hidden && !raf) {
        last = 0;
        slowFrames = slowTime = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    cam.requestFrame = wake;
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      wake();
    });
    io.observe(canvas);

    document.addEventListener('visibilitychange', wake);
    reducedMotion.addEventListener('change', wake);
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', onTouch, { passive: true });
    window.addEventListener('touchcancel', onTouch, { passive: true });
    resize();

    return () => {
      cancelAnimationFrame(raf);
      delete cam.requestFrame;
      reducedMotion.removeEventListener('change', wake);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', onTouch);
      window.removeEventListener('touchcancel', onTouch);
      gl.deleteProgram(prog);
    };
  }, [cameraRef]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        ...style,
      }}
    />
  );
}
