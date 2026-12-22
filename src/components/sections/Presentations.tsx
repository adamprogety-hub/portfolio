'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowsOutSimple } from '@phosphor-icons/react';
import MonochromeCaseModal, { type MonoSlide } from '../ui/MonochromeCaseModal';
import { useOrbSync } from '../ui/OrbChoreography';

interface PresentationCase {
  id: string;
  index: string;
  title: string;
  client: string;
  category: string;
  description: string;
  slidesCount: number;
  year: string;
  palette: [string, string, string]; // [primary, secondary, deep]
  ink: string;
  slideHeadlines: [string, string, string];
}

const projects: PresentationCase[] = [
  {
    id: 'mzta',
    index: '01',
    client: 'МЗТА',
    title: 'МЗТА: экосистема АСУ ТП',
    category: 'Корпоративный дек',
    description:
      'Генеративный дизайн экосистемы автоматизации. Управление визуальной стратегией бренда со 100-летней историей.',
    slidesCount: 8,
    year: '2026',
    palette: ['#FF430A', '#FF8FA8', '#220904'],
    ink: '#FFFFFF',
    slideHeadlines: ['Экосистема АСУ ТП нового поколения', 'Архитектура контроллеров и SCADA', '100 лет инженерной школы'],
  },
  {
    id: 'rtk',
    index: '02',
    client: 'РТК Автоматика',
    title: 'РТК Автоматика: B2B-питчи',
    category: 'B2B Питч-дек',
    description:
      'Упаковка сложного технического контента. База 20+ адаптируемых слайдов и единый визуальный язык для переговоров.',
    slidesCount: 12,
    year: '2025',
    palette: ['#0096FF', '#56FFCC', '#091840'],
    ink: '#FFFFFF',
    slideHeadlines: ['Инженерные решения для B2B', 'Модульная система 20+ слайдов', 'Дорожная карта внедрения'],
  },
  {
    id: 'invest',
    index: '03',
    client: 'Инвест-раунды',
    title: 'Инвест-презентации',
    category: 'Инвестиции',
    description:
      'Финансовые питч-деки для привлечения раундов. Структурирование unit-экономики, рынка и продуктового нарратива.',
    slidesCount: 12,
    year: '2025',
    palette: ['#7C3AED', '#F472B6', '#160930'],
    ink: '#FFFFFF',
    slideHeadlines: ['Инвестиционное предложение Series A', 'Unit-экономика и рост ×3.4', 'Потенциал рынка и стратегия'],
  },
  {
    id: 'case-05',
    index: '04',
    client: 'SuperSCADA',
    title: 'SuperSCADA: продуктовый дек',
    category: 'Продукт',
    description:
      'Продуктовый дек SCADA-платформы: интерфейс, ГИС, сценарии внедрения и Q&A для ЛПР и технических специалистов.',
    slidesCount: 13,
    year: '2025',
    palette: ['#F59E0B', '#FF430A', '#261105'],
    ink: '#FFFFFF',
    slideHeadlines: ['Единая платформа диспетчеризации', 'ГИС-модуль и телеметрия в реальном времени', 'Сценарии внедрения на объектах'],
  },
  {
    id: 'case-07',
    index: '05',
    client: 'DataHouse',
    title: 'DataHouse: облачные решения',
    category: 'Cloud & IT',
    description:
      'Техническая презентация облачной платформы: архитектура, виртуальные машины, GPU, Bare Metal и хранилища.',
    slidesCount: 11,
    year: '2025',
    palette: ['#06B6D4', '#67E8F9', '#062028'],
    ink: '#FFFFFF',
    slideHeadlines: ['Облачная инфраструктура Tier III', 'GPU-кластеры и Bare Metal', 'Отказоустойчивость 99.98%'],
  },
  {
    id: 'case-06',
    index: '06',
    client: 'Netron',
    title: 'Netron: производитель кабеля',
    category: 'Промышленность',
    description:
      'Корпоративно-продуктовая презентация российского производителя кабеля: ассортимент, логистика и объекты.',
    slidesCount: 11,
    year: '2024',
    palette: ['#10B981', '#A7F3D0', '#06261E'],
    ink: '#FFFFFF',
    slideHeadlines: ['Российское производство кабельных систем', 'Логистика и складская сеть', 'Реализованные объекты'],
  },
  {
    id: 'case-08',
    index: '07',
    client: 'DataHouse ЦОД',
    title: 'DataHouse: дата-центр',
    category: 'Инфраструктура',
    description:
      'Презентация провайдеро-независимого ЦОДа в Екатеринбурге: инженерные системы, безопасность и аренда стоек.',
    slidesCount: 10,
    year: '2025',
    palette: ['#EC4899', '#F9A8D4', '#29091A'],
    ink: '#FFFFFF',
    slideHeadlines: ['Дата-центр в Екатеринбурге', 'Инженерная безопасность и резервирование', 'Аренда серверов и стоек'],
  },
  {
    id: 'courses',
    index: '08',
    client: 'Академия АСУ',
    title: 'Курсы ПЛК и SCADA',
    category: 'Образование',
    description:
      'Методология и визуальные материалы для офлайн-курсов по промышленной автоматизации.',
    slidesCount: 7,
    year: '2024',
    palette: ['#3B82F6', '#93C5FD', '#0A1738'],
    ink: '#FFFFFF',
    slideHeadlines: ['Интенсив по ПЛК и SCADA', 'Практика на реальных стендах', 'Сертификация инженеров'],
  },
];

