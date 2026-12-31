'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUp } from '@phosphor-icons/react';
import ShaderGridCanvas, { type GridCameraState } from '../ui/ShaderGridCanvas';
import ContactPeelDock from '../ui/ContactPeelDock';
import AnimaBladeSlider, { type AnimaSlideItem } from '../ui/AnimaBladeSlider';
import PresentationReader, { type OpenPresentation } from '../ui/PresentationReader';
import BrandViewer, { type OpenBrandItem } from '../ui/BrandViewer';
import MonochromeCaseModal, { type MonoSlide } from '../ui/MonochromeCaseModal';
import {
  CHAPTERS, GRID, HERO_END, CH_FULL_DUR, TILE_RETURN, SCENE_DURATION,
  chapterProgress, chapterStart, sceneDistance,
} from '@/data/chapters';
import { CHAPTER_SLIDES, type ChapterId } from '@/data/chapterSlides';

gsap.registerPlugin(ScrollTrigger);

interface HeroPreset {
  num: string;
  name: string;
  subtitle: string;
  colors: [string, string, string];
}

const chapterPresets: Partial<Record<ChapterId, Omit<HeroPreset, 'num'>>> = {
  presentations: {
    name: 'Презентации',
    subtitle:
      'Питч-деки для топ-менеджмента, инвестиционные материалы и сложная B2B-инфографика с выверенным нарративом.',
    colors: ['#0088FF', '#56FFCC', '#162870'],
  },
  web: {
    name: 'Веб-системы',
    subtitle:
      'Живые сайты, интерактивные конфигураторы и 3D-лаборатории под ключ — от дизайн-системы до продакшена.',
    colors: ['#7C3AED', '#FF6EC7', '#1B1145'],
  },
  branding: {
    name: 'Брендинг',
    subtitle:
      'Ежедневники, календари и корпоративные подарки в фирменном стиле компании.',
    colors: ['#E0430A', '#FFD166', '#210F0A'],
  },
};

const presets: HeroPreset[] = [
  {
    num: '00',
    name: 'Портфолио',
    subtitle:
      'Оживляю визуальную коммуникацию. Презентации и брендированная продукция для компаний, которым важен уровень.',
    colors: ['#FF450E', '#FFA0CE', '#FF9F4A'],
  },
  ...CHAPTERS.flatMap(({ id, num }) => {
    const preset = chapterPresets[id];
    return preset ? [{ ...preset, num }] : [];
  }),
];

