'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowUp,
  TelegramLogo,
  ChatCircle,
  EnvelopeSimple,
} from '@phosphor-icons/react';
import ShaderGradientCanvas from '../ui/ShaderGradientCanvas';
import MonochromeCaseModal, { type MonoSlide } from '../ui/MonochromeCaseModal';
import { useOrbSync } from '../ui/OrbChoreography';

gsap.registerPlugin(ScrollTrigger);

interface HeroPreset {
  num: string;
  name: string;
  subtitle: string;
  color1: string;
  color2: string;
  color3: string;
  noiseStrength: number;
}

const presets: HeroPreset[] = [
  {
    num: '00',
    name: 'Портфолио',
    subtitle:
      'Оживляю визуальную коммуникацию. Презентации, веб-сайты, брендбуки и генеративный дизайн для компаний, которым важен уровень.',
    color1: '#FF3B08',
    color2: '#FF8FA8',
    color3: '#FF9B4E',
    noiseStrength: 0.95,
  },
  {
    num: '01',
    name: 'Презентации',
    subtitle:
      'Питч-деки для топ-менеджмента, инвестиционные материалы и сложная B2B-инфографика с выверенным нарративом.',
    color1: '#0096FF',
    color2: '#56FFCC',
    color3: '#192A88',
    noiseStrength: 1.15,
  },
  {
    num: '02',
    name: 'Веб-системы',
    subtitle:
      'Живые сайты, интерактивные конфигураторы и 3D-лаборатории под ключ — от дизайн-системы до продакшена.',
    color1: '#7C3AED',
    color2: '#FF6EC7',
    color3: '#1B1145',
    noiseStrength: 1.05,
  },
  {
    num: '03',
    name: 'Брендинг',
    subtitle:
      'Брендбуки, упаковка, выставочные носители и AI-кампании — цельный визуальный язык в каждой точке контакта.',
    color1: '#FF430A',
    color2: '#FFD166',
    color3: '#1E0E0A',
    noiseStrength: 1.2,
  },
];

// Film-grade atmospheric dark-editorial organic mesh palettes (paired with real SVG noise grain!)
const siblingMeshes = [
  'radial-gradient(ellipse at 25% 20%, rgba(160, 178, 224, 0.78) 0%, rgba(96, 108, 152, 0.55) 45%, #161822 100%)',
  'radial-gradient(ellipse at 55% 42%, rgba(45, 76, 198, 0.72) 0%, rgba(14, 24, 72, 0.85) 52%, #08090F 100%)',
  'radial-gradient(ellipse at 70% 30%, rgba(224, 126, 62, 0.75) 0%, rgba(128, 62, 34, 0.65) 48%, #18100C 100%)',
  'radial-gradient(ellipse at 35% 65%, rgba(62, 114, 92, 0.7) 0%, rgba(22, 46, 54, 0.8) 52%, #0B1012 100%)',
  'radial-gradient(ellipse at 65% 35%, rgba(146, 148, 212, 0.72) 0%, rgba(76, 74, 128, 0.6) 50%, #14141E 100%)',
  'radial-gradient(ellipse at 38% 58%, rgba(28, 132, 154, 0.68) 0%, rgba(12, 44, 58, 0.82) 55%, #080D10 100%)',
  'radial-gradient(ellipse at 62% 38%, rgba(154, 68, 138, 0.72) 0%, rgba(58, 24, 88, 0.82) 52%, #100918 100%)',
  'radial-gradient(ellipse at 30% 40%, rgba(196, 98, 38, 0.68) 0%, rgba(78, 34, 16, 0.82) 55%, #120B08 100%)',
];

