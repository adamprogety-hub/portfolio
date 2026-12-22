'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUp } from '@phosphor-icons/react';
import ShaderGridCanvas, { type GridCameraState } from '../ui/ShaderGridCanvas';
import ContactPeelDock from '../ui/ContactPeelDock';
import AnimaBladeSlider, { type AnimaSlideItem } from '../ui/AnimaBladeSlider';
import MonochromeCaseModal, { type MonoSlide } from '../ui/MonochromeCaseModal';
import { useOrbSync } from '../ui/OrbChoreography';
import { CHAPTER_SLIDES, type ChapterId } from '@/data/chapterSlides';

gsap.registerPlugin(ScrollTrigger);

interface HeroPreset {
  num: string;
  name: string;
  subtitle: string;
  colors: [string, string, string];
  orbColors: [string, string, string];
}

const presets: HeroPreset[] = [
  {
    num: '00',
    name: 'Портфолио',
    subtitle:
      'Оживляю визуальную коммуникацию. Презентации, веб-сайты, брендбуки и генеративный дизайн для компаний, которым важен уровень.',
    colors: ['#FF450E', '#FFA0CE', '#FF9F4A'],
    orbColors: ['#FF430A', '#FF8FA8', '#1A0B2E'],
  },
  {
    num: '01',
    name: 'Презентации',
    subtitle:
      'Питч-деки для топ-менеджмента, инвестиционные материалы и сложная B2B-инфографика с выверенным нарративом.',
    colors: ['#0088FF', '#56FFCC', '#162870'],
    orbColors: ['#0096FF', '#56FFCC', '#0B1638'],
  },
  {
    num: '02',
    name: 'Веб-системы',
    subtitle:
      'Живые сайты, интерактивные конфигураторы и 3D-лаборатории под ключ — от дизайн-системы до продакшена.',
    colors: ['#7C3AED', '#FF6EC7', '#1B1145'],
    orbColors: ['#7C3AED', '#FF6EC7', '#140B2E'],
  },
  {
    num: '03',
    name: 'Брендинг',
    subtitle:
      'Брендбуки, упаковка, выставочные носители и AI-кампании — цельный визуальный язык в каждой точке контакта.',
    colors: ['#E0430A', '#FFD166', '#210F0A'],
    orbColors: ['#FF430A', '#FFD166', '#1A0D08'],
  },
];

// ALL 5 chapters share the unified choreography:
// 3x3 tilted gallery -> full-bleed color title -> calm in-place blur+fade dissolve to #0A0A0C + header "/ Title"
// -> 3D fan blade slider unfolds -> folds back -> browser refills with original chapter shader -> pulls out to 3x3 gallery
const CHAPTERS: {
  id: ChapterId;
  num: string;
  title: string;
  accent: string;
  col: number;
  row: number;
  rotDir: number;
}[] = [
  { id: 'presentations', num: '01', title: 'Презентации', accent: '#FF8FA8', col: 2, row: 1, rotDir: -1 },
  { id: 'web', num: '02', title: 'Веб', accent: '#7CD4FD', col: 2, row: 0, rotDir: 1 },
  { id: 'brandbook', num: '03', title: 'Брендбук', accent: '#C98BB9', col: 0, row: 0, rotDir: -1 },
  { id: 'branding', num: '04', title: 'Брендирование', accent: '#F5A66C', col: 2, row: 2, rotDir: 1 },
  { id: 'опыт', num: '05', title: 'Опыт', accent: '#6EE7B7', col: 0, row: 2, rotDir: -1 },
];

const GAP = 0.068;
const PITCH = 1.0 + GAP;
const HERO_END = 0.068;
const CH_FULL_DUR = 0.194; // Chapters 01..04 (includes post-slider shader refill + 3x3 pullback); 05 Опыт occupies remaining 0.156 -> 1.000

