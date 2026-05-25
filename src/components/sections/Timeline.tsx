'use client';

import { motion } from 'framer-motion';

const timelineData = [
  {
    year: 'Окт 2024 — Н.В.',
    title: 'НТЦ МЗТА — Коммуникационный дизайнер',
    description:
      'Резидент «Сколково», совместные проекты с ПАО «Ростелеком». Презентации полного цикла, инвестиционная упаковка (помогла получить резидентство), пресейл-материалы для «Газпром нефти», «Северстали», «ЕвроХима». Лендинги, анимированные ролики-объяснения, сложная инфографика. Внедрил AI-пайплайн (Midjourney, Kandinsky, Stable Diffusion, Claude). Провожу внутренние мастер-классы.',
    accent: 'var(--accent-lime)',
    tags: ['Figma', 'PowerPoint', 'Midjourney', 'Kandinsky', 'Claude'],
  },
  {
    year: 'Сен 2022 — Окт 2024',
    title: 'РТК Автоматика — Дизайнер презентаций',
    description:
      'Презентации полного цикла для коммерческих предложений, питчей и отраслевых конференций. Внедрил единый шаблон — время на подготовку сократилось на ~40%. Собрал библиотеку из 20+ адаптируемых слайдов по ключевым технологиям. Материалы для двух конференций принесли 8 квалифицированных лидов.',
    accent: 'var(--accent-cyan)',
    tags: ['PowerPoint', 'Figma', 'B2B', 'Шаблоны'],
  },
  {
    year: 'Сен 2021 — Авг 2022',
    title: 'НИИ МИГС — Диджитал-маркетолог',
    description:
      'Презентационные материалы для коммерческих и государственных тендеров на испытания мостовых сооружений. Редизайн корпоративного сайта с нуля — от структуры и UX до финальной вёрстки в Figma. Презентации для топ-менеджмента и материалы для отраслевых выставок. Со временем работа сместилась полностью в дизайн.',
    accent: 'var(--accent-magenta)',
    tags: ['Figma', 'Тендеры', 'Веб-дизайн'],
  },
  {
    year: '2025',
    title: 'МАДИ — Инженер',
    description:
      'Московский автомобильно-дорожный государственный технический университет. Факультет дорожных и технологических машин, специальность «Автоматизация технологических процессов и производств». Инженерное мышление — фундамент работы со сложными техническими продуктами.',
    accent: 'var(--accent-orange)',
    tags: ['МАДИ', 'АСУ ТП', 'Инженер'],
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
  return (
    <section
      id="опыт"
      style={{
        borderBottom: '2px solid var(--border)',
      }}
    >
      <div className="section-container">
        {/* Section Header */}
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
          <div>
            <span
              className="text-label"
              style={{ color: 'var(--accent-orange)' }}
            >
              // 04
            </span>
            <h2 className="text-section-title" style={{ marginTop: '0.5rem' }}>
              Таймлайн
            </h2>
          </div>
          <span className="text-label">Career Path</span>
        </div>

        {/* Timeline */}
        <div
          style={{
            position: 'relative',
            paddingLeft: '3.5rem',
          }}
        >
          {/* Vertical line */}
          <div className="timeline-line" />

          {/* Items */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '3rem',
            }}
          >
            {timelineData.map((item, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                variants={itemVariants}
                style={{
                  position: 'relative',
                }}
              >
                {/* Square dot */}
                <div
                  className="timeline-dot"
                  style={{
                    background: item.accent,
                  }}
                />

                {/* Card */}
                <div
                  className="brutal-card"
                  style={{
                    padding: '2rem',
                    cursor: 'default',
                  }}
                >
                  {/* Year badge */}
                  <div
                    style={{
                      display: 'inline-flex',
                      padding: '0.3rem 0.8rem',
                      border: `2px solid ${item.accent}`,
                      marginBottom: '1rem',
                    }}
                  >
                    <span
                      className="text-label"
                      style={{
                        color: item.accent,
                        letterSpacing: '0.1em',
                      }}
                    >
                      {item.year}
                    </span>
                  </div>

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
                      marginBottom: '1.25rem',
                      maxWidth: '600px',
                    }}
                  >
                    {item.description}
                  </p>

                  {/* Tags */}
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      display: 'flex',
                      flexWrap: 'wrap',
                      columnGap: '0.5rem',
                      rowGap: '0.2rem',
                      alignItems: 'center',
                    }}
                  >
                    {item.tags.map((tag, i) => (
                      <span key={tag} style={{ display: 'inline-flex', alignItems: 'center' }}>
                        <span style={{ color: 'var(--fg)' }}>{tag}</span>
                        {i < item.tags.length - 1 && (
                          <span style={{ color: item.accent, margin: '0 0 0 0.5rem' }}>//</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