const presentationDecks: { title: string; slides: MonoSlide[] }[] = [
  {
    title: 'МЗТА: экосистема АСУ ТП',
    slides: [
      { bg: '#FF430A', fg: '#FFFFFF', label: '01 · Экосистема АСУ ТП нового поколения', note: 'Генеративный дизайн экосистемы автоматизации для бренда со 100-летней историей.' },
      { bg: '#161618', fg: '#FFFFFF', label: '02 · Архитектура контроллеров и SCADA', note: 'Модульная инфографика и единый визуальный язык презентации.' },
      { bg: '#220904', fg: '#FFFFFF', label: '03 · 100 лет инженерной школы', note: 'Монохромная заглушка кейса — финальные слайды загрузим далее.' },
    ],
  },
  {
    title: 'РТК Автоматика: B2B-питчи',
    slides: [
      { bg: '#0D3B46', fg: '#FFFFFF', label: '01 · Инженерные решения для B2B', note: 'База 20+ адаптируемых слайдов для коммерческих переговоров.' },
      { bg: '#091840', fg: '#FFFFFF', label: '02 · Дорожная карта и внедрение', note: 'Упаковка сложного технического контента.' },
    ],
  },
  {
    title: 'Инвест-презентации и SuperSCADA',
    slides: [
      { bg: '#4C1D95', fg: '#FFFFFF', label: '01 · Инвестиционный питч-дек', note: 'Структурирование unit-экономики, рынка и продуктового нарратива.' },
      { bg: '#160B33', fg: '#FFFFFF', label: '02 · Продуктовая линейка SuperSCADA', note: 'Интерфейс, ГИС, сценарии внедрения и Q&A для ЛПР.' },
    ],
  },
];

