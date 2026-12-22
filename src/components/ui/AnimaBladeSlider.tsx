'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Cube,
  Cpu,
  Globe,
  Stack,
  Sparkle,
  ShieldCheck,
  Palette,
  ChartBar,
  GearSix,
  CheckCircle,
  SquaresFour,
} from '@phosphor-icons/react';
import type { AnimaSlideItem } from '@/data/chapterSlides';

export type { AnimaSlideItem };

function Glyph({
  name,
  size = 18,
}: {
  name: AnimaSlideItem['icon'];
  size?: number;
}) {
  const p = { size, weight: 'duotone' as const };
  switch (name) {
    case 'cube':
      return <Cube {...p} />;
    case 'cpu':
      return <Cpu {...p} />;
    case 'globe':
      return <Globe {...p} />;
    case 'layers':
      return <Stack {...p} />;
    case 'sparkle':
      return <Sparkle {...p} />;
    case 'shield':
      return <ShieldCheck {...p} />;
    case 'palette':
      return <Palette {...p} />;
    case 'chart':
      return <ChartBar {...p} />;
  }
}

interface AnimaBladeSliderProps {
  items: AnimaSlideItem[];
  active: boolean;
  autoplayMs?: number;
  /** Continuous 0..1 scroll-scrubbed progress: 0 = folded deck in depth, 1 = open 3+1+3 3D fan */
  revealRef?: React.MutableRefObject<number>;
  onSelectCase: (item: AnimaSlideItem) => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const smooth01 = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const easeOutCubic = (t: number) => {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
};

function wrapDiff(i: number, pos: number, n: number) {
  let d = (((i - pos) % n) + n) % n;
  if (d >= n / 2) d -= n;
  return d;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

// Abramowitz & Stegun 7.1.26 error function (max error < 1.5e-7)
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

const TILT_SHIFT_CACHE = new Map<string, string>();

/**
 * Generates an exact analytical 2D progressive tilt-shift Gaussian card texture:
 * - Left spine (x = 0): sigma = 0.42 texels -> razor-sharp 90deg corners & vertical edge
 * - Across x -> right: sigma_Y grows smoothly so top & bottom edges soften progressively (zero sharp core line inside halo)
 * - Past glass frame (x_card ~ 96%): dissolves smoothly via Gaussian erfc plume to alpha = 0.000 before texture bounds
 */
function getTiltShiftTexture(cLeft: string, cMid: string, cRight: string): string {
  const key = `${cLeft}|${cMid}|${cRight}`;
  const cached = TILT_SHIFT_CACHE.get(key);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const W = 360;
  const H = 340;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(W, H);
  const data = img.data;

  const rgbL = hexToRgb(cLeft);
  const rgbM = hexToRgb(cMid);
  const rgbR = hexToRgb(cRight);

  // Texture spans width: 126% (left: 0) and height: 136% (top: -18%) of .sg-refcard
  const vTop = 0.18 / 1.36;
  const vBot = 1 - vTop;
  const uRightEdge = 0.965 / 1.26;
  const sigmaRight = 0.068;
  const invSqrt2 = Math.SQRT1_2;

  const colR = new Float32Array(W);
  const colG = new Float32Array(W);
  const colB = new Float32Array(W);
  const colAx = new Float32Array(W);
  const colSigmaY = new Float32Array(W);

  for (let px = 0; px < W; px++) {
    const u = px / (W - 1);
    const xCard = u * 1.26;

    // Vivid 3-stop studio ramp + subtle pastel bloom lift in the right vapor zone
    let r: number;
    let g: number;
    let b: number;
    if (xCard <= 0.24) {
      r = rgbL[0];
      g = rgbL[1];
      b = rgbL[2];
    } else if (xCard <= 0.64) {
      const m = smooth01((xCard - 0.24) / 0.40);
      r = rgbL[0] + (rgbM[0] - rgbL[0]) * m;
      g = rgbL[1] + (rgbM[1] - rgbL[1]) * m;
      b = rgbL[2] + (rgbM[2] - rgbL[2]) * m;
    } else {
      const m = smooth01((xCard - 0.64) / 0.34);
      r = rgbM[0] + (rgbR[0] - rgbM[0]) * m;
      g = rgbM[1] + (rgbR[1] - rgbM[1]) * m;
      b = rgbM[2] + (rgbR[2] - rgbM[2]) * m;
    }

    const bloomLift = smooth01((xCard - 0.68) / 0.42) * 0.16;
    colR[px] = r + (255 - r) * bloomLift;
    colG[px] = g + (255 - g) * bloomLift;
    colB[px] = b + (255 - b) * bloomLift;

    const erfcRight = 0.5 * (1 - erf(((u - uRightEdge) * invSqrt2) / sigmaRight));
    const rightGuard = 1 - smooth01((u - 0.92) / 0.08);
    colAx[px] = erfcRight * rightGuard;

    const p = clamp(u / 0.84, 0, 1.16);
    colSigmaY[px] = 0.0012 + 0.043 * Math.pow(p, 1.55);
  }

  const halfH = Math.ceil(H / 2);
  for (let py = 0; py < halfH; py++) {
    const pyMirror = H - 1 - py;
    const v = py / (H - 1);
    const vGuard = smooth01(v / 0.038);

    for (let px = 0; px < W; px++) {
      const ax = colAx[px];
      if (ax <= 0.0004) continue;

      const denom = Math.SQRT2 * colSigmaY[px];
      const ay = 0.5 * (erf((v - vTop) / denom) - erf((v - vBot) / denom)) * vGuard;
      const alpha = Math.pow(clamp(ax * ay, 0, 1), 0.92);
      if (alpha <= 0.0005) continue;

      const r = clamp(Math.round(colR[px]), 0, 255);
      const g = clamp(Math.round(colG[px]), 0, 255);
      const b = clamp(Math.round(colB[px]), 0, 255);

      // Subtle deterministic dither eliminates 8-bit alpha banding on #0A0A0C dark background
      const dither1 = (((px * 73 + py * 151) & 15) / 15 - 0.5) * 0.9;
      const idx1 = (py * W + px) * 4;
      data[idx1] = r;
      data[idx1 + 1] = g;
      data[idx1 + 2] = b;
      data[idx1 + 3] = clamp(Math.round(alpha * 255 + dither1), 0, 255);

      if (pyMirror !== py) {
        const dither2 = (((px * 73 + pyMirror * 151) & 15) / 15 - 0.5) * 0.9;
        const idx2 = (pyMirror * W + px) * 4;
        data[idx2] = r;
        data[idx2 + 1] = g;
        data[idx2 + 2] = b;
        data[idx2 + 3] = clamp(Math.round(alpha * 255 + dither2), 0, 255);
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL('image/png');
  TILT_SHIFT_CACHE.set(key, url);
  return url;
}

/**
 * Continuous 3D page-turn angle law:
 * - Left stack  (d <= -1): +73deg  -> narrow crisp fin, sharp left spine, all 3 fins fit onscreen!
 * - Outgoing    (d = -0.35): ~+28deg -> tilts away with foreshortened UI (Reference Screenshot 1 left)
 * - Center rest (d = 0):     0deg   -> square monolith (Reference Screenshot 2)
 * - Incoming    (d = +0.55): ~+68deg -> steep prism blade with readable UI (Reference Screenshot 1 right)
 * - Flip apex   (d = +0.78): +90deg -> 0px perpendicular flip
 * - Right stack (d >= +1): +107deg (180-73) -> narrow mirrored fin, sharp right spine, all 3 fins fit onscreen!
 */
function computeAngleDeg(d: number): number {
  if (d <= -1) return 73;
  if (d < 0) return 73 * Math.pow(clamp(-d, 0, 1), 0.88);
  if (d <= 0.55) return 68 * smooth01(d / 0.55);
  if (d <= 0.78) return 68 + 22 * smooth01((d - 0.55) / 0.23);
  if (d < 1.0) return 90 + 17 * smooth01((d - 0.78) / 0.22);
  return 107;
}

export default function AnimaBladeSlider({
  items,
  active,
  autoplayMs = 4600,
  revealRef,
  onSelectCase,
}: AnimaBladeSliderProps) {
  const [displayIndex, setDisplayIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [textures, setTextures] = useState<Record<string, string>>({});

  const stageRef = useRef<HTMLDivElement>(null);
  const leftCurtainRef = useRef<HTMLDivElement>(null);
  const rightCurtainRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frontRefs = useRef<(HTMLDivElement | null)[]>([]);

  const posRef = useRef(0);
  const velRef = useRef(0);
  const targetRef = useRef(0);
  const parkedRef = useRef(false);
  const dragStartRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const n = items.length;
  // Double the ring when n < 10 so all 7 visible slots (-3..+3) PLUS dedicated outgoing (-4) and incoming (+4)
  // slots exist simultaneously — zero mid-transition wraparound teleport!
  const ringItems = n > 0 && n < 10 ? [...items, ...items] : items;
  const ringLen = ringItems.length;

  useEffect(() => {
    const map: Record<string, string> = {};
    for (const item of items) {
      map[item.id] = getTiltShiftTexture(item.cLeft, item.cMid, item.cRight);
    }
    setTextures(map);
  }, [items]);

  const stepTo = (delta: number) => {
    targetRef.current += delta;
    setDisplayIndex(((Math.round(targetRef.current) % n) + n) % n);
  };

  const jumpToDot = (logicalIdx: number) => {
    const curRound = Math.round(targetRef.current);
    const curLogical = ((curRound % n) + n) % n;
    const d = wrapDiff(logicalIdx, curLogical, n);
    if (Math.abs(d) < 0.01) {
      onSelectCase(items[logicalIdx]);
      return;
    }
    targetRef.current = curRound + Math.round(d);
    setDisplayIndex(logicalIdx);
  };

  const jumpToRingSlot = (ringIdx: number) => {
    const curRound = Math.round(targetRef.current);
    const d = wrapDiff(ringIdx, curRound, ringLen);
    const logicalIdx = ringIdx % n;
    if (Math.abs(d) < 0.01) {
      onSelectCase(items[logicalIdx]);
      return;
    }
    targetRef.current = curRound + Math.round(d);
    setDisplayIndex(logicalIdx);
  };

  useEffect(() => {
    if (!active || paused || n <= 1) return;
    const timer = window.setInterval(() => {
      targetRef.current += 1;
      setDisplayIndex(((Math.round(targetRef.current) % n) + n) % n);
    }, autoplayMs);
    return () => window.clearInterval(timer);
  }, [active, paused, n, autoplayMs]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const stiffness = 56;
      const damping = 13.6;
      const force = (targetRef.current - posRef.current) * stiffness;
      velRef.current += (force - velRef.current * damping) * dt;
      posRef.current += velRef.current * dt;

      if (
        Math.abs(targetRef.current - posRef.current) < 0.0006 &&
        Math.abs(velRef.current) < 0.0008
      ) {
        posRef.current = targetRef.current;
        velRef.current = 0;
      }

      const r = revealRef ? clamp(revealRef.current, 0, 1) : 1;

      if (r <= 0.0008) {
        if (!parkedRef.current) {
          parkedRef.current = true;
          if (stageRef.current) {
            stageRef.current.style.opacity = '0';
            stageRef.current.style.filter = 'none';
          }
          if (controlsRef.current) {
            controlsRef.current.style.opacity = '0';
            controlsRef.current.style.pointerEvents = 'none';
            controlsRef.current.style.filter = 'none';
          }
          for (let i = 0; i < ringLen; i++) {
            const el = cardRefs.current[i];
            if (el) el.style.pointerEvents = 'none';
          }
        }
        raf = requestAnimationFrame(tick);
        return;
      }
      parkedRef.current = false;

      if (stageRef.current) {
        const stageOp = smooth01(clamp(r / 0.28, 0, 1));
        stageRef.current.style.opacity = stageOp.toFixed(3);
        stageRef.current.style.filter =
          r < 0.44 ? `blur(${((1 - r / 0.44) * 14).toFixed(1)}px)` : 'none';
      }

      if (controlsRef.current) {
        const ctrlOp = smooth01(clamp((r - 0.42) / 0.46, 0, 1));
        controlsRef.current.style.opacity = ctrlOp.toFixed(3);
        controlsRef.current.style.pointerEvents = ctrlOp > 0.55 ? 'auto' : 'none';
        controlsRef.current.style.filter =
          ctrlOp < 0.98 ? `blur(${((1 - ctrlOp) * 8).toFixed(1)}px)` : 'none';
      }

      const stageW = stageRef.current?.clientWidth || 1280;
      const cardW = cardRefs.current[0]?.offsetWidth || 448;
      const compact = stageW < 860;
      const finScale = compact ? 0.58 : 0.60;
      const finHalfOuter = cardW * finScale * 0.16;
      const leftFirst = compact
        ? 200
        : Math.round(cardW * 0.5 + finHalfOuter + Math.min(52, stageW * 0.038));
      const rightFirst = compact ? 214 : leftFirst + 24;
      const stackStep = compact
        ? 36
        : clamp(Math.round((stageW * 0.445 - rightFirst - finHalfOuter) / 2), 54, 86);
      const centerShift = compact ? 0 : -10;
      const pos = posRef.current;

      // Anchor the #0A0A0C velvet shadow curtains right outside the ±3 resting spines
      const halfStage = stageW * 0.5;
      const leftOuterSpineX = halfStage + centerShift - (leftFirst + 2 * stackStep) - finHalfOuter;
      const rightOuterSpineX = halfStage + centerShift + (rightFirst + 2 * stackStep) + finHalfOuter;
      if (leftCurtainRef.current) {
        const w = Math.max(84, Math.round(leftOuterSpineX + 24));
        leftCurtainRef.current.style.width = `${w}px`;
      }
      if (rightCurtainRef.current) {
        const w = Math.max(84, Math.round(stageW - rightOuterSpineX + 24));
        rightCurtainRef.current.style.width = `${w}px`;
      }

      // Center monolith unfolds slightly ahead on enter, and folds last after wings tuck in on exit
      const rCenter = easeOutCubic(clamp(r / 0.78, 0, 1));

      for (let i = 0; i < ringLen; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = wrapDiff(i, pos, ringLen);
        const abs = Math.abs(d);
        const sign = d < 0 ? -1 : 1;

        if (abs > 4.35) {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          continue;
        }

        // Radial stagger: inner blades fan out before outer blades, and outer blades fold in first
        const wingLag = clamp((abs - 0.4) * 0.105, 0, 0.28);
        const rCard = easeOutCubic(clamp((r - wingLag) / (1 - wingLag), 0, 1));

        const angleOpen = computeAngleDeg(d);
        const angleFolded = abs < 0.5 ? 58 : d < 0 ? 85 : 95;
        const angleMix = abs < 0.5 ? rCenter : rCard;
        const angle = angleFolded + (angleOpen - angleFolded) * angleMix;

        const firstSpan = d < 0 ? leftFirst : rightFirst;
        let txOpen = centerShift;
        if (abs <= 1) {
          txOpen = centerShift + sign * (smooth01(abs) * firstSpan);
        } else {
          txOpen = centerShift + sign * (firstSpan + (abs - 1) * stackStep);
        }

        // Gathered prism stack in center depth when folded (r = 0)
        const txFolded = centerShift + sign * Math.min(abs, 3) * 14;
        const tx = txFolded + (txOpen - txFolded) * rCard;

        // Smooth glide across |d| = 3 -> 4.2 into the velvet side shadow curtains + subtle depth falloff
        const curtainProgress = smooth01((abs - 3.0) / 1.15);
        const tzFolded = abs < 0.5 ? -260 : -340 - Math.min(abs, 3.2) * 46;
        const tz = tzFolded * (1 - rCard) - curtainProgress * 56;
        const rx = 5.5 * (1 - rCard);

        const scaleOpen = abs >= 1 ? finScale : 1 - (1 - finScale) * smooth01(abs);
        const scale = scaleOpen * (0.86 + 0.14 * rCard) * (1 - curtainProgress * 0.06);

        const farOp = 1 - curtainProgress;
        const fanOp = smooth01(clamp((r - wingLag * 0.7) / 0.36, 0, 1));
        const finalOp = farOp * fanOp;
        const zIdx = Math.round(80 - abs * 14);

        el.style.visibility = finalOp <= 0.002 ? 'hidden' : 'visible';
        el.style.transform = `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = finalOp.toFixed(3);
        el.style.zIndex = String(zIdx);
        el.style.pointerEvents = r > 0.72 && abs <= 3.15 && finalOp > 0.15 ? 'auto' : 'none';

        // At rest (|d| >= 1), ALL side fins have 0% UI opacity (pure clean color blades).
        // Front UI softly materializes as center monolith unfolds toward 0deg.
        const front = frontRefs.current[i];
        if (front) {
          const stageWindow = 1 - smooth01((abs - 0.52) / 0.26);
          const angleGuard = angle >= 88 ? 0 : clamp((88 - angle) / 10, 0, 1);
          const unfoldUi = smooth01(clamp((rCenter - 0.28) / 0.62, 0, 1));
          front.style.opacity = (stageWindow * angleGuard * unfoldUi).toFixed(3);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [n, ringLen, revealRef]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragStartRef.current = e.clientX;
    didDragRef.current = false;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(dx) > 12) didDragRef.current = true;
    if (Math.abs(dx) > 44) stepTo(dx < 0 ? 1 : -1);
  };

  return (
    <div
      className="sg-refslider-root"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        dragStartRef.current = null;
      }}
    >
      <div ref={stageRef} className="sg-refslider-stage">
        {/* Optical #0A0A0C velvet side curtains: blades glide out from the right shadow and dissolve into the left shadow */}
        <div ref={leftCurtainRef} aria-hidden="true" className="sg-refslider-curtain sg-refslider-curtain--left" />
        <div ref={rightCurtainRef} aria-hidden="true" className="sg-refslider-curtain sg-refslider-curtain--right" />

        {ringItems.map((item, i) => (
          <div
            key={`${item.id}-slot-${i}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className="sg-refcard"
            role="button"
            tabIndex={i < n ? 0 : -1}
            aria-label={item.title}
            onClick={() => {
              if (didDragRef.current) {
                didDragRef.current = false;
                return;
              }
              jumpToRingSlot(i);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                jumpToRingSlot(i);
              }
            }}
          >
            {/* Analytical 2D Gaussian tilt-shift surface:
                0px sharp left spine & corners -> smooth continuous blur across top/bottom/right with zero strip seams */}
            {textures[item.id] ? (
              <img
                src={textures[item.id]}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="sg-refcard-tex"
              />
            ) : (
              <div
                aria-hidden="true"
                className="sg-refcard-tex-fallback"
                style={{
                  background: `linear-gradient(90deg, ${item.cLeft} 0%, ${item.cMid} 62%, ${item.cRight} 100%)`,
                }}
              />
            )}

            {/* Unified front-plane header + frosted glass UI (0% opacity when docked in side stacks!) */}
            <div
              ref={(el) => {
                frontRefs.current[i] = el;
              }}
              className="sg-refcard-front"
            >
              <div className="sg-refcard-header">
                <span className="sg-refcard-badge">
                  <Glyph name={item.icon} size={15} />
                </span>
                <span className="sg-refcard-heading">{item.title}</span>
              </div>

              <div className="sg-refcard-glass">
                {/* 1. 2x2 App Tiles — exact Reference Screenshot 2 layout (clean icon top-left, 1-line title bottom-left, micro-glyphs bottom-right) */}
                {item.kind === 'apps' && item.apps && (
                  <div className="sg-ref-apps">
                    {item.apps.map((app) => (
                      <div key={app.name} className="sg-ref-app-cell">
                        <div className="sg-ref-app-glyph">
                          <Glyph name={app.icon} size={22} />
                        </div>
                        <div className="sg-ref-app-foot">
                          <span className="sg-ref-app-name">{app.name}</span>
                          <span className="sg-ref-app-micro" aria-hidden="true">
                            <SquaresFour size={10} weight="regular" />
                            <i />
                            <ShieldCheck size={10} weight="regular" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 2. 3-Column Table — exact Reference Screenshot 1 layout */}
                {item.kind === 'table' && item.table && (
                  <div className="sg-ref-table">
                    <div className="sg-ref-thead">
                      <span>{item.table.col1}</span>
                      <span>{item.table.col2}</span>
                      <span>{item.table.col3}</span>
                    </div>
                    {item.table.rows.map((r) => (
                      <div key={r.id} className="sg-ref-trow">
                        <span className="sg-ref-tid">
                          <GearSix size={13} weight="regular" style={{ opacity: 0.8, flexShrink: 0 }} />
                          <span>{r.id}</span>
                        </span>
                        <span>
                          <em className={`sg-ref-pill${r.open ? ' is-open' : ''}`}>{r.status}</em>
                        </span>
                        <span className="sg-ref-tcat">
                          <CheckCircle size={13} weight="duotone" style={{ opacity: 0.82, flexShrink: 0 }} />
                          <span>{r.cat}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. Rule Flow — exact 00:01 layout */}
                {item.kind === 'flow' && item.flow && (
                  <div className="sg-ref-flow">
                    <div className="sg-ref-flow-head">
                      <span className="sg-ref-flow-kw">{item.flow.rule}</span>
                      <span className="sg-ref-flow-chip">{item.flow.target}</span>
                    </div>
                    <div className="sg-ref-flow-list">
                      {item.flow.items.map((it) => (
                        <div key={it.name} className="sg-ref-flow-item">
                          <span className="sg-ref-flow-ico">
                            <Glyph name={item.icon} size={14} />
                          </span>
                          <div className="sg-ref-flow-copy">
                            <strong>{it.name}</strong>
                            <small>{it.desc}</small>
                          </div>
                          <span className="sg-ref-flow-dots">
                            <i /><i />
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="sg-ref-flow-else">
                      <span className="sg-ref-flow-kw">итог</span>
                      <span className="sg-ref-flow-else-txt">{item.flow.elseTarget}</span>
                    </div>
                  </div>
                )}

                {/* 4. Segmented Bars + Stacked Boxes — exact Screenshot 1 right / 00:06 layout */}
                {item.kind === 'bars' && item.bars && (
                  <div className="sg-ref-bars-wrap">
                    <div className="sg-ref-bars-col">
                      {item.bars.metrics.map((m) => (
                        <div key={m.label} className="sg-ref-metric">
                          <span className="sg-ref-metric-lbl">{m.label}</span>
                          <div className="sg-ref-segments">
                            {[0, 1, 2, 3, 4].map((k) => (
                              <i key={k} className={k < m.filled ? 'is-on' : ''} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="sg-ref-boxes-col">
                      {item.bars.boxes.map((b) => (
                        <div key={b.title} className="sg-ref-sidebox">
                          <strong>{b.title}</strong>
                          <small>{b.sub}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        ref={controlsRef}
        className="sg-anima-controls"
        style={
          {
            '--slide-accent': items[displayIndex]?.cMid ?? '#5CF4FF',
          } as React.CSSProperties
        }
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--cgx', `${(e.clientX - rect.left).toFixed(1)}px`);
          e.currentTarget.style.setProperty('--cgy', `${(e.clientY - rect.top).toFixed(1)}px`);
          e.currentTarget.style.setProperty('--cg-op', '1');
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.setProperty('--cg-op', '0');
        }}
      >
        <span className="sg-anima-controls-glare" aria-hidden="true" />

        <button
          type="button"
          className="sg-anima-nav-btn"
          onClick={() => stepTo(-1)}
          aria-label="Предыдущий слайд"
        >
          <ArrowLeft size={15} weight="bold" />
        </button>

        <div className="sg-anima-dots" role="tablist" aria-label="Слайды раздела">
          {items.map((item, i) => {
            const isCurr = i === displayIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isCurr}
                aria-label={item.title}
                className={`sg-anima-dot-btn${isCurr ? ' is-active' : ''}`}
                onClick={() => jumpToDot(i)}
              >
                {isCurr && (
                  <span
                    key={displayIndex}
                    className="sg-anima-dot-fill"
                    style={{
                      animationDuration: `${autoplayMs}ms`,
                      animationPlayState: active && !paused ? 'running' : 'paused',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="sg-anima-nav-btn"
          onClick={() => stepTo(1)}
          aria-label="Следующий слайд"
        >
          <ArrowRight size={15} weight="bold" />
        </button>

        <span className="sg-anima-counter">
          <b>{String(displayIndex + 1).padStart(2, '0')}</b>
          <i>/</i>
          <span>{String(n).padStart(2, '0')}</span>
        </span>
      </div>
    </div>
  );
}
