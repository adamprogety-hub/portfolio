'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Globe, Images } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';

import WebPreview from '../ui/WebPreview';
import Lightbox from '../ui/Lightbox';

const webProjectOrder = ['case-04', 'case-05', 'case-06', 'gos-lend', 'asp-cleaning', 'komega-lab'];

const webProjects = [
  {
    id: 'gos-lend',
    title: 'Зелёный контур',
    description:
      'Премиальный лендинг для компании по обработке земельных участков от клещей, борщевика и вредителей. 10 услуг, интерактивный квиз-калькулятор, секция команды и отзывов, Bento-grid UI, мобильный sticky CTA и SEO-оптимизация под Москву и МО.',
    url: 'https://portfolio-37do.vercel.app',
    accent: 'var(--accent-lime)',
    images: Array.from({length: 4}, (_, i) => `/images/web/green/${i + 1}.jpg`),
    isPlaceholder: false,
  },
  {
    id: 'asp-cleaning',
    title: 'Аурачистоты.рф',
    description:
      'Сайт для компании экстренной уборки после смерти, пожара и затопления. Тёмный премиальный дизайн, 6 направлений услуг, протокол работы, блок «дилетанты = угроза» для формирования доверия, форма экстренной связи и Schema.org разметка.',
    url: 'https://aura-two-steel-43.vercel.app',
    accent: 'var(--accent-magenta)',
    images: Array.from({length: 4}, (_, i) => `/images/web/aura/${i + 1}.jpg`),
    isPlaceholder: false,
  },
  {
    id: 'komega-lab',
    title: 'Комега — 3D-лаборатория',
    description:
      'Веб-лаборатория промышленных контроллеров МЗТА с интерактивным 3D-просмотром. Четыре модели ПЛК на вращающемся подиуме, HMI-дашборды на экранах контроллеров, кинематографические переходы между продуктами и детальные спецификации.',
    url: 'https://komega.vercel.app',
    accent: 'var(--accent-cyan)',
    images: Array.from({length: 4}, (_, i) => `/images/web/komega/${i + 1}.jpg`),
    isPlaceholder: false,
    desktopOnly: true,
  },
  {
    id: 'case-04',
    title: 'АЦИнжиниринг: АСУ ТП',
    description:
      'Сайт инжиниринговой компании по программированию ПЛК, сборке шкафов управления и разработке SCADA. Интерактивный конфигуратор помогает собрать параметры объекта, оценить ориентировочную стоимость и подготовить спецификацию.',
    url: 'https://asu-tp-original.vercel.app',
    accent: 'var(--accent-lime)',
    images: Array.from({length: 3}, (_, i) => `/images/web/case-04/${i + 1}.png`),
    isPlaceholder: false,
  },
  {
    id: 'case-05',
    title: 'МЗТА Инжиниринг',
    description:
      'Лендинг по модернизации и сборке шкафов автоматики для бизнес-центров. Упакованы инженерные преимущества, компоненты под задачи объекта, сценарии интеграции с BMS и процесс работы с техническим заданием.',
    url: 'https://eng-new-ten.vercel.app',
    accent: 'var(--accent-magenta)',
    images: Array.from({length: 3}, (_, i) => `/images/web/case-05/${i + 1}.png`),
    isPlaceholder: false,
  },
  {
    id: 'case-06',
    title: 'OCF Copilot',
    description:
      'Интерфейс для подключения и диагностики ПЛК, OPC-серверов, IoT-шлюзов и полевых устройств. В продукте объединены управление промышленными узлами, мониторинг соединений и AI-помощник по настройке оборудования.',
    url: 'https://ocf-hub-1.vercel.app',
    accent: 'var(--accent-cyan)',
    images: Array.from({length: 3}, (_, i) => `/images/web/case-06/${i + 1}.png`),
    isPlaceholder: false,
    desktopOnly: true,
  },
].sort((a, b) => webProjectOrder.indexOf(a.id) - webProjectOrder.indexOf(b.id));

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.15,
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