const tileWorld = (col: number, row: number) => ({
  x: (col - 1) * PITCH,
  y: (1 - row) * PITCH,
});

interface ModalState {
  title: string;
  category: string;
  slides: MonoSlide[];
}

export default function UnifiedPortfolioExperience() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [modalState, setModalState] = useState<ModalState | null>(null);
  const [activeSliderId, setActiveSliderId] = useState<ChapterId | null>(null);
  const { setHeroPresetColors } = useOrbSync();

  const trackRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const dockWrapRef = useRef<HTMLDivElement>(null);
  const heroDockRef = useRef<HTMLDivElement>(null);
  const pillTriggerRef = useRef<HTMLButtonElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sliderLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sliderRevealRefs = useRef<React.MutableRefObject<number>[]>(
    CHAPTERS.map(() => ({ current: 0 }))
  );

  const lastHeaderRef = useRef<string | null>(null);
  const lastSliderRef = useRef<ChapterId | null>(null);

  const cameraRef = useRef<GridCameraState>({
    camScale: 1.0,
    camRot: 0,
    camOffsetX: 0,
    camOffsetY: 0,
    focusCol: 1,
    focusRow: 1,
    dimSiblings: 0,
    cornerRadius: 0,
    gap: GAP,
    opacity: 1,
    windowFade: 0,
  });

  const mobileCameraRef = useRef<GridCameraState>({
    camScale: 1.0,
    camRot: 0,
    camOffsetX: 0,
    camOffsetY: 0,
    focusCol: 1,
    focusRow: 1,
    dimSiblings: 0,
    cornerRadius: 0,
    gap: GAP,
    opacity: 1,
    windowFade: 0,
  });

  const current = presets[presetIdx];

  useEffect(() => {
    setHeroPresetColors(current.orbColors);
  }, [current.orbColors, setHeroPresetColors]);

  useEffect(() => {
    return () => {
      window.dispatchEvent(new CustomEvent('portfolio:chapter', { detail: null }));
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const cam = cameraRef.current;
    const mm = gsap.matchMedia();

    mm.add('(min-width: 901px)', () => {
      Object.assign(cam, {
        camScale: 1.0,
        camRot: 0,
        camOffsetX: 0,
        camOffsetY: 0,
        focusCol: 1,
        focusRow: 1,
        dimSiblings: 0,
        cornerRadius: 0,
        gap: GAP,
        opacity: 1,
        windowFade: 0,
      });

      const dockEl = heroDockRef.current?.querySelector<HTMLElement>('.sg-dock--peel') ?? null;
      const morphShell = heroDockRef.current?.querySelector<HTMLElement>('.sg-dock-morph-shell') ?? null;
      const dockCaption = dockWrapRef.current?.querySelector<HTMLElement>('.sg-dock-caption') ?? null;
      const pillTrigger = pillTriggerRef.current;
      const dockSlots = heroDockRef.current
        ? Array.from(heroDockRef.current.querySelectorAll<HTMLElement>('.sg-peel-slot'))
        : [];

      if (morphShell) {
        gsap.set(morphShell, { clearProps: 'width,height,borderRadius,transform,opacity,filter' });
      }

      // Unified non-conflicting proxy state:
      // - collapse: 0 in Hero -> 1 collapsed into 56x11 iOS Home Bar pill (scrubbed by ScrollTrigger)
      // - exit:     0 normal  -> 1 dissolved right before #contact (scrubbed by ScrollTrigger)
      // - hover:    0 at rest -> 1 un-morphed back into full Liquid Glass Contact Dock on hover/click
      const dockState = { collapse: 0, exit: 0, hover: 0 };
      let closeTimer: number | null = null;
      let hoverTween: gsap.core.Tween | null = null;
      let openedScrollY = 0;

      const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
      const smooth01 = (t: number) => {
        const x = clamp01(t);
        return x * x * (3 - 2 * x);
      };

      const renderDock = () => {
        const sc = clamp01(dockState.collapse);
        const ex = clamp01(dockState.exit);
        const he = clamp01(dockState.hover);
        const open = clamp01(1 - sc * (1 - he));
        const vis = clamp01(1 - ex);

        if (dockWrapRef.current) {
          const wrapY = 12 * sc;
          dockWrapRef.current.style.transform = `translate3d(-50%, ${wrapY.toFixed(2)}px, 0px)`;
          dockWrapRef.current.style.opacity = vis.toFixed(3);
          dockWrapRef.current.style.filter =
            ex > 0.01 ? `blur(${(ex * 6).toFixed(1)}px)` : 'none';
          dockWrapRef.current.style.zIndex = sc > 0.5 && he > 0.02 ? '40' : '10';
          dockWrapRef.current.style.pointerEvents = 'none';
        }

        if (dockCaption) {
          const capOp = clamp01(1 - sc * 2.5);
          dockCaption.style.opacity = capOp.toFixed(3);
          dockCaption.style.filter =
            capOp < 0.98 ? `blur(${((1 - capOp) * 6).toFixed(1)}px)` : 'none';
        }

        if (morphShell) {
          const fullW = dockEl?.offsetWidth || 498;
          const fullH = dockEl?.offsetHeight || 72;
          const w = 56 + (fullW - 56) * open;
          const h = 11 + (fullH - 11) * open;
          const r = 36 - 10 * open;
          const shellY = (38 - 12 * sc) * (1 - open);
          morphShell.style.width = `${w.toFixed(1)}px`;
          morphShell.style.height = `${h.toFixed(1)}px`;
          morphShell.style.borderRadius = `${r.toFixed(1)}px`;
          morphShell.style.transform = `translate3d(-50%, calc(-50% + ${shellY.toFixed(2)}px), 0px)`;
          morphShell.classList.toggle('is-floating-open', sc > 0.5 && open > 0.15);
        }

        if (dockEl) {
          dockEl.style.pointerEvents = open > 0.18 && vis > 0.5 ? 'auto' : 'none';
        }

        for (let k = 0; k < dockSlots.length; k++) {
          const slot = dockSlots[k];
          const dist = Math.abs(k - 2);
          const lag = dist * 0.055;
          const slotP = smooth01((open - 0.36 - lag) / (0.62 - lag));
          slot.style.opacity = slotP.toFixed(3);
          slot.style.transform =
            slotP >= 0.999 ? '' : `scale(${(0.72 + 0.28 * slotP).toFixed(3)})`;
          slot.style.pointerEvents = open > 0.78 && vis > 0.5 ? 'auto' : 'none';
        }

        if (pillTrigger) {
          const triggerActive = sc > 0.65 && ex < 0.35 && open < 0.45;
          pillTrigger.style.pointerEvents = triggerActive ? 'auto' : 'none';
        }
      };

      const cancelCloseTimer = () => {
        if (closeTimer !== null) {
          window.clearTimeout(closeTimer);
          closeTimer = null;
        }
      };

      const openFromPill = () => {
        if (dockState.collapse < 0.5 || dockState.exit > 0.4) return;
        cancelCloseTimer();
        openedScrollY = window.scrollY;
        hoverTween?.kill();
        hoverTween = gsap.to(dockState, {
          hover: 1,
          duration: 0.44,
          ease: 'expo.out',
          onUpdate: renderDock,
        });
      };

      const scheduleCloseToPill = (delayMs = 110) => {
        cancelCloseTimer();
        closeTimer = window.setTimeout(() => {
          closeTimer = null;
          hoverTween?.kill();
          hoverTween = gsap.to(dockState, {
            hover: 0,
            duration: 0.34,
            ease: 'power3.inOut',
            onUpdate: renderDock,
          });
        }, delayMs);
      };

      const onDockEnter = () => cancelCloseTimer();
      const onDockLeave = () => {
        if (dockState.collapse > 0.5) scheduleCloseToPill(110);
      };
      const onEscKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && dockState.hover > 0.01) scheduleCloseToPill(0);
      };
      const onOutsidePointerDown = (e: PointerEvent) => {
        if (dockState.hover <= 0.05) return;
        const target = e.target as Node | null;
        if (target && (dockEl?.contains(target) || pillTrigger?.contains(target))) return;
        scheduleCloseToPill(0);
      };

      pillTrigger?.addEventListener('mouseenter', openFromPill);
      pillTrigger?.addEventListener('click', openFromPill);
      pillTrigger?.addEventListener('focus', openFromPill);
      dockEl?.addEventListener('mouseenter', onDockEnter);
      dockEl?.addEventListener('mouseleave', onDockLeave);
      window.addEventListener('keydown', onEscKey);
      window.addEventListener('pointerdown', onOutsidePointerDown, { passive: true });

      gsap.set(heroCopyRef.current, { opacity: 1, scale: 1, filter: 'blur(0px)', pointerEvents: 'auto' });
      // Strictly stationary in-place titles (A3: zero vertical Y shift, pure optical blur + fade!)
      chapterRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, y: 0, scale: 1, filter: 'blur(18px)' });
      });
      sliderLayerRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 1, pointerEvents: 'none' });
      });
      sliderRevealRefs.current.forEach((rRef) => {
        rRef.current = 0;
      });
      renderDock();

      const emitHeader = (label: string | null) => {
        if (lastHeaderRef.current === label) return;
        lastHeaderRef.current = label;
        window.dispatchEvent(new CustomEvent('portfolio:chapter', { detail: label }));
      };

      const emitSlider = (id: ChapterId | null) => {
        if (lastSliderRef.current === id) return;
        lastSliderRef.current = id;
        setActiveSliderId(id);
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;

            if (p < HERO_END) {
              cam.focusCol = 1;
              cam.focusRow = 1;
            } else {
              const idx = Math.min(
                CHAPTERS.length - 1,
                Math.floor((p - HERO_END) / CH_FULL_DUR)
              );
              cam.focusCol = CHAPTERS[idx].col;
              cam.focusRow = CHAPTERS[idx].row;
            }

            let nextHeader: string | null = null;
            let nextSlider: ChapterId | null = null;

            if (p >= HERO_END) {
              CHAPTERS.forEach((ch, idx) => {
                const s = HERO_END + idx * CH_FULL_DUR;
                const isLast = idx === CHAPTERS.length - 1;
                const headerEnd = isLast ? s + 0.146 : s + 0.138;
                const sliderEnd = isLast ? s + 0.144 : s + 0.136;

                if (p >= s + 0.064 && p < headerEnd) {
                  nextHeader = ch.title;
                }
                if (p >= s + 0.082 && p < sliderEnd) {
                  nextSlider = ch.id;
                }
              });
            }

            emitHeader(nextHeader);
            emitSlider(nextSlider);

            sliderLayerRefs.current.forEach((el, idx) => {
              if (!el) return;
              const rev = sliderRevealRefs.current[idx]?.current ?? 0;
              el.style.pointerEvents = rev > 0.72 ? 'auto' : 'none';
            });

            if (
              dockState.hover > 0.05 &&
              Math.abs(window.scrollY - openedScrollY) > 55 &&
              !dockEl?.matches(':hover')
            ) {
              scheduleCloseToPill(0);
            }
            renderDock();
          },
        },
      });

      // ─── 0.000 → 0.068: HERO CALM DEFOCUS + LIQUID GLASS DOCK FOLDS INTO iOS HOME BAR PILL + 3×3 PULLBACK ───
      tl.to(
        heroCopyRef.current,
        {
          opacity: 0,
          filter: 'blur(16px)',
          pointerEvents: 'none',
          duration: 0.032,
          ease: 'sine.inOut',
        },
        0.0
      )
        .to(
          cam,
          {
            camScale: 3.32,
            camRot: -0.072,
            cornerRadius: 0.052,
            duration: 0.058,
            ease: 'power2.inOut',
          },
          0.008
        )
        .to(
          dockState,
          {
            collapse: 1,
            duration: 0.048,
            ease: 'power3.inOut',
          },
          0.002
        );

      // ─── 01–05 UNIFIED CHAPTER CYCLES (Exact A1 + A2 + A3 Choreography!) ───
      CHAPTERS.forEach((ch, idx) => {
        const s = HERO_END + idx * CH_FULL_DUR;
        const pos = tileWorld(ch.col, ch.row);
        const titleEl = chapterRefs.current[idx];
        const revealObj = sliderRevealRefs.current[idx];
        const isLast = idx === CHAPTERS.length - 1;

        // Beat 1: Glide across 3×3 gallery & dive full-bleed into chapter's own shader tile
        tl.to(
          cam,
          {
            camOffsetX: pos.x,
            camOffsetY: pos.y,
            camRot: 0,
            duration: 0.024,
            ease: 'sine.inOut',
          },
          s + 0.002
        )
          .to(cam, { dimSiblings: 0.34, duration: 0.012, ease: 'sine.out' }, s + 0.002)
          .to(cam, { dimSiblings: 0, duration: 0.014, ease: 'sine.in' }, s + 0.016)
          .to(
            cam,
            {
              camScale: 1.0,
              cornerRadius: 0,
              duration: 0.026,
              ease: 'power2.inOut',
            },
            s + 0.006
          );

        // Beat 2 (A3): Centered chapter title focuses calmly IN PLACE (zero vertical Y movement!)
        if (titleEl) {
          tl.to(
            titleEl,
            {
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.015,
              ease: 'sine.out',
            },
            s + 0.028
          );
        }

        // Beat 3 (A3): Calm in-place defocus dissolve of title & full-bleed shader -> #0A0A0C + header "/ Title"
        if (titleEl) {
          tl.to(
            titleEl,
            {
              opacity: 0,
              filter: 'blur(20px)',
              duration: 0.016,
              ease: 'sine.inOut',
            },
            s + 0.054
          );
        }
        tl.to(cam, { opacity: 0, duration: 0.018, ease: 'sine.inOut' }, s + 0.056);

        // Beat 4 (A2): 3D-fan slider unfolds from depth (center turns 58° -> 0°, wings fan out 3+1+3)
        if (revealObj) {
          tl.to(revealObj, { current: 1, duration: 0.024, ease: 'power2.out' }, s + 0.070);
        }

        // Beat 5 (A2): 3D-fan slider folds back into depth & dissolves
        const foldStart = isLast ? s + 0.130 : s + 0.124;
        if (revealObj) {
          tl.to(revealObj, { current: 0, duration: 0.022, ease: 'power2.in' }, foldStart);
        }

        // Beat 6 (A1): Browser window refills with this chapter's original shader fill -> true pullback into 3×3 gallery!
        if (!isLast) {
          tl.to(cam, { opacity: 1, duration: 0.017, ease: 'sine.inOut' }, s + 0.143)
            .to(
              cam,
              {
                camScale: 3.32,
                cornerRadius: 0.052,
                duration: 0.029,
                ease: 'power2.inOut',
              },
              s + 0.161
            )
            .to(
              cam,
              {
                camOffsetX: 0,
                camOffsetY: 0,
                camRot: 0.072 * ch.rotDir,
                duration: 0.029,
                ease: 'sine.inOut',
              },
              s + 0.163
            );
        } else {
          // Last chapter (05 Опыт): dissolve bottom pill right at the end so #contact <Orb /> rises seamlessly with zero gap
          tl.to(
            dockState,
            { exit: 1, duration: 0.020, ease: 'sine.inOut' },
            s + 0.134
          );
        }
      });

      let ro: ResizeObserver | null = null;
      if (dockEl) {
        let prevW = dockEl.offsetWidth;
        let prevH = dockEl.offsetHeight;
        ro = new ResizeObserver(() => {
          const w = dockEl.offsetWidth;
          const h = dockEl.offsetHeight;
          if (w !== prevW || h !== prevH) {
            prevW = w;
            prevH = h;
            renderDock();
            ScrollTrigger.refresh();
          }
        });
        ro.observe(dockEl);
      }

      return () => {
        cancelCloseTimer();
        hoverTween?.kill();
        ro?.disconnect();
        pillTrigger?.removeEventListener('mouseenter', openFromPill);
        pillTrigger?.removeEventListener('click', openFromPill);
        pillTrigger?.removeEventListener('focus', openFromPill);
        dockEl?.removeEventListener('mouseenter', onDockEnter);
        dockEl?.removeEventListener('mouseleave', onDockLeave);
        window.removeEventListener('keydown', onEscKey);
        window.removeEventListener('pointerdown', onOutsidePointerDown);
      };
    });

    return () => mm.revert();
  }, []);

  const nextPreset = () => setPresetIdx((p) => (p + 1) % presets.length);
  const prevPreset = () => setPresetIdx((p) => (p - 1 + presets.length) % presets.length);

  const openCase = (item: AnimaSlideItem, category: string) => {
    setModalState({
      title: item.title,
      category,
      slides: item.modalSlides,
    });
  };

  return (
    <>
      {/* ─── DESKTOP: UNIFIED 1350vh WEBGL2 + 3D BLADE SLIDERS ACROSS ALL 5 SECTIONS ─── */}
      <div id="hero" ref={trackRef} className="sg-unified-track sg-desktop-only">
        <div id="presentations" style={{ position: 'absolute', top: '11.0%', left: 0, width: 1, height: 1 }} />
        <div id="web" style={{ position: 'absolute', top: '30.4%', left: 0, width: 1, height: 1 }} />
        <div id="brandbook" style={{ position: 'absolute', top: '49.8%', left: 0, width: 1, height: 1 }} />
        <div id="branding" style={{ position: 'absolute', top: '69.2%', left: 0, width: 1, height: 1 }} />
        <div id="опыт" style={{ position: 'absolute', top: '88.6%', left: 0, width: 1, height: 1 }} />

        <div className="sg-unified-sticky">
          <ShaderGridCanvas cameraRef={cameraRef} heroColors={current.colors} />

          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(10,10,12,0.03) 0%, rgba(10,10,12,0.18) 100%)',
              zIndex: 1,
            }}
          />

          {/* 00. HERO COPY */}
          <div ref={heroCopyRef} className="sg-hero-overlay" style={{ zIndex: 8 }}>
            <div className="sg-hero-title-row">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={current.num}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="sg-h1"
                >
                  {current.num} {current.name}
                </motion.h1>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={current.num + '-sub'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="sg-hero-sub"
                style={{ minHeight: '4.5em' }}
              >
                {current.subtitle}
              </motion.p>
            </AnimatePresence>

            <div className="sg-hero-preset-rail">
              <button
                type="button"
                onClick={prevPreset}
                className="sg-arrow-btn"
                aria-label="Предыдущий пресет градиента"
              >
                <ArrowUp size={15} weight="regular" />
              </button>
              <button
                type="button"
                onClick={nextPreset}
                className="sg-arrow-btn"
                aria-label="Следующий пресет градиента"
              >
                <ArrowDown size={15} weight="regular" />
              </button>
            </div>
          </div>

          {/* 00. HERO LIQUID GLASS DOCK -> COLLAPSES TO INTERACTIVE iOS HOME BAR PILL (UNFOLDS ON HOVER/CLICK) */}
          <div ref={dockWrapRef} className="sg-hero-dock-fixed" style={{ zIndex: 10 }}>
            <span className="sg-dock-caption">Начать проект в удобном формате</span>
            <ContactPeelDock ref={heroDockRef} tilted={false} morphable />
            <button
              ref={pillTriggerRef}
              type="button"
              className="sg-homebar-trigger"
              aria-label="Открыть быстрые контакты"
            />
          </div>

          {/* 01–05. ALL FIVE SECTIONS: COLOR TITLE -> DISSOLVE -> HEADER SLASH -> 3D BLADE SLIDER */}
          {CHAPTERS.map((ch, idx) => (
            <div key={ch.id}>
              <div
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                className="sg-chapter-title-wrap"
                style={{ opacity: 0, zIndex: 6 }}
              >
                <div className="sg-chapter-eyebrow">
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      boxShadow: `0 0 10px ${ch.accent}, 0 0 2px rgba(0,0,0,0.45)`,
                      display: 'inline-block',
                    }}
                  />
                  <span>{ch.num}</span>
                </div>
                <h2 className="sg-h1" style={{ fontSize: 'clamp(3rem, 8vw, 6.4rem)' }}>
                  {ch.title}
                </h2>
              </div>

              <div
                ref={(el) => {
                  sliderLayerRefs.current[idx] = el;
                }}
                className="sg-chapter-slider-layer"
              >
                <AnimaBladeSlider
                  items={CHAPTER_SLIDES[ch.id]}
                  active={activeSliderId === ch.id}
                  revealRef={sliderRevealRefs.current[idx]}
                  onSelectCase={(item) => openCase(item, ch.title)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── MOBILE: CLEAN RESPONSIVE FALLBACK WITH SLIDERS FOR ALL 5 CHAPTERS ─── */}
      <div className="sg-mobile-experience sg-mobile-only">
        <section
          className="sg-mobile-hero"
          style={{
            position: 'relative',
            minHeight: '96svh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '88px 20px 32px',
            overflow: 'hidden',
          }}
        >
          <ShaderGridCanvas cameraRef={mobileCameraRef} heroColors={current.colors} />
          <div />
          <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
            <h1 className="sg-h1" style={{ fontSize: 'clamp(2.4rem, 11vw, 3.6rem)', marginBottom: '14px' }}>
              {current.num} {current.name}
            </h1>
            <p className="sg-hero-sub" style={{ marginBottom: '18px', minHeight: '4.5em' }}>{current.subtitle}</p>
            <div style={{ display: 'inline-flex', gap: '8px' }}>
              <button type="button" onClick={nextPreset} className="sg-arrow-btn" aria-label="Следующий пресет">
                <ArrowDown size={15} />
              </button>
              <button type="button" onClick={prevPreset} className="sg-arrow-btn" aria-label="Предыдущий пресет">
                <ArrowUp size={15} />
              </button>
            </div>
          </div>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <ContactPeelDock tilted={false} />
          </div>
        </section>

        {CHAPTERS.map((ch) => (
          <section
            key={ch.id}
            id={`mobile-${ch.id}`}
            style={{
              padding: '64px 16px',
              background: '#0A0A0C',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              textAlign: 'center',
              overflow: 'hidden',
            }}
          >
            <div className="sg-chapter-eyebrow">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: ch.accent, display: 'inline-block' }} />
              <span>{ch.num}</span>
            </div>
            <h2 className="sg-h2" style={{ color: '#FFFFFF', marginBottom: '32px' }}>{ch.title}</h2>
            <AnimaBladeSlider
              items={CHAPTER_SLIDES[ch.id]}
              active
              onSelectCase={(item) => openCase(item, ch.title)}
            />
          </section>
        ))}
      </div>

      <MonochromeCaseModal
        isOpen={modalState !== null}
        onClose={() => setModalState(null)}
        title={modalState?.title ?? ''}
        category={modalState?.category ?? ''}
        slides={modalState?.slides ?? []}
      />
    </>
  );
}
