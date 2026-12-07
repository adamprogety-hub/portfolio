'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Images } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import SlidePreview from '../ui/SlidePreview';
import Lightbox from '../ui/Lightbox';

interface PresentationProject {
  id: string;
  title: string;
  description: string;
  accent: string;
  images: string[];
  isPlaceholder?: boolean;
}

const caseImages = (caseId: string, pages: number[]) =>
  pages.map((page) => `/images/presentations/${caseId}/Page ${page}.png`);

const projects: PresentationProject[] = [
  {
    id: 'mzta',
    title: 'МЗТА: экосистема АСУ ТП',
    description:
      'Генеративный дизайн экосистемы автоматизации. Управление визуальной стратегией бренда со 100-летней&nbsp;историей.',
    accent: 'var(--accent-lime)',
    images: Array.from({length: 8}, (_, i) => `/images/presentations/mzta/${i + 1}.jpg`),
  },
  {
    id: 'rtk',
    title: 'РТК Автоматика: B2B-питчи',
    description:
      'Упаковка сложного технического контента. Создание базы 20+ адаптируемых слайдов и единого визуального стиля.',
    accent: 'var(--accent-cyan)',
    images: Array.from({length: 5}, (_, i) => `/images/presentations/rtk/${i + 1}.jpg`),
  },
  {
    id: 'invest',
    title: 'Инвест-презентации',
    description:
      'Финансовые питч-деки для привлечения раундов. Структурирование данных и нарратива.',
    accent: 'var(--accent-magenta)',
    images: Array.from({length: 12}, (_, i) => `/images/presentations/invest/${i + 1}.jpg`),
  },
  {
    id: 'courses',
    title: 'Курсы ПЛК и SCADA',
    description:
      'Методология и визуальные материалы для офлайн-курсов по промышленной автоматизации.',
    accent: 'var(--accent-orange)',
    images: Array.from({length: 7}, (_, i) => `/images/presentations/courses/${i + 1}.jpg`),
  },
  {
    id: 'case-05',
    title: 'SuperSCADA: продуктовый дек',
    description:
      'Продуктовый дек SCADA-платформы: интерфейс, ГИС, сценарии внедрения и Q&A для ЛПР и технических специалистов.',
    accent: 'var(--accent-orange)',
    images: caseImages('case-05', [5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 19]),
  },
  {
    id: 'case-06',
    title: 'Netron: производитель кабеля',
    description:
      'Корпоративно-продуктовая презентация российского производителя кабеля: ассортимент, логистика, реализованные объекты и подтверждение экспертизы.',
    accent: 'var(--accent-lime)',
    images: caseImages('case-06', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
  },
  {
    id: 'case-07',
    title: 'DataHouse: облачные решения',
    description:
      'Техническая презентация облачной платформы: архитектура, виртуальные машины, GPU, Bare Metal и отказоустойчивые хранилища.',
    accent: 'var(--accent-orange)',
    images: caseImages('case-07', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
  },
  {
    id: 'case-08',
    title: 'DataHouse: дата-центр',
    description:
      'Презентация провайдеро-независимого ЦОДа в Екатеринбурге: инженерные системы, безопасность, аренда серверов и стоек.',
    accent: 'var(--accent-lime)',
    images: caseImages('case-08', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
  },
  {
    id: 'case-09',
    title: 'SuperSCADA: версии платформы',
    description:
      'Продуктовый дек о версиях SuperSCADA — от Trial до Enterprise: функциональность, серверная архитектура, СУБД и сертификация.',
    accent: 'var(--accent-magenta)',
    images: caseImages('case-09', [2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 15]),
  },
  {
    id: 'case-10',
    title: 'МЗТА: рынок АСУ ТП',
    description:
      'Аналитическая презентация рынка АСУ ТП и ПЛК: сегментация, импортозамещение, потенциал роста и конкурентное позиционирование.',
    accent: 'var(--accent-orange)',
    images: caseImages('case-10', [1, 2, 3, 4, 5, 6, 7, 8, 9]),
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

export default function Presentations() {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<PresentationProject | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(2);
  const [visibleSlots, setVisibleSlots] = useState(2.5);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollFrameRef = useRef<number | null>(null);
  const maxStartIndex = Math.ceil(projects.length - visibleSlots);
  const visibleRangeLabel = visibleCount === 1
    ? String(activeIndex + 1).padStart(2, '0')
    : `${String(activeIndex + 1).padStart(2, '0')}—${String(Math.min(activeIndex + visibleCount, projects.length)).padStart(2, '0')}`;

  const scrollToProject = (index: number) => {
    const nextIndex = Math.max(0, Math.min(index, maxStartIndex));
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(`[data-case-index="${nextIndex}"]`);
    const firstCard = track?.querySelector<HTMLElement>('[data-case-index="0"]');

    if (!track || !card) return;
    track.scrollTo({
      left: card.offsetLeft - (firstCard?.offsetLeft ?? 0),
      behavior: 'smooth',
    });
    setActiveIndex(nextIndex);
  };

  const updateActiveProject = () => {
    const track = trackRef.current;
    if (!track) return;

    if (scrollFrameRef.current !== null) {
      cancelAnimationFrame(scrollFrameRef.current);
    }

    scrollFrameRef.current = requestAnimationFrame(() => {
      const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-case-index]'));
      const cardStep = cards.length > 1
        ? cards[1].offsetLeft - cards[0].offsetLeft
        : cards[0]?.offsetWidth ?? 1;
      const nextIndex = Math.min(Math.round(track.scrollLeft / cardStep), maxStartIndex);

      setActiveIndex(nextIndex);
    });
  };

  useEffect(() => {
    const syncSliderLayout = () => {
      const width = window.innerWidth;
      const [nextVisibleSlots, nextVisibleCount] = width >= 1600
        ? [4.5, 4]
        : width >= 1200
          ? [3.5, 3]
          : width > 768
            ? [2.5, 2]
            : [1.5, 1];

      setVisibleSlots(nextVisibleSlots);
      setVisibleCount(nextVisibleCount);
      setActiveIndex((index) => Math.min(index, Math.ceil(projects.length - nextVisibleSlots)));
    };

    syncSliderLayout();
    window.addEventListener('resize', syncSliderLayout);

    return () => {
      window.removeEventListener('resize', syncSliderLayout);
      if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
    };
  }, []);

  return (
    <section id="presentations">
      <div className="section-container">
        {/* Section Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '3rem',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <h2 className="text-section-title">Презентации</h2>
          <div className="presentations-controls">
            <div className="presentations-control-row">
              <div className="presentations-counter" aria-live="polite" aria-atomic="true">
                <strong>{visibleRangeLabel}</strong>
                <span>/ {String(projects.length).padStart(2, '0')}</span>
              </div>
              <button
                type="button"
                className="presentations-nav-button"
                onClick={() => scrollToProject(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Предыдущий кейс"
              >
                <ArrowLeft size={18} weight="light" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="presentations-nav-button"
                onClick={() => scrollToProject(activeIndex + 1)}
                disabled={activeIndex >= maxStartIndex}
                aria-label="Следующий кейс"
              >
                <ArrowRight size={18} weight="light" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className="presentations-slider-track"
          onScroll={updateActiveProject}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              scrollToProject(activeIndex - 1);
            }
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              scrollToProject(activeIndex + 1);
            }
          }}
          role="region"
          aria-roledescription="карусель"
          aria-label="Кейсы презентаций"
          tabIndex={0}
        >
          {projects.map((project, i) => (
            <motion.article
              key={project.id}
              data-case-index={i}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={cardVariants}
              className={`brutal-card presentation-card${project.isPlaceholder ? ' is-placeholder' : ''}`}
              onClick={() => {
                if (!project.isPlaceholder) setActiveProject(project);
              }}
              onKeyDown={(event) => {
                if (!project.isPlaceholder && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  setActiveProject(project);
                }
              }}
              onMouseEnter={() => setHoveredCard(project.id)}
              onMouseLeave={() => setHoveredCard(null)}
              role={project.isPlaceholder ? undefined : 'button'}
              tabIndex={project.isPlaceholder ? undefined : 0}
              aria-label={`${String(i + 1).padStart(2, '0')}: ${project.title}${project.isPlaceholder ? ', материалы готовятся' : ', открыть галерею'}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
                cursor: project.isPlaceholder ? 'default' : 'pointer',
                position: 'relative',
              }}
            >
              {/* Minimalist neon ribbons */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                  pointerEvents: 'none',
                  zIndex: 0,
                }}
              >
                <svg
                  viewBox="0 0 600 400"
                  fill="none"
                  preserveAspectRatio="none"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                >
                  <path
                    d={
                      i % 2 === 0
                        ? 'M -20 360 C 140 260, 280 320, 440 160 C 520 80, 570 40, 620 20'
                        : 'M -20 40 C 160 150, 260 90, 430 230 C 510 300, 565 340, 620 370'
                    }
                    stroke={project.accent}
                    strokeWidth="20"
                    strokeLinecap="round"
                    strokeOpacity="0.18"
                    style={{ filter: `drop-shadow(0 0 16px ${project.accent})` }}
                  />
                  <path
                    d={
                      i % 2 === 0
                        ? 'M 40 380 C 190 240, 320 340, 490 190 C 550 135, 590 95, 620 75'
                        : 'M 30 -10 C 190 170, 300 60, 470 200 C 540 260, 585 295, 620 320'
                    }
                    stroke={project.accent}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeOpacity="0.11"
                  />
                </svg>
              </div>
              {/* Interactive Presentation Deck */}
              <SlidePreview
                isHovered={hoveredCard === project.id}
                accent={project.accent}
                images={project.images}
                slideCount={project.images.length}
                statusLabel={project.isPlaceholder ? 'Материалы готовятся' : undefined}
              />

              {/* Title */}
              <h3
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 'clamp(1rem, 2vw, 1.25rem)',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                }}
              >
                {project.title}
              </h3>

              {/* Description */}
              <p
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  color: 'var(--fg-muted)',
                  lineHeight: 1.6,
                  flex: 1,
                }}
                dangerouslySetInnerHTML={{ __html: project.description }}
              />

              {!project.isPlaceholder && (
                <div style={{ display: 'flex', justifyContent: 'center', width: '100%', position: 'relative', zIndex: 1 }}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveProject(project);
                    }}
                    aria-label={`Открыть скриншоты «${project.title}»`}
                    title="Смотреть скриншоты"
                    className="presentations-nav-button"
                  >
                    <Images size={18} weight="fill" aria-hidden="true" />
                  </button>
                </div>
              )}
            </motion.article>
          ))}
        </div>

        <div className="presentations-progress" aria-label="Навигация по кейсам">
          {projects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              className={`slider-dot${index >= activeIndex && index < activeIndex + visibleCount ? ' slider-dot--active' : ''}`}
              style={{ '--dot-index': index } as React.CSSProperties}
              onClick={() => scrollToProject(index)}
              aria-label={`Перейти к кейсу ${index + 1}`}
              aria-pressed={index >= activeIndex && index < activeIndex + visibleCount}
            />
          ))}
        </div>
      </div>
      <Lightbox
        images={activeProject?.images || []}
        title={activeProject?.title || ''}
        isOpen={!!activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
