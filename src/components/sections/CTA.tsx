'use client';

import { motion } from 'framer-motion';
import {
  TelegramLogo,
  ChatCircle,
  EnvelopeSimple,
  Phone,
} from '@phosphor-icons/react';

/* ─────────────────────────────────────────────
   Mega CTA — strict modern brutalism style
   ───────────────────────────────────────────── */
export function MegaCTA() {
  const contacts = [
    { label: 'Telegram', href: 'https://t.me/asphxdel', accent: 'var(--accent-lime)', icon: TelegramLogo },
    { label: 'Max', href: 'https://max.ru/u/f9LHodD0cOLEAEG1ML1Kb6x0hwUhaitgr4dsB3wLArlv_Mv31pgEbufpBx8', accent: 'var(--accent-magenta)', icon: ChatCircle },
    { label: 'Email', href: 'mailto:i@asphxdel.ru', accent: 'var(--accent-cyan)', icon: EnvelopeSimple },
    { label: '+7 977 266-20-07', href: 'tel:+79772662007', accent: 'var(--accent-orange)', icon: Phone },
  ];

  const stats = [
    { value: '15+', label: 'Презентаций' },
    { value: '6', label: 'Сайтов под ключ' },
    { value: 'AI', label: 'В продакшене' },
    { value: '5 лет', label: 'В коммуникационном дизайне' },
  ];

  return (
    <section
      id="contact"
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: 'var(--bg)',
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        padding: '6rem 0',
      }}
    >
      {/* Wide neon ribbons background */}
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
          viewBox="0 0 1440 700"
          fill="none"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          <path
            d="M -60 620 C 260 440, 520 560, 840 320 C 1060 155, 1260 100, 1500 50"
            stroke="var(--accent-lime)"
            strokeWidth="36"
            strokeLinecap="round"
            strokeOpacity="0.14"
            style={{ filter: 'drop-shadow(0 0 24px var(--accent-lime))' }}
          />
          <path
            d="M -40 120 C 280 280, 560 140, 900 380 C 1140 550, 1300 600, 1500 640"
            stroke="var(--accent-cyan)"
            strokeWidth="22"
            strokeLinecap="round"
            strokeOpacity="0.1"
            style={{ filter: 'drop-shadow(0 0 20px var(--accent-cyan))' }}
          />
          <path
            d="M 120 690 C 420 480, 680 610, 1020 350 C 1200 210, 1360 160, 1520 130"
            stroke="var(--accent-magenta)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeOpacity="0.1"
          />
        </svg>
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: 1400,
          margin: '0 auto',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div style={{ padding: '0 var(--section-pad-x)' }}>
          {/* MASSIVE headline — strict monochrome style with clean air */}
          <motion.h2
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              delay: 0.1,
              duration: 0.8,
              ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
            }}
            className="mega-cta-headline"
          >
            Мы можем
            <br />
            <span
              style={{
                background: 'linear-gradient(90deg, var(--accent-lime), var(--accent-cyan))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                position: 'relative',
                display: 'inline-block',
                marginTop: '0.1rem',
                paddingRight: '0.15em',
              }}
            >
              работать вместе
            </span>
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(0.85rem, 1.5vw, 1.1rem)',
              color: 'var(--fg-muted)',
              lineHeight: 1.7,
              maxWidth: 550,
              marginBottom: '4rem',
            }}
          >
            Презентации, корпоративные сайты, визуальная коммуникация для&nbsp;B2B.
            Инженерный бэкграунд и&nbsp;AI&#8209;пайплайн&nbsp;— чтобы переводить
            сложные технические продукты в&nbsp;чистый визуал.
          </motion.p>
        </div>

        {/* Structured Grid for Contacts & Stats -> Pure Brutalism */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6 }}
          style={{
            borderTop: '2px solid var(--border)',
            borderBottom: '2px solid var(--border)',
          }}
        >
          {/* Stats Row */}
          <div className="mega-grid-row">
            {stats.map((stat) => (
              <div key={stat.label} className="mega-grid-cell">
                <span className="stat-val">{stat.value}</span>
                <span className="stat-lbl">{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Contacts Row */}
          <div className="mega-grid-row" style={{ borderTop: '2px solid var(--border)' }}>
            {contacts.map((contact) => {
              const Icon = contact.icon;
              return (
                <a
                  key={contact.label}
                  href={contact.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mega-grid-link"
                  style={{
                    '--hover-accent': contact.accent,
                  } as React.CSSProperties}
                >
                  <span>{contact.label}</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={18} weight="fill" aria-hidden="true" />
                  </span>
                </a>
              );
            })}
          </div>
        </motion.div>
      </div>

    </section>
  );
}