export default function WebSection() {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<(typeof webProjects)[number] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(2);
  const [visibleSlots, setVisibleSlots] = useState(2.5);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollFrameRef = useRef<number | null>(null);
  const maxStartIndex = Math.ceil(webProjects.length - visibleSlots);
  const visibleRangeLabel = visibleCount === 1
    ? String(activeIndex + 1).padStart(2, '0')
    : `${String(activeIndex + 1).padStart(2, '0')}—${String(Math.min(activeIndex + visibleCount, webProjects.length)).padStart(2, '0')}`;

  const scrollToProject = (index: number) => {
    const nextIndex = Math.max(0, Math.min(index, maxStartIndex));
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(`[data-web-index="${nextIndex}"]`);
    const firstCard = track?.querySelector<HTMLElement>('[data-web-index="0"]');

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

    if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);

    scrollFrameRef.current = requestAnimationFrame(() => {
      const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-web-index]'));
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
      const [nextVisibleSlots, nextVisibleCount] = width > 768
        ? [2.5, 2]
        : [1.5, 1];

      setVisibleSlots(nextVisibleSlots);
      setVisibleCount(nextVisibleCount);
      setActiveIndex((index) => Math.min(index, Math.ceil(webProjects.length - nextVisibleSlots)));
    };

    syncSliderLayout();
    window.addEventListener('resize', syncSliderLayout);

    return () => {
      window.removeEventListener('resize', syncSliderLayout);
      if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
    };
  }, []);

  return (
    <section id="web">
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
          <h2 className="text-section-title">Веб</h2>
          <div className="presentations-controls">
            <div className="presentations-control-row">
              <div className="presentations-counter" aria-live="polite" aria-atomic="true">
                <strong>{visibleRangeLabel}</strong>
                <span>/ {String(webProjects.length).padStart(2, '0')}</span>
              </div>
              <button
                type="button"
                className="presentations-nav-button"
                onClick={() => scrollToProject(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Предыдущий Web-кейс"
              >
                <ArrowLeft size={18} weight="light" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="presentations-nav-button"
                onClick={() => scrollToProject(activeIndex + 1)}
                disabled={activeIndex >= maxStartIndex}
                aria-label="Следующий Web-кейс"
              >
                <ArrowRight size={18} weight="light" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className="presentations-slider-track web-slider-track"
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
          aria-label="Интерактивные Web-кейсы"
          tabIndex={0}
        >
          {webProjects.map((project, i) => (
            <motion.article
              key={project.id}
              data-web-index={i}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={cardVariants}
              className="brutal-card web-slider-card"
              onMouseEnter={() => setHoveredCard(project.id)}
              onMouseLeave={() => setHoveredCard(null)}
              style={{ position: 'relative' }}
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
              <div className="web-slider-preview" style={{ position: 'relative', zIndex: 1 }}>
                <button
                  type="button"
                  className="web-slider-preview-button"
                  onClick={() => {
                    if (!project.isPlaceholder) setActiveProject(project);
                  }}
                  disabled={project.isPlaceholder}
                  aria-label={project.isPlaceholder
                    ? `Материалы проекта «${project.title}» готовятся`
                    : `Открыть галерею проекта «${project.title}»`}
                >
                  <WebPreview
                    isHovered={hoveredCard === project.id}
                    accent={project.accent}
                    images={project.images}
                  />
                </button>
              </div>

              <h3 className="web-slider-title">{project.title}</h3>

              {project.desktopOnly && (
                <div className="web-slider-platform-note">
                  Версия только для десктопа
                </div>
              )}

              <p className="web-slider-description">{project.description}</p>

              {project.url ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', gap: '0.6rem', position: 'relative', zIndex: 1 }}>
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Открыть сайт «${project.title}»`}
                    title="Открыть сайт"
                    className="presentations-nav-button"
                  >
                    <Globe size={18} weight="fill" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    aria-label={`Открыть скриншоты «${project.title}»`}
                    title="Смотреть скриншоты"
                    className="presentations-nav-button"
                  >
                    <Images size={18} weight="fill" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <span className="presentation-placeholder-note web-slider-link">
                  [ Материалы готовятся ]
                </span>
              )}
            </motion.article>
          ))}
        </div>

        <div
          className="presentations-progress web-slider-progress"
          aria-label="Навигация по Web-кейсам"
        >
          {webProjects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              className={`slider-dot${index >= activeIndex && index < activeIndex + visibleCount ? ' slider-dot--active' : ''}`}
              style={{ '--dot-index': index } as React.CSSProperties}
              onClick={() => scrollToProject(index)}
              aria-label={`Перейти к Web-кейсу ${index + 1}`}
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