function buildModalSlides(p: PresentationCase): MonoSlide[] {
  return p.slideHeadlines.map((headline, idx) => ({
    bg: idx === 0 ? p.palette[0] : idx === 1 ? p.palette[2] : '#161618',
    fg: '#FFFFFF',
    label: `${String(idx + 1).padStart(2, '0')} · ${headline}`,
    note: `${p.title} — ${p.description}`,
  }));
}

/**
 * Editorial miniature 16:9 monochrome slide layout inside the 3D deck
 * (looks like a genuine senior-designer presentation slide, not a blank box!)
 */
function EditorialSlideCanvas({
  project,
  slideIdx,
}: {
  project: PresentationCase;
  slideIdx: number;
}) {
  const [c1, c2, c3] = project.palette;
  const bg =
    slideIdx === 0
      ? `linear-gradient(135deg, ${c3} 0%, ${c1} 62%, ${c2} 100%)`
      : slideIdx === 1
        ? `linear-gradient(160deg, #151518 0%, ${c3} 70%, ${c1} 145%)`
        : `linear-gradient(145deg, #101012 0%, #1C1C22 100%)`;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: bg,
        color: '#FFFFFF',
        padding: 'clamp(20px, 3vw, 34px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural Golden Grid hairline inside slide */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.14,
        }}
      >
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '61.8%', width: '1px', background: '#FFFFFF' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: '61.8%', height: '1px', background: '#FFFFFF' }} />
      </div>

      {/* Tactile film-grain overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.08,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 0)',
          backgroundSize: '3px 3px',
        }}
      />

      {/* Top Slide Header Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'var(--sg-mono)',
          fontSize: '0.68rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          opacity: 0.78,
        }}
      >
        <span>{project.client} · {project.category}</span>
        <span>SLIDE 0{slideIdx + 1} / {String(project.slidesCount).padStart(2, '0')}</span>
      </div>

      {/* Middle Slide Composition — differs per slide 0 / 1 / 2 */}
      {slideIdx === 0 && (
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '82%' }}>
          <div
            style={{
              fontFamily: 'var(--font-lora), Lora, Georgia, serif',
              fontSize: 'clamp(1.5rem, 3.1vw, 2.55rem)',
              fontWeight: 400,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              marginBottom: '12px',
            }}
          >
            {project.slideHeadlines[0]}
          </div>
          <div
            style={{
              width: '48px',
              height: '2px',
              background: 'rgba(255,255,255,0.65)',
            }}
          />
        </div>
      )}

      {slideIdx === 1 && (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'grid',
            gridTemplateColumns: '1.618fr 1fr',
            gap: '20px',
            alignItems: 'end',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-lora), Lora, Georgia, serif',
                fontSize: 'clamp(1.25rem, 2.3vw, 1.9rem)',
                lineHeight: 1.16,
                marginBottom: '12px',
              }}
            >
              {project.slideHeadlines[1]}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxWidth: '280px' }}>
              <div style={{ height: '4px', width: '100%', background: 'rgba(255,255,255,0.28)', borderRadius: '99px' }} />
              <div style={{ height: '4px', width: '76%', background: 'rgba(255,255,255,0.18)', borderRadius: '99px' }} />
            </div>
          </div>
          {/* Minimal monochrome chart wireframe */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '84px', justifyContent: 'flex-end' }}>
            {[38, 62, 48, 92].map((h, i) => (
              <div
                key={i}
                style={{
                  width: '18px',
                  height: `${h}%`,
                  background: i === 3 ? c1 : 'rgba(255,255,255,0.22)',
                  borderRadius: '4px 4px 0 0',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {slideIdx === 2 && (
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              fontFamily: 'var(--font-lora), Lora, Georgia, serif',
              fontSize: 'clamp(1.25rem, 2.3vw, 1.9rem)',
              lineHeight: 1.16,
              marginBottom: '16px',
            }}
          >
            {project.slideHeadlines[2]}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {[c1, c2, 'rgba(255,255,255,0.12)'].map((fill, i) => (
              <div
                key={i}
                style={{
                  height: '58px',
                  borderRadius: '10px',
                  background: fill,
                  border: '1px solid rgba(255,255,255,0.15)',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Bottom Slide Footer */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'var(--sg-mono)',
          fontSize: '0.65rem',
          opacity: 0.65,
        }}
      >
        <span>16:9 · {project.year}</span>
        <span>МОНОХРОМНЫЙ МАКЕТ СЛАЙДА</span>
      </div>
    </div>
  );
}

export default function Presentations() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [isDeckHovered, setIsDeckHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [modalCase, setModalCase] = useState<PresentationCase | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const { setActiveSectionColors } = useOrbSync();

  const active = projects[activeIdx];

  const selectProject = (idx: number) => {
    setActiveIdx(idx);
    setSlideIdx(0);
    setActiveSectionColors(projects[idx].palette);
  };

  const handlePrev = () => selectProject((activeIdx - 1 + projects.length) % projects.length);
  const handleNext = () => selectProject((activeIdx + 1) % projects.length);

  const onDeckMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = deckRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 9 });
  };

  const onDeckLeave = () => {
    setIsDeckHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <section id="presentations" className="sg-section-dark">
      <div className="sg-container">
        {/* TOP EDITORIAL BAR */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '20px',
            flexWrap: 'wrap',
            paddingBottom: '28px',
            marginBottom: '44px',
            borderBottom: '1px solid rgba(255,255,255,0.09)',
          }}
        >
          <div>
            <span className="sg-mono-code" style={{ color: '#FF430A', display: 'block', marginBottom: '10px' }}>
              01 · ПРЕЗЕНТАЦИИ
            </span>
            <h2 className="sg-h2" style={{ color: '#FFFFFF' }}>
              Презентации
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span className="sg-mono-code" style={{ color: 'rgba(255,255,255,0.5)' }}>
              <strong style={{ color: '#FFFFFF' }}>{active.index}</strong> / {String(projects.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              className="sg-arrow-btn"
              aria-label="Предыдущий кейс"
            >
              <ArrowLeft size={15} weight="bold" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="sg-arrow-btn"
              aria-label="Следующий кейс"
            >
              <ArrowRight size={15} weight="bold" />
            </button>
          </div>
        </div>

        {/* CANON GOLDEN GRID (61.8% 3D Interactive Slide Deck | 38.2% Editorial Case Spec & Index) */}
        <div className="pres-golden-grid">
          {/* LEFT 61.8% — 3D STACKED PRESENTATION DECK */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div
              ref={deckRef}
              onPointerEnter={() => setIsDeckHovered(true)}
              onPointerMove={onDeckMove}
              onPointerLeave={onDeckLeave}
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 10',
                perspective: '1200px',
                paddingTop: '18px',
              }}
            >
              {/* Back Slide #3 (Depth Layer) */}
              <motion.div
                aria-hidden="true"
                animate={{
                  y: isDeckHovered ? -22 : -14,
                  scale: isDeckHovered ? 0.91 : 0.92,
                  rotateZ: isDeckHovered ? -2.2 : 0,
                  opacity: 0.42,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                style={{
                  position: 'absolute',
                  inset: '18px 0 0 0',
                  borderRadius: '18px',
                  background: '#18181B',
                  border: '1px solid rgba(255,255,255,0.1)',
                  zIndex: 1,
                }}
              />

              {/* Back Slide #2 (Depth Layer with Case Accent Tint) */}
              <motion.div
                aria-hidden="true"
                animate={{
                  y: isDeckHovered ? -11 : -7,
                  scale: isDeckHovered ? 0.96 : 0.96,
                  rotateZ: isDeckHovered ? 1.4 : 0,
                  opacity: 0.72,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                style={{
                  position: 'absolute',
                  inset: '18px 0 0 0',
                  borderRadius: '18px',
                  background: active.palette[2],
                  border: '1px solid rgba(255,255,255,0.14)',
                  zIndex: 2,
                }}
              />

              {/* Front Active 16:9 Slide (Interactive 3D Tilt + Flip on Click) */}
              <motion.div
                animate={{
                  rotateX: tilt.rx,
                  rotateY: tilt.ry,
                }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                onClick={() => setSlideIdx((s) => (s + 1) % 3)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSlideIdx((s) => (s + 1) % 3);
                  }
                }}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.2)',
                  boxShadow: '0 30px 70px rgba(0,0,0,0.6)',
                  cursor: 'pointer',
                  zIndex: 3,
                  transformStyle: 'preserve-3d',
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${active.id}-${slideIdx}`}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <EditorialSlideCanvas project={active} slideIdx={slideIdx} />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Inline Slide Flipper + Fullscreen Button */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {[0, 1, 2].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSlideIdx(s)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: '11px',
                      border: s === slideIdx ? '1px solid rgba(255,255,255,0.4)' : '1px solid rgba(255,255,255,0.09)',
                      background: s === slideIdx ? 'rgba(255,255,255,0.12)' : 'transparent',
                      color: s === slideIdx ? '#FFFFFF' : '#888888',
                      fontFamily: 'var(--sg-mono)',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                    }}
                  >
                    Слайд 0{s + 1}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setModalCase(active)}
                className="sg-btn-orange"
                style={{ height: '42px', padding: '0 18px', fontSize: '0.84rem' }}
              >
                <ArrowsOutSimple size={16} weight="bold" />
                <span>Открыть дек</span>
              </button>
            </div>
          </div>

          {/* RIGHT 38.2% — EDITORIAL CASE DETAILS + CLEAN DIRECTORY */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '24px' }}>
            {/* Active Case Summary */}
            <div
              className="sg-glass-stage"
              style={{
                padding: '24px',
                borderRadius: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="sg-mono-code" style={{ color: '#FF430A' }}>
                  {active.category}
                </span>
                <span className="sg-mono-code" style={{ color: '#777777' }}>
                  {active.slidesCount} слайдов · {active.year}
                </span>
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-lora), Lora, Georgia, serif',
                  fontWeight: 400,
                  fontSize: 'clamp(1.35rem, 2.2vw, 1.75rem)',
                  lineHeight: 1.2,
                  color: '#FFFFFF',
                  margin: 0,
                }}
              >
                {active.title}
              </h3>

              <p className="sg-lead" style={{ color: '#A8A8A8', fontSize: '0.88rem' }}>
                {active.description}
              </p>
            </div>

            {/* Minimal Hairline Index of Cases */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {projects.map((p, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectProject(idx)}
                    onMouseEnter={() => selectProject(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      width: '100%',
                      padding: '12px 6px',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          background: isSelected ? p.palette[0] : 'rgba(255,255,255,0.18)',
                          boxShadow: isSelected ? `0 0 10px ${p.palette[0]}` : 'none',
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontFamily: isSelected ? 'var(--font-lora), Lora, serif' : 'var(--sg-sans)',
                          fontSize: isSelected ? '1.02rem' : '0.88rem',
                          color: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.48)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          transition: 'color 0.2s ease',
                        }}
                      >
                        {p.title}
                      </span>
                    </div>
                    <span
                      className="sg-mono-code"
                      style={{
                        color: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.28)',
                        flexShrink: 0,
                      }}
                    >
                      {p.index}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <style>{`
          .pres-golden-grid {
            display: grid;
            grid-template-columns: 1.618fr 1fr;
            gap: clamp(2rem, 4.5vw, 4rem);
            align-items: start;
          }
          @media (max-width: 960px) {
            .pres-golden-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
      </div>

      <MonochromeCaseModal
        isOpen={!!modalCase}
        onClose={() => setModalCase(null)}
        title={modalCase?.title || ''}
        category="Презентация"
        slides={modalCase ? buildModalSlides(modalCase) : []}
      />
    </section>
  );
}
