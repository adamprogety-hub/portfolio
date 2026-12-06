'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';

const timelineData = [
  {
    year: 'Июнь 2026 — настоящее время',
    title: 'Филанко — Дизайнер презентаций',
    description:
      'Разрабатываю визуальный стиль и шаблоны презентаций, выстраиваю логику повествования и работаю с контентом. Развиваю корпоративный стиль и брендбук, обрабатываю фотографии и готовлю изображения к печати.',
    accent: 'var(--accent-lime)',
    tags: ['Презентации', 'Шаблоны', 'Брендбук'],
    image: '/images/experience/exp-1.png',
  },
  {
    year: 'Март 2024 — июнь 2026',
    title: 'РТК Автоматика — Бренд-менеджер',
    description:
      'Разрабатывал стиль и шаблоны презентаций, поддерживал фирменный стиль и брендбук. Верстал отчёты, каталоги и буклеты, готовил материалы к печати. Создавал графику и дизайн упаковки, представлял готовые материалы руководству.',
    accent: 'var(--accent-cyan)',
    tags: ['Фирменный стиль', 'Вёрстка', 'Полиграфия'],
    image: '/images/experience/exp-2.png',
  },
  {
    year: 'Октябрь 2023 — сентябрь 2024',
    title: 'РТК Автоматика — Дизайнер презентаций',
    description:
      'Создавал презентации для бизнес-задач, проектов и продуктов, готовил материалы для выступлений и вебинаров. Визуализировал отчёты, результаты и дорожные карты с помощью графиков, схем и инфографики.',
    accent: 'var(--accent-magenta)',
    tags: ['Презентации', 'Визуализация данных', 'Инфографика'],
    image: '/images/experience/exp-3.png',
  },
  {
    year: 'Март 2023 — октябрь 2023',
    title: 'НИИ МИГС — Полевой инженер',
    description:
      'Участвовал в выездных испытаниях мостовых сооружений, работал с измерительными приборами и готовил технические отчёты.',
    accent: 'var(--accent-lime)',
    tags: ['Испытания', 'Измерения', 'Технические отчёты'],
    image: '/images/experience/exp-5.png',
  },
  {
    year: '2025',
    title: 'МАДИ — Высшее образование',
    description:
      'Московский автомобильно-дорожный государственный технический университет, факультет дорожных и технологических машин. Направление — «Автоматизация технологических процессов и производств (по отраслям)».',
    accent: 'var(--accent-orange)',
    tags: ['Автоматизация', 'Инженерное образование'],
    image: '/images/experience/exp-4.png',
  },
];

const itemVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.12,
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

export default function Timeline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev === 0 ? timelineData.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev === timelineData.length - 1 ? 0 : prev + 1));
  };

  const handleSelect = (idx: number) => {
    setDirection(idx > activeIndex ? 1 : -1);
    setActiveIndex(idx);
  };

  const item = timelineData[activeIndex];

  return (
    <section id="опыт">
      <div className="section-container">
        {/* Section Header + Slider Controls */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '4rem',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <h2 className="text-section-title">Чем я занимался</h2>

          <div className="presentations-controls">
            <div className="presentations-control-row">
              <div className="presentations-counter" aria-live="polite" aria-atomic="true">
                <strong>{String(activeIndex + 1).padStart(2, '0')}</strong>
                <span>/ {String(timelineData.length).padStart(2, '0')}</span>
              </div>
              <button
                type="button"
                className="presentations-nav-button"
                onClick={handlePrev}
                aria-label="Предыдущий слайд"
              >
                <ArrowLeft size={18} weight="light" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="presentations-nav-button"
                onClick={handleNext}
                aria-label="Следующий слайд"
              >
                <ArrowRight size={18} weight="light" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Slider */}
        <div style={{ position: 'relative', paddingTop: '2.5rem' }}>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={item.title}
              custom={direction}
              initial={{ opacity: 0, x: direction * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -40 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              style={{ position: 'relative' }}
            >
              {/* Card */}
              <div
                className="brutal-card"
                style={{
                  padding: '2rem',
                  cursor: 'default',
                  position: 'relative',
                  overflow: 'visible',
                  minHeight: '260px',
                }}
              >
                {/* Minimalist neon ribbons under the photo */}
                <div
                  className="hide-on-mobile"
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
                    viewBox="0 0 900 260"
                    fill="none"
                    preserveAspectRatio="none"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 0,
                      width: '100%',
                      height: '100%',
                    }}
                  >
                    <path
                      d={
                        activeIndex % 2 === 0
                          ? 'M 420 270 C 520 180, 620 220, 740 110 C 810 45, 860 30, 920 15'
                          : 'M 440 -10 C 560 90, 630 50, 750 150 C 820 210, 865 230, 920 250'
                      }
                      stroke={item.accent}
                      strokeWidth="22"
                      strokeLinecap="round"
                      strokeOpacity="0.22"
                      style={{ filter: `drop-shadow(0 0 18px ${item.accent})` }}
                    />
                    <path
                      d={
                        activeIndex % 2 === 0
                          ? 'M 480 275 C 580 150, 670 245, 790 135 C 845 85, 885 65, 920 55'
                          : 'M 500 -15 C 600 120, 680 30, 800 130 C 855 175, 890 195, 920 210'
                      }
                      stroke={item.accent}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeOpacity="0.14"
                    />
                  </svg>
                </div>

                <div style={{ position: 'relative', zIndex: 1, maxWidth: item.image ? 'calc(100% - 340px)' : '100%' }}>
                  {/* Title */}
                  <h3
                    style={{
                      fontSize: 'clamp(1.1rem, 2vw, 1.5rem)',
                      fontWeight: 800,
                      letterSpacing: '-0.02em',
                      marginBottom: '0.75rem',
                    }}
                  >
                    {item.title}
                  </h3>

                  {/* Description */}
                  <p
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8rem',
                      color: 'var(--fg-muted)',
                      lineHeight: 1.6,
                      marginBottom: 0,
                      maxWidth: '600px',
                    }}
                  >
                    {item.description}
                  </p>
                </div>

                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="hide-on-mobile"
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      right: '5.5rem',
                      height: '320px',
                      width: 'auto',
                      objectFit: 'contain',
                      pointerEvents: 'none',
                      userSelect: 'none',
                      zIndex: 1,
                    }}
                  />
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              marginTop: '1.5rem',
              alignItems: 'center',
            }}
          >
            {timelineData.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.title}
                  onClick={() => handleSelect(idx)}
                  aria-label={`Перейти к слайду ${idx + 1}: ${slide.title}`}
                  style={{
                    width: isActive ? '2.5rem' : '0.75rem',
                    height: '6px',
                    background: isActive ? slide.accent : 'var(--border)',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
