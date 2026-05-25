'use client';

import { motion } from 'framer-motion';

const clients = [
  'ПАО «Ростелеком»',
  '«Сколково»',
  '«Газпром нефть»',
  '«Северсталь»',
  '«ЕвроХим»',
  '«Русский продукт»',
  '«Калугаоблводоканал»',
];

export default function Hero() {
  return (
    <section
      id="hero"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        paddingTop: '60px',
      }}
    >
      {/* ─── ВИДЕО ─── */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      >
        <source src="/hero-bg-mobile.mp4" type="video/mp4" media="(max-width: 768px)" />
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>

      {/* ─── ОВЕРЛЕЙ горизонтальный (тема-адаптивный) ─── */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background: `linear-gradient(
            to right,
            var(--hero-overlay-side-l) 0%,
            var(--hero-overlay-center) 42%,
            var(--hero-overlay-side-r) 100%
          )`,
        }}
      />
      {/* ─── ОВЕРЛЕЙ вертикальный — низ (статус-бар) ─── */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background: `linear-gradient(
            to top,
            var(--hero-overlay-bottom) 0%,
            transparent 32%
          )`,
        }}
      />

      {/* ─── КОНТЕНТ — прижат к низу ─── */}
      <div className="hero-grid" style={{ position: 'relative', zIndex: 2 }}>
        <div className="hero-content-wrapper">

          {/* LEFT — Имя и описание */}
          <motion.div
            className="hero-name-block"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Роль */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span style={{
                display: 'inline-block',
                width: 5,
                height: 5,
                background: 'var(--hero-text-label)',
                flexShrink: 0,
              }} />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.65rem',
                fontWeight: 600,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'var(--hero-text-label)',
              }}>
                Коммуникационный дизайнер · Дизайнер презентаций
              </span>
            </div>

            {/* Имя */}
            <h1 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(3.2rem, 8.5vw, 7.5rem)',
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: '-0.03em',
              color: 'var(--hero-text)',
            }}>
              Илья
              <br />
              Хаймин
            </h1>

            {/* Описание */}
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'clamp(0.88rem, 1.25vw, 1.02rem)',
              color: 'var(--hero-text-sub)',
              lineHeight: 1.7,
              maxWidth: '420px',
            }}>
              B2B-коммуникация на стыке инженерного мышления
              и визуального языка. Работаю с фирстилями клиентов —
              от презентаций для топ-менеджмента до инвестиционной упаковки.
            </p>
          </motion.div>

          {/* RIGHT — Клиенты и CTA */}
          <motion.div
            className="hero-info-block"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Статус — мини-лейбл сверху */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <span style={{
                width: 6, height: 6,
                background: '#4ade80',
                borderRadius: '50%',
                boxShadow: '0 0 7px #4ade80',
                flexShrink: 0,
              }} />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.62rem',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--hero-text-label)',
              }}>
                Открыт к предложениям · Москва
              </span>
            </div>

            {/* Клиенты */}
            <div style={{ width: '100%' }}>
              <span style={{
                display: 'block',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.62rem',
                fontWeight: 700,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'var(--hero-text-label)',
                marginBottom: '0.7rem',
                textAlign: 'right',
              }}>
                Работал с:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '0.35rem' }}>
                {clients.map((name) => (
                  <span key={name} style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.62rem',
                    fontWeight: 500,
                    color: 'var(--hero-text-sub)',
                    background: 'var(--hero-tag-bg)',
                    border: '1px solid var(--hero-tag-border)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                    padding: '0.3rem 0.6rem',
                    whiteSpace: 'nowrap',
                    lineHeight: 1,
                  }}>
                    {name}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA кнопки — равной ширины, ровный ряд */}
            <div className="hero-cta-row">
              <a
                href="#presentations"
                className="hero-btn hero-btn--primary"
              >
                <span>Смотреть кейсы</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 5v14M5 12l7 7 7-7" />
                </svg>
              </a>

              <a
                href="https://t.me/asphxdel"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-btn hero-btn--ghost"
              >
                <span>Telegram</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M7 17L17 7M17 7H7M17 7v10" />
                </svg>
              </a>
            </div>
          </motion.div>

        </div>
      </div>

      {/* ─── СТАТУС-БАР ─── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.6 }}
        style={{
          position: 'relative', zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.875rem var(--section-pad-x)',
          borderTop: '1px solid var(--hero-divider)',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        {(['© 2026 Илья Хаймин', 'Сайты · Презентации · B2B-коммуникация', 'Scroll ↓'] as const).map((text, i) => (
          <span
            key={text}
            className={i === 1 ? 'hide-on-mobile' : ''}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.62rem',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--hero-text-label)',
            }}
          >
            {text}
          </span>
        ))}
      </motion.div>
    </section>
  );
}
