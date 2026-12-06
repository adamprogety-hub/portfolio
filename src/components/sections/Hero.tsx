'use client';

import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react';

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
        preload="metadata"
        poster="/hero-poster.jpg"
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
        <source src="/hero-bg-web.mp4" type="video/mp4" />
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
      {/* ─── ОВЕРЛЕЙ вертикальный — низ ─── */}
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
              Занимаюсь генеративным дизайном — делаю видео,
              фотосессии, презентации, сайты и визуальную
              упаковку под ключ.
            </p>
          </motion.div>

          {/* RIGHT — CTA */}
          <motion.div
            className="hero-info-block"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* CTA кнопки — равной ширины, ровный ряд */}
            <div className="hero-cta-row">
              <a
                href="#presentations"
                className="hero-btn hero-btn--primary"
              >
                <span>Смотреть кейсы</span>
                <ArrowDown size={14} weight="light" aria-hidden="true" />
              </a>

              <a
                href="https://t.me/asphxdel"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-btn hero-btn--ghost"
              >
                <span>Telegram</span>
                <ArrowUpRight size={14} weight="light" aria-hidden="true" />
              </a>
            </div>
          </motion.div>

        </div>
      </div>

    </section>
  );
}
