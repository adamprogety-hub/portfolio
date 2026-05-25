'use client';

import { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';

// Row 1 — инструменты (софт + AI)
const skillsRow1 = [
  'Figma',
  'MS PowerPoint',
  'Adobe Photoshop',
  'Adobe Illustrator',
  'Adobe InDesign',
  'Midjourney',
  'Kandinsky',
  'Stable Diffusion',
  'Runway',
  'Luma',
  'Claude',
  'ChatGPT',
  'NotebookLM',
  'Google AI Studio',
  'NanoBanana',
];

// Row 2 — компетенции и направления
const skillsRow2 = [
  'Дизайн презентаций',
  'Коммуникационный дизайн',
  'Бизнес-презентации',
  'Инвестиционные презентации',
  'Тендерные материалы',
  'Визуальная коммуникация',
  'Визуализация данных',
  'Инфографика',
  'Арт-дирекшен',
  'Структурирование информации',
  'Веб-дизайн',
  'Анимация презентаций',
  'Видео для презентаций',
  'Анализ целевой аудитории',
  'Мастер-классы',
];

const skillTooltips: Record<string, string> = {
  // Софт
  'Figma': 'Основной инструмент: презентации, лендинги, дизайн-системы.',
  'MS PowerPoint': 'Стандарт индустрии для B2B-питчей и инвест-материалов.',
  'Adobe Photoshop': 'Обработка визуалов, ретушь, композиты для презентаций.',
  'Adobe Illustrator': 'Векторная графика, иконки, инфографика, типографика.',
  'Adobe InDesign': 'Многостраничные документы, брошюры, отчёты.',
  // AI-визуалы
  'Midjourney': 'Концепт-арты и рендеры для презентаций и сайтов.',
  'Kandinsky': 'Российская нейросеть в продакшен-пайплайне МЗТА.',
  'Stable Diffusion': 'Контролируемая генерация под бренд-гайды клиента.',
  'Runway': 'Оживление статичных сцен — видео для презентаций.',
  'Luma': 'AI-видео для роликов-объяснений сложных продуктов.',
  // AI-текст
  'Claude': 'Разбор технических брифов, подбор визуальных метафор.',
  'ChatGPT': 'Структурирование контента, копирайтинг, drafts.',
  'NotebookLM': 'Анализ массивов документации перед началом проекта.',
  'Google AI Studio': 'Прототипирование AI-сценариев под задачи клиента.',
  'NanoBanana': 'Точечная генерация и редактирование изображений.',
  // Компетенции
  'Дизайн презентаций': 'Полный цикл — от брифа и структуры до финальной сборки.',
  'Коммуникационный дизайн': 'Перевод сложных смыслов в чистый визуальный язык.',
  'Бизнес-презентации': 'Материалы для топ-менеджмента и переговоров с заказчиками.',
  'Инвестиционные презентации': 'Упаковка для инвест-раундов. Резидентство в «Сколково».',
  'Тендерные материалы': 'Питч-деки для коммерческих и государственных тендеров.',
  'Визуальная коммуникация': 'Системный подход к внешним коммуникациям компании.',
  'Визуализация данных': 'Превращение цифр и таблиц в понятный визуал.',
  'Инфографика': 'Сложная инфографика для технических продуктов B2B.',
  'Арт-дирекшен': 'Удержание визуальной цельности в разных фирстилях клиентов.',
  'Структурирование информации': 'Превращаю хаос брифа в логичный нарратив слайдов.',
  'Веб-дизайн': 'Корпоративные сайты и лендинги — от UX до финальной вёрстки.',
  'Анимация презентаций': 'Кинетика, переходы, акценты внутри слайдов.',
  'Видео для презентаций': 'Анимированные ролики-объяснения для этапа погружения.',
  'Анализ целевой аудитории': 'Разбор ЦА и конкурентов перед стратегией позиционирования.',
  'Мастер-классы': 'Обучил 50+ сотрудников основам визуальной коммуникации.',
};

function MarqueeRow({
  items,
  direction,
  onHoverItem,
  onLeaveItem,
}: {
  items: string[];
  direction: 'left' | 'right';
  onHoverItem: (item: string) => void;
  onLeaveItem: () => void;
}) {
  // Duplicate for seamless loop
  const doubled = [...items, ...items];

  return (
    <div
      style={{
        overflow: 'hidden',
        borderBottom: '2px solid var(--border)',
        padding: '1.5rem 0',
      }}
    >
      <div
        className={`marquee-track ${
          direction === 'left' ? 'marquee-left' : 'marquee-right'
        }`}
        style={{ gap: '1rem' }}
      >
        {doubled.map((skill, i) => (
          <span
            key={`${skill}-${i}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '0.75rem 1.5rem',
              border: '2px solid var(--border)',
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(0.75rem, 1.2vw, 0.9rem)',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--fg)',
              whiteSpace: 'nowrap',
              marginRight: '1rem',
              transition: 'all 0.15s',
              cursor: 'default',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.borderColor = 'var(--accent-cyan)';
              el.style.color = 'var(--accent-cyan)';
              el.style.boxShadow = '3px 3px 0 var(--accent-cyan)';
              onHoverItem(skill);
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.borderColor = 'var(--border)';
              el.style.color = 'var(--fg)';
              el.style.boxShadow = 'none';
              onLeaveItem();
            }}
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Skills() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  const translateX = useTransform(mouseX, (v) => {
    if (typeof window === 'undefined') return `${v + 15}px`;
    return v > window.innerWidth / 2 ? `calc(${v}px - 100% - 15px)` : `${v + 15}px`;
  });

  const translateY = useTransform(mouseY, (v) => {
    if (typeof window === 'undefined') return `${v + 15}px`;
    return v > window.innerHeight - 100 ? `calc(${v}px - 100% - 15px)` : `${v + 15}px`;
  });

  const boxShadow = useTransform(mouseX, (v) => {
    if (typeof window === 'undefined') return '4px 4px 0 var(--accent-magenta)';
    return v > window.innerWidth / 2 ? '-4px 4px 0 var(--accent-magenta)' : '4px 4px 0 var(--accent-magenta)';
  });

  const tooltipStyleBase: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    background: 'var(--fg)',
    color: 'var(--bg)',
    padding: '0.6rem 1rem',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    pointerEvents: 'none',
    zIndex: 9999,
    whiteSpace: 'nowrap',
  };

  return (
    <section
      id="навыки"
      onMouseMove={(e) => {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      }}
      style={{
        borderBottom: '2px solid var(--border)',
        position: 'relative',
      }}
    >
      {/* Dynamic Cursor Tooltip */}
      {hoveredSkill && skillTooltips[hoveredSkill] && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            ...tooltipStyleBase,
            x: translateX,
            y: translateY,
            boxShadow,
          }}
        >
          {skillTooltips[hoveredSkill]}
        </motion.div>
      )}
      {/* Section Header */}
      <div
        className="section-container"
        style={{ paddingBottom: '2rem' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span
              className="text-label"
              style={{ color: 'var(--accent-magenta)' }}
            >
              // 03
            </span>
            <h2 className="text-section-title" style={{ marginTop: '0.5rem' }}>
              Инструменты и навыки
            </h2>
          </div>
          <span className="text-label">Design · AI · Communication</span>
        </div>
      </div>

      {/* Marquee Rows — full-bleed */}
      <div style={{ borderTop: '2px solid var(--border)' }}>
        <MarqueeRow items={skillsRow1} direction="left" onHoverItem={setHoveredSkill} onLeaveItem={() => setHoveredSkill(null)} />
        <MarqueeRow items={skillsRow2} direction="right" onHoverItem={setHoveredSkill} onLeaveItem={() => setHoveredSkill(null)} />
      </div>
    </section>
  );
}