const PITCH = 1 + GRID.gap;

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
  const [reading, setReading] = useState<OpenPresentation | OpenBrandItem | null>(null);
  const closeViewer = useCallback(() => setReading(null), []);
  const [activeSliderId, setActiveSliderId] = useState<ChapterId | null>(null);
  const [writing, setWriting] = useState(false);
  const inquiryMotion = useRef<gsap.core.Timeline | null>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const motion = inquiryMotion.current;
    if (!motion) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      motion.pause().progress(writing ? 1 : 0);
    } else if (writing) {
      motion.play();
    } else {
      motion.reverse();
    }
  }, [writing]);

  const trackRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const dockWrapRef = useRef<HTMLDivElement>(null);
  const heroDockRef = useRef<HTMLDivElement>(null);
  const pillTriggerRef = useRef<HTMLButtonElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [sliderReveals] = useState(() => CHAPTERS.map(() => ({ current: 0 })));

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
    opacity: 1,
    contact: 0,
    sceneScale: 1,
  });

  const current = presets[presetIdx];

  useEffect(() => {
    return () => {
      window.dispatchEvent(new CustomEvent('portfolio:chapter', { detail: null }));
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const cam = cameraRef.current;
    const ctx = gsap.context(() => {
      const touch = window.matchMedia('(hover: none), (pointer: coarse)');
      Object.assign(cam, {
        camScale: 1.0,
        camRot: 0,
        camOffsetX: 0,
        camOffsetY: 0,
        focusCol: 1,
        focusRow: 1,
        dimSiblings: 0,
        cornerRadius: 0,
        opacity: 1,
        contact: 0,
        sceneScale: 1,
      });

      const dockEl = heroDockRef.current?.querySelector<HTMLElement>('.sg-dock--peel') ?? null;
      const channels = dockEl?.querySelector<HTMLElement>('.sg-dock-channels');
      const fields = dockEl?.querySelector<HTMLElement>('.sg-inquiry');
      const background = backgroundRef.current;
      const header = document.querySelector<HTMLElement>('.sg-island-header');
      const sticky = track.querySelector<HTMLElement>('.sg-unified-sticky');
      const contact = document.getElementById('contact');
      const frame = contact?.querySelector<HTMLElement>('.sg-contact-frame');
      const slot = frame?.querySelector<HTMLElement>('.sg-contact-dock-slot');
      const title = frame?.querySelector('h2');
      const lead = frame?.querySelector('p');
      const wrap = dockWrapRef.current;
      const morphShell = heroDockRef.current?.querySelector<HTMLElement>('.sg-dock-morph-shell') ?? null;
      const dockCaption = dockWrapRef.current?.querySelector<HTMLElement>('.sg-dock-caption') ?? null;
      const pillTrigger = pillTriggerRef.current;
      const dockSlots = heroDockRef.current
        ? Array.from(heroDockRef.current.querySelectorAll<HTMLElement>('.sg-peel-slot'))
        : [];

      if (morphShell) {
        gsap.set(morphShell, { clearProps: 'width,height,borderRadius,transform,opacity,filter' });
      }

      // One glass surface throughout the hero, chapters and contact section.
      const dockState = { collapse: 0, footer: 0, hover: 0, form: 0 };
      const floatingOffset = 12;
      const copy = { frame: 0, title: 0, lead: 0 };
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      const isWriting = () => dockState.form > 0 || dockEl?.getAttribute('role') === 'dialog';
      let footerLift = 0;
      let extraHeight = 0;
      let formY = 0;
      let copyY = 0;
      let closeTimer: number | null = null;
      let hoverTween: gsap.core.Tween | null = null;
      let openedScrollY = 0;

      const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
      const smooth01 = (t: number) => {
        const x = clamp01(t);
        return x * x * (3 - 2 * x);
      };

      let fullW = dockEl?.offsetWidth || 456;
      let fullH = dockEl?.offsetHeight || 72;
      const measureSlots = () => dockSlots.map((item) =>
        fullW / 2 - item.offsetLeft - item.offsetWidth / 2 -
          (channels && item.offsetParent === channels ? channels.offsetLeft : 0)
      );
      let slotOffsets = measureSlots();
      let channelWidth = channels?.offsetWidth ?? 0;

      // Measure the copy and glass as one block. Offset metrics exclude the
      // current transforms, even during rotation or a partial reversal.
      const measureInquiry = () => {
        if (!fields || !wrap || !frame || !title || !lead) return;
        const viewport = window.visualViewport;
        const height = viewport?.height ?? window.innerHeight;
        const origin = viewport?.offsetTop ?? 0;
        const bottom = parseFloat(getComputedStyle(wrap).bottom);
        const headerBottom = (header?.offsetTop ?? 0) + (header?.offsetHeight ?? 0);
        // Reserve the open dock even while it is a pill. The slider buttons
        // must stay under the finger throughout the expansion and reversal.
        track.style.setProperty('--header-edge', `${headerBottom}px`);
        track.style.setProperty('--dock-inset', `${bottom + fullH - floatingOffset}px`);
        const safeTop = Math.max(origin, headerBottom) + (height < 420 ? 8 : 12);
        const gap = Math.min(40, height * (height < 620 ? 0.033 : 0.045));
        frame.toggleAttribute('data-short', height < 540);
        frame.toggleAttribute('data-keyboard', height < 290);
        fields.toggleAttribute('data-tight', height < 540);
        const copyHeight = lead.offsetHeight
          ? lead.offsetTop + lead.offsetHeight - title.offsetTop
          : title.offsetHeight;
        const available = origin + height - safeTop - copyHeight - gap - fullH - 12;
        fields.style.maxHeight = `${Math.max(52, available)}px`;
        extraHeight = fields.offsetHeight;
        const total = copyHeight + gap + extraHeight + fullH;
        const top = Math.max(safeTop, origin + (height - total) / 2);
        copyY = top - title.offsetTop;
        formY = top + total - (window.innerHeight - bottom);

        // A software keyboard may resize the visual viewport after focus.
        // Move only the inner scroller, never the portfolio behind the form.
        const row = fields.querySelector<HTMLElement>('label:focus-within');
        if (row && fields.scrollHeight > extraHeight) {
          const top = row.offsetTop;
          const end = top + row.offsetHeight;
          if (end > fields.scrollTop + extraHeight) fields.scrollTop = end - extraHeight;
          if (top < fields.scrollTop) fields.scrollTop = top;
        }
        channelWidth = channels?.offsetWidth ?? 0;
      };
      measureInquiry();

      // The footer and the form use the same copy. Only reveal what the
      // scroll animation hasn't already brought into view.
      const expansion = () => smooth01((dockState.form - 0.06) / 0.78);
      const renderCopy = () => {
        if (!frame || !title || !lead) return;
        const t = dockState.form;
        const fade = Math.max(copy.frame, smooth01(t / 0.52));
        const heading = Math.max(copy.title, smooth01((t - 0.17) / 0.53));
        const text = Math.max(copy.lead, smooth01((t - 0.28) / 0.51));
        frame.style.visibility = fade ? 'visible' : 'hidden';
        frame.style.opacity = String(fade);
        frame.style.translate = t ? `0 ${Math.round(copyY * expansion())}px` : '';
        title.style.opacity = String(heading);
        lead.style.opacity = String(text);
        title.style.transform = reduced.matches ? '' :
          `translateY(${14 * (1 - heading)}px) scale(${0.96 + 0.04 * heading})`;
        lead.style.transform = reduced.matches ? '' : `translateY(${10 * (1 - text)}px)`;
      };

      let showingForm = false;
      const renderDock = () => {
        const sc = clamp01(dockState.collapse);
        const he = clamp01(dockState.hover);
        const footerOpen = smooth01((dockState.footer - 0.16) / 0.42);
        const progress = dockState.form;
        const expand = expansion();
        const swap = smooth01(progress / 0.44);
        const open = 1 - sc * (1 - he) * (1 - footerOpen) * (1 - swap);
        const lift = footerLift * smooth01((dockState.footer - 0.54) / 0.46);
        const growth = extraHeight * expand;

        if (progress > 0 || showingForm) {
          showingForm = progress > 0;
          const shift = channelWidth * 0.32 * smooth01((progress - 0.12) / 0.56);
          dockEl?.style.setProperty('--inquiry-shift', `${shift}px`);
          dockEl?.style.setProperty('--inquiry-tint', String(expand));
          if (fields) {
            fields.style.visibility = showingForm ? 'visible' : 'hidden';
            // Carry the heading with the top edge of the glass, keeping the
            // lower rows clipped above the action buttons.
            fields.style.transform = `translateY(${extraHeight - growth}px)`;
            fields.style.clipPath = `inset(0 0 ${100 * (1 - expand)}% round 22px 22px 0 0)`;
          }
          const depth = smooth01(progress / 0.66);
          cam.sceneScale = 1 - depth * 0.06;
          if (background) {
            background.style.filter = depth
              ? `blur(${5 * depth}px) brightness(${1 - depth * (0.48 - 0.2 * footerOpen)})`
              : '';
          }
          if (sticky) {
            sticky.style.scale = depth ? String(cam.sceneScale) : '';
            sticky.style.opacity = depth ? String(1 - depth * 0.63) : '';
            sticky.style.filter = depth ? `blur(${6 * depth}px)` : '';
          }
          renderCopy();
        }

        if (dockWrapRef.current) {
          const restY = floatingOffset * sc * (1 - footerOpen) - lift;
          const wrapY = restY + (formY - restY) * expand;
          const y = expand === 1 ? Math.round(wrapY) : wrapY.toFixed(2);
          dockWrapRef.current.style.transform = `translate3d(-50%, ${y}px, 0px)`;
          dockWrapRef.current.style.zIndex = progress > 0 ? '9002' : sc > 0.5 && he > 0.02 ? '40' : '10';
          dockWrapRef.current.style.pointerEvents = 'none';
        }

        if (dockCaption) {
          const capOp = clamp01(1 - sc * 2.5) * (1 - swap);
          dockCaption.style.opacity = capOp.toFixed(3);
          dockCaption.style.filter =
            capOp < 0.98 ? `blur(${((1 - capOp) * 6).toFixed(1)}px)` : 'none';
        }

        const w = 56 + (fullW - 56) * open;
        const h = 11 + (fullH - 11) * open;
        const shellY = (fullH / 2 - 5.5 - floatingOffset * sc) * (1 - open);
        if (morphShell) {
          const r = 36 - (fullH < 72 ? 15 : 10) * open;
          morphShell.style.width = `${w.toFixed(1)}px`;
          morphShell.style.height = `${(h + growth).toFixed(2)}px`;
          morphShell.style.borderRadius = `${(r + 4 * expand).toFixed(1)}px`;
          morphShell.style.transform = `translate3d(-50%, calc(-50% + ${(shellY - growth / 2).toFixed(2)}px), 0px)`;
          morphShell.classList.toggle('is-floating-open', sc > 0.5 && he > 0.15 && footerOpen < 0.5);
        }

        if (dockEl) {
          dockEl.classList.toggle('sg-dock--straight', lift === 0 || progress > 0.03);
          dockEl.inert = open <= 0.78;
          // Only controls take hits. The tilted parent plane can otherwise
          // intercept a first click while a button is lifting on hover.
          dockEl.style.pointerEvents = progress > 0 ? 'auto' : 'none';
        }

        // Keep the five buttons inside the glass even if scrolling stops mid-morph.
        const slotScale = Math.min(w / fullW, h / fullH);
        for (let k = 0; k < dockSlots.length; k++) {
          const slot = dockSlots[k];
          const dist = Math.abs(k - 2);
          const lag = dist * 0.055;
          const slotP = smooth01((open - 0.36 - lag) / (0.62 - lag));
          const fold = k === dockSlots.length - 1 ? 0 : swap;
          slot.style.opacity = (slotP * (1 - fold)).toFixed(3);
          const x = slotOffsets[k] * (1 - slotScale) + fold * (slotOffsets[k] - (fullW - channelWidth) / 2) * 0.35;
          slot.style.transform = open >= 0.999 && !fold
            ? ''
            : `translate3d(${x}px, ${shellY}px, 0) scale(${slotScale * (1 - 0.35 * fold)})`;
          slot.style.pointerEvents = open > 0.78 && fold < 0.05 ? 'auto' : 'none';
        }

        if (pillTrigger) {
          const triggerActive = sc > 0.65 && open < 0.45;
          pillTrigger.tabIndex = triggerActive ? 0 : -1;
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
        if (isWriting() || dockState.collapse < 0.5 || dockState.footer > 0.4) return;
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
        if (isWriting()) return;
        closeTimer = window.setTimeout(() => {
          closeTimer = null;
          if (isWriting()) return;
          hoverTween?.kill();
          hoverTween = gsap.to(dockState, {
            hover: 0,
            duration: 0.34,
            ease: 'power3.inOut',
            onUpdate: renderDock,
          });
        }, delayMs);
      };

      const onPillHover = () => {
        if (!touch.matches) openFromPill();
      };
      const onDockEnter = () => cancelCloseTimer();
      const onDockLeave = () => {
        if (!touch.matches && dockState.collapse > 0.5) scheduleCloseToPill(110);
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

      pillTrigger?.addEventListener('mouseenter', onPillHover);
      pillTrigger?.addEventListener('click', openFromPill);
      pillTrigger?.addEventListener('focus', onPillHover);
      dockEl?.addEventListener('mouseenter', onDockEnter);
      dockEl?.addEventListener('mouseleave', onDockLeave);
      window.addEventListener('keydown', onEscKey);
      window.addEventListener('pointerdown', onOutsidePointerDown, { passive: true });

      gsap.set(heroCopyRef.current, { opacity: 1, scale: 1, filter: 'blur(0px)', pointerEvents: 'auto' });
      // Strictly stationary in-place titles (A3: zero vertical Y shift, pure optical blur + fade!)
      chapterRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, y: 0, scale: 1, filter: 'blur(18px)' });
      });
      sliderReveals.forEach((rRef) => {
        rRef.current = 0;
      });
      renderDock();

      // Play the same motion backwards, including partial reversals. The glass,
      // orange action and channel slots are shared with the scroll animation.
      if (dockEl && fields) {
        const back = dockEl.querySelector('.sg-inquiry-back');
        const label = dockEl.querySelector('.sg-inquiry-open');
        const send = dockEl.querySelector('.sg-inquiry-send');
        const motion = gsap.timeline({
          paused: true,
          onStart: () => {
            cancelCloseTimer();
            measureInquiry();
          },
          onUpdate: renderDock,
          onReverseComplete: () => { fields.scrollTop = 0; },
        });
        motion.to(dockState, { form: 1, duration: 0.62, ease: 'none' }, 0)
          .to(label, { opacity: 0, y: -7, duration: 0.18, ease: 'power1.in' }, 0)
          .fromTo([back, send], { opacity: 0, y: 7 }, { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out' }, 0.15)
          .fromTo(fields.children, { opacity: 0, y: 8 }, {
            opacity: 1, y: 0, duration: 0.19, stagger: 0.074, ease: 'power1.out',
          }, 0.195);
        inquiryMotion.current = motion;
      }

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
          end: () => `+=${sceneDistance(track)}`,
          scrub: touch.matches ? 0.35 : 0.65,
        },
      });

      const closeDockOnScroll = () => {
        if (
          dockState.hover > 0.05 &&
          Math.abs(window.scrollY - openedScrollY) > 55 &&
          (touch.matches || !dockEl?.matches(':hover'))
        ) {
          openedScrollY = window.scrollY;
          scheduleCloseToPill(0);
        }
      };

      // The scrub continues after the finger lifts. Follow the rendered frame
      // so the dock, links and header never stop ahead of the camera.
      tl.eventCallback('onUpdate', () => {
        const p = tl.time();
        const hero = heroCopyRef.current;
        if (hero && hero.inert !== (p > 0.018)) hero.inert = p > 0.018;

        const index = Math.floor((p - HERO_END) / CH_FULL_DUR);
        const chapter = CHAPTERS[index];
        cam.focusCol = chapter?.col ?? 1;
        cam.focusRow = chapter?.row ?? 1;

        const elapsed = p - chapterStart(index);
        emitHeader(chapter && elapsed >= 0.064 && elapsed < 0.138 ? chapter.title : null);
        emitSlider(chapter && sliderReveals[index].current > 0.72 ? chapter.id : null);

        closeDockOnScroll();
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
            camScale: GRID.scale,
            camRot: -GRID.tilt,
            cornerRadius: GRID.radius,
            duration: 0.058,
            ease: 'power2.inOut',
          },
          0.008
        )
        .to(
          dockState,
          {
            collapse: 1,
            onUpdate: renderDock,
            duration: 0.048,
            ease: 'power3.inOut',
          },
          0.002
        );

      CHAPTERS.forEach((ch, idx) => {
        const s = chapterStart(idx);
        const pos = tileWorld(ch.col, ch.row);
        const titleEl = chapterRefs.current[idx];
        const revealObj = sliderReveals[idx];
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
        // Crossfade the tile and the cover even when scrolling stops mid-transition.
        tl.to(cam, { opacity: 0, duration: 0.022, ease: 'sine.inOut' }, s + 0.056);

        // Beat 4 (A2): 3D-fan slider unfolds from depth (center turns 58° -> 0°, wings fan out 3+1+3)
        if (revealObj) {
          tl.to(revealObj, { current: 1, duration: 0.024, ease: 'power2.out' }, s + 0.070);
        }

        // Beat 5 (A2): 3D-fan slider folds back into depth & dissolves
        if (revealObj) {
          tl.to(revealObj, { current: 0, duration: 0.022, ease: 'power2.in' }, s + 0.124);
        }

        // Restore the colour as the cover folds. The footer handles the final pullback.
        tl.to(cam, { opacity: 1, duration: TILE_RETURN.duration, ease: 'sine.inOut' }, s + TILE_RETURN.start);
        if (!isLast) {
          tl
            .to(
              cam,
              {
                camScale: GRID.scale,
                cornerRadius: GRID.radius,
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
                camRot: GRID.tilt * ch.rotDir,
                duration: 0.029,
                ease: 'sine.inOut',
              },
              s + 0.163
            );
        }
      });

      if (frame && slot && title && lead && wrap) {
        const finale = gsap.timeline({
          onUpdate: () => {
            closeDockOnScroll();
            renderCopy();
          },
          scrollTrigger: {
            start: () => sceneDistance(track),
            end: 'max',
            scrub: touch.matches ? 0.35 : 0.65,
            onRefresh: () => {
              const rect = frame.getBoundingClientRect();
              const anchor = slot.getBoundingClientRect();
              footerLift = anchor.height
                ? Math.max(0, rect.bottom - anchor.bottom - parseFloat(getComputedStyle(wrap).bottom))
                : 0;
              measureInquiry();
              renderDock();
            },
          },
        });
        finale
          .to(cam, { contact: 1, duration: 1, ease: 'none' }, 0)
          .to(copy, { frame: 1, duration: 0.16, ease: 'sine.inOut' }, 0.54)
          .to(dockState, { footer: 1, duration: 0.42, ease: 'none', onUpdate: renderDock }, 0.53)
          .to(copy, { title: 1, duration: 0.22, ease: 'power2.out' }, 0.67)
          .to(copy, { lead: 1, duration: 0.2, ease: 'power2.out' }, 0.74);
      }

      // ScrollTrigger ignores small mobile resizes to avoid toolbar jitter.
      // Refresh only if the actual travel changes, e.g. after rotating back.
      let travel = sceneDistance(track);
      let bottom = document.documentElement.scrollHeight - window.innerHeight;
      const trackObserver = new ResizeObserver(() => {
        const next = sceneDistance(track);
        if (Math.abs(next - travel) <= 1) return;
        const keepContact = Math.abs(window.scrollY - bottom) <= 2;
        travel = next;
        bottom = document.documentElement.scrollHeight - window.innerHeight;
        ScrollTrigger.refresh();
        if (keepContact) window.scrollTo({ top: bottom, behavior: 'instant' });
      });
      trackObserver.observe(track);

      let ro: ResizeObserver | null = null;
      const onViewportChange = () => {
        // The keyboard may finish closing after the reverse animation.
        if (!isWriting() && !frame?.hasAttribute('data-short')) return;
        measureInquiry();
        renderDock();
      };
      window.visualViewport?.addEventListener('resize', onViewportChange);
      window.visualViewport?.addEventListener('scroll', onViewportChange);
      if (dockEl) {
        ro = new ResizeObserver(() => {
          const w = dockEl.offsetWidth;
          const h = dockEl.offsetHeight;
          if (w !== fullW || h !== fullH) {
            fullW = w;
            fullH = h;
            slotOffsets = measureSlots();
          }
          measureInquiry();
          renderDock();
        });
        ro.observe(dockEl);
        if (fields) ro.observe(fields);
        if (title) ro.observe(title);
        if (lead) ro.observe(lead);
      }

      return () => {
        inquiryMotion.current = null;
        window.visualViewport?.removeEventListener('resize', onViewportChange);
        window.visualViewport?.removeEventListener('scroll', onViewportChange);
        cancelCloseTimer();
        hoverTween?.kill();
        ro?.disconnect();
        trackObserver.disconnect();
        pillTrigger?.removeEventListener('mouseenter', onPillHover);
        pillTrigger?.removeEventListener('click', openFromPill);
        pillTrigger?.removeEventListener('focus', onPillHover);
        dockEl?.removeEventListener('mouseenter', onDockEnter);
        dockEl?.removeEventListener('mouseleave', onDockLeave);
        window.removeEventListener('keydown', onEscKey);
        window.removeEventListener('pointerdown', onOutsidePointerDown);
      };
    }, track);

    return () => ctx.revert();
  }, [sliderReveals]);

  const nextPreset = () => setPresetIdx((p) => (p + 1) % presets.length);
  const prevPreset = () => setPresetIdx((p) => (p - 1 + presets.length) % presets.length);

  const openCase = (item: AnimaSlideItem, category: string, card: HTMLElement) => {
    if (item.kind === 'product' || item.kind === 'film') {
      setReading({ item, card });
      return;
    }
    if (item.kind === 'presentation') {
      setReading({ deck: item, card });
      return;
    }
    setModalState({
      title: item.title,
      category,
      slides: item.modalSlides,
    });
  };

  return (
    <>
      <div ref={backgroundRef} className="sg-portfolio-background" aria-hidden="true">
        <ShaderGridCanvas cameraRef={cameraRef} heroColors={current.colors} />
      </div>
      <div id="hero" ref={trackRef} className="sg-unified-track"
        style={{ '--scene-duration': SCENE_DURATION } as React.CSSProperties}>
        {CHAPTERS.map(({ id }, index) => (
          <div
            key={id}
            id={id}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: `calc((100% - 100dvh) * ${chapterProgress(index)})`,
              left: 0,
              width: 1,
              height: 1,
            }}
          />
        ))}

        <div className="sg-unified-sticky">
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
                <h2 className="sg-h1">
                  {ch.title}
                </h2>
              </div>

              <div
                className="sg-chapter-slider-layer"
                inert={activeSliderId !== ch.id}
              >
                <AnimaBladeSlider
                  items={CHAPTER_SLIDES[ch.id]}
                  active={activeSliderId === ch.id && !modalState && !reading && !writing}
                  revealRef={sliderReveals[idx]}
                  onSelectCase={(item, card) => openCase(item, ch.title, card)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className="sg-inquiry-shade"
        data-active={writing}
        data-lenis-prevent
        aria-hidden="true"
        onClick={() => setWriting(false)}
      />
      <div ref={dockWrapRef} className="sg-hero-dock-fixed" style={{ zIndex: 10 }}>
        <span className="sg-dock-caption">Начать проект в удобном формате</span>
        <ContactPeelDock ref={heroDockRef} writing={writing} onWritingChange={setWriting} />
        <button
          ref={pillTriggerRef}
          type="button"
          className="sg-homebar-trigger"
          aria-label="Открыть быстрые контакты"
        />
      </div>

      {reading && ('deck' in reading
        ? <PresentationReader {...reading} onClose={closeViewer} />
        : <BrandViewer {...reading} onClose={closeViewer} />)}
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