export default function HeroToPresentations() {
  const [presetIdx, setPresetIdx] = useState(0);
  const [modalDeckIdx, setModalDeckIdx] = useState<number | null>(null);
  const { setHeroPresetColors } = useOrbSync();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const dockWrapRef = useRef<HTMLDivElement>(null);
  const bottomPillRef = useRef<HTMLDivElement>(null);
  const windowChromeRef = useRef<HTMLDivElement>(null);
  const windowBodyRef = useRef<HTMLDivElement>(null);
  const sec2LeftRef = useRef<HTMLDivElement>(null);
  const parallaxTealRef = useRef<HTMLDivElement>(null);
  const parallaxDarkRef = useRef<HTMLDivElement>(null);

  const current = presets[presetIdx];

  useEffect(() => {
    setHeroPresetColors([current.color1, current.color2, current.color3]);
  }, [current.color1, current.color2, current.color3, setHeroPresetColors]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const grid = gridRef.current;
    if (!wrapper || !grid) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      const siblings = gsap.utils.toArray<HTMLElement>('.sg-hero-sibling');
      const allTiles = gsap.utils.toArray<HTMLElement>('.sg-hero-grid-tile');

      gsap.set(grid, { scale: 3.16, rotation: 0, xPercent: 0, yPercent: 0 });
      gsap.set(allTiles, { borderRadius: 0 });
      gsap.set(siblings, { opacity: 1 });
      gsap.set(heroCopyRef.current, { opacity: 1, scale: 1 });
      gsap.set(dockWrapRef.current, { opacity: 1, y: 0, scale: 1 });
      gsap.set(bottomPillRef.current, { opacity: 0, scaleX: 0.4 });
      gsap.set(windowChromeRef.current, { opacity: 0, y: -14 });
      gsap.set(windowBodyRef.current, { opacity: 0, y: 12 });
      gsap.set(sec2LeftRef.current, { opacity: 0, y: 36, pointerEvents: 'none' });
      gsap.set(parallaxTealRef.current, { y: '108vh', opacity: 0.95 });
      gsap.set(parallaxDarkRef.current, { y: '118vh', opacity: 0.95 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
        },
      });

      // PHASE 1 (0 -> 0.24): Hero shrinks & tilts -4.2deg into the grainy 3x3 grid!
      tl.to(heroCopyRef.current, { opacity: 0, scale: 0.65, duration: 0.14, ease: 'power2.in' }, 0)
        .to(dockWrapRef.current, { opacity: 0, y: 20, scale: 0.72, duration: 0.16, ease: 'power2.in' }, 0.02)
        .to(bottomPillRef.current, { opacity: 1, scaleX: 1, duration: 0.12, ease: 'power2.out' }, 0.14)
        .to(grid, { scale: 1.04, rotation: -4.2, duration: 0.24, ease: 'power2.inOut' }, 0)
        .to(allTiles, { borderRadius: 18, duration: 0.2, ease: 'power1.out' }, 0.02);

      // PHASE 2 (0.24 -> 0.48): Grid un-tilts to 0deg, shifts right, surrounding 8 grainy tiles dim!
      tl.to(grid, { rotation: 0, xPercent: 18, scale: 0.94, duration: 0.24, ease: 'power2.inOut' }, 0.24)
        .to(siblings, { opacity: 0.16, duration: 0.22, ease: 'power1.inOut' }, 0.26);

      // PHASE 3 (0.48 -> 0.68): Section 2 («Презентации») Lock-in!
      tl.to(siblings, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0.48)
        .to(grid, { xPercent: 21, yPercent: 0, scale: 1.06, duration: 0.2, ease: 'power2.out' }, 0.48)
        .to(windowChromeRef.current, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' }, 0.52)
        .to(windowBodyRef.current, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' }, 0.54)
        .to(sec2LeftRef.current, { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.18, ease: 'power3.out' }, 0.52);

      // PHASE 4 (0.68 -> 1.00): Parallax showcase windows rise behind left sticky headline & bottom-right!
      tl.to(parallaxTealRef.current, { y: '-8vh', duration: 0.32, ease: 'none' }, 0.66)
        .to(parallaxDarkRef.current, { y: '44vh', duration: 0.32, ease: 'none' }, 0.70)
        .to(sec2LeftRef.current, { y: -24, duration: 0.32, ease: 'none' }, 0.68);
    });

    return () => mm.revert();
  }, []);

  const nextPreset = () => setPresetIdx((p) => (p + 1) % presets.length);
  const prevPreset = () => setPresetIdx((p) => (p - 1 + presets.length) % presets.length);

  return (
    <div id="hero" ref={wrapperRef} className="sg-choreo-track">
      <div id="presentations" style={{ position: 'absolute', top: '58%', left: 0, width: 1, height: 1 }} />

      <div className="sg-choreo-stage">
        {/* PARALLAX BACK WINDOW #2 */}
        <div
          ref={parallaxTealRef}
          className="sg-parallax-teal hide-on-mobile"
          onClick={() => setModalDeckIdx(1)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setModalDeckIdx(1);
            }
          }}
        >
          <div className="sg-win-bar sg-win-bar--dark">
            <span /><span /><span />
            <em className="sg-mono-code" style={{ marginLeft: 'auto', opacity: 0.45, fontStyle: 'normal' }}>
              РТК Автоматика · B2B-питчи
            </em>
          </div>
          <div className="sg-parallax-teal-body sg-film-grain-tile" />
        </div>

        {/* PARALLAX WINDOW #3 */}
        <div
          ref={parallaxDarkRef}
          className="sg-parallax-dark hide-on-mobile"
          onClick={() => setModalDeckIdx(2)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setModalDeckIdx(2);
            }
          }}
        >
          <div className="sg-win-bar sg-win-bar--dark">
            <span /><span /><span />
          </div>
          <div className="sg-parallax-dark-body sg-film-grain-tile">
            <div style={{ fontSize: '1.4rem', opacity: 0.7 }}>*</div>
            <div style={{ fontFamily: 'var(--sg-mono)', fontSize: '1.05rem', lineHeight: 1.35, color: 'rgba(255,255,255,0.72)' }}>
              Инвест-презентации
              <br />&amp; SuperSCADA
            </div>
          </div>
        </div>

        {/* 3x3 FILM-GRAIN GRID */}
        <div ref={gridRef} className="sg-choreo-grid">
          <div className="sg-grid-tile sg-hero-grid-tile sg-hero-sibling sg-film-grain-tile" style={{ background: siblingMeshes[0] }} />
          <div className="sg-grid-tile sg-hero-grid-tile sg-hero-sibling sg-film-grain-tile" style={{ background: siblingMeshes[1] }} />
          <div className="sg-grid-tile sg-hero-grid-tile sg-hero-sibling sg-film-grain-tile" style={{ background: siblingMeshes[2] }} />
          <div className="sg-grid-tile sg-hero-grid-tile sg-hero-sibling sg-film-grain-tile" style={{ background: siblingMeshes[3] }} />

          <div
            className="sg-grid-tile sg-hero-grid-tile sg-hero-tile"
            onClick={() => setModalDeckIdx(0)}
            style={{ cursor: 'pointer' }}
          >
            <ShaderGradientCanvas
              color1={current.color1}
              color2={current.color2}
              color3={current.color3}
              noiseStrength={current.noiseStrength}
              grain={0.14}
              speed={0.95}
            />

            <div ref={windowChromeRef} className="sg-win-bar sg-win-bar--light">
              <span /><span /><span />
            </div>

            <div ref={windowBodyRef} className="sg-hero-tile-preview">
              <div className="sg-tile-mini-nav">
                <span>МЗТА</span>
                <span>РТК</span>
                <span>Инвест</span>
                <span>SCADA</span>
              </div>
              <div className="sg-tile-mini-bottom">
                <div className="sg-tile-mini-headline">
                  Презентации,
                  <br />которые
                  <br />запоминаются
                </div>
                <span className="sg-tile-mini-pill">ОТКРЫТЬ ДЕК →</span>
              </div>
            </div>
          </div>

          <div className="sg-grid-tile sg-hero-grid-tile sg-hero-sibling sg-film-grain-tile" style={{ background: siblingMeshes[4] }} />
          <div className="sg-grid-tile sg-hero-grid-tile sg-hero-sibling sg-film-grain-tile" style={{ background: siblingMeshes[5] }} />
          <div className="sg-grid-tile sg-hero-grid-tile sg-hero-sibling sg-film-grain-tile" style={{ background: siblingMeshes[6] }} />
          <div className="sg-grid-tile sg-hero-grid-tile sg-hero-sibling sg-film-grain-tile" style={{ background: siblingMeshes[7] }} />
        </div>

        {/* PHASE 0 HERO FOREGROUND COPY */}
        <div ref={heroCopyRef} className="sg-hero-overlay">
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

            <div className="sg-preset-arrows">
              <button type="button" onClick={nextPreset} className="sg-arrow-btn" aria-label="Следующий пресет">
                <ArrowDown size={15} weight="regular" />
              </button>
              <button type="button" onClick={prevPreset} className="sg-arrow-btn" aria-label="Предыдущий пресет">
                <ArrowUp size={15} weight="regular" />
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={current.num + '-sub'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="sg-hero-sub"
            >
              {current.subtitle}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* PHASE 0 FROSTED BOTTOM DOCK */}
        <div ref={dockWrapRef} className="sg-hero-dock-fixed">
          <span className="sg-dock-caption">Начать проект в удобном формате</span>
          <div className="sg-dock">
            <a href="https://t.me/asphxdel" target="_blank" rel="noopener noreferrer" className="sg-dock-tile" aria-label="Telegram">
              <TelegramLogo size={22} weight="fill" />
            </a>
            <a href="https://max.ru/u/f9LHodD0cOLEAEG1ML1Kb6x0hwUhaitgr4dsB3wLArlv_Mv31pgEbufpBx8" target="_blank" rel="noopener noreferrer" className="sg-dock-tile" aria-label="Max">
              <ChatCircle size={22} weight="fill" />
            </a>
            <a href="mailto:i@asphxdel.ru" className="sg-dock-tile" aria-label="Email">
              <EnvelopeSimple size={22} weight="fill" />
            </a>
            <a href="#presentations" className="sg-btn-orange" style={{ height: '50px', padding: '0 22px' }}>
              Смотреть кейсы →
            </a>
          </div>
        </div>

        <div ref={bottomPillRef} className="sg-collapsed-pill hide-on-mobile" aria-hidden="true" />

        {/* SECTION 2 STICKY LEFT COLUMN */}
        <div ref={sec2LeftRef} className="sg-sec2-left">
          <h2 className="sg-sec2-headline">
            Презентации
            <br />
            для бизнеса
          </h2>
          <p className="sg-sec2-sub">
            Питч-деки, инвестиционная упаковка и сложная
            <br />
            B2B-инфографика с живой визуальной подачей.
          </p>
          <div className="sg-btn-row">
            <button type="button" onClick={() => setModalDeckIdx(0)} className="sg-btn-orange">
              Открыть кейсы →
            </button>
            <a href="#contact" className="sg-btn-white" style={{ color: '#FF430A' }}>
              Обсудить дек
            </a>
          </div>
        </div>
      </div>

      <MonochromeCaseModal
        isOpen={modalDeckIdx !== null}
        onClose={() => setModalDeckIdx(null)}
        title={modalDeckIdx !== null ? presentationDecks[modalDeckIdx].title : ''}
        category="Презентация"
        slides={modalDeckIdx !== null ? presentationDecks[modalDeckIdx].slides : []}
      />
    </div>
  );
}
