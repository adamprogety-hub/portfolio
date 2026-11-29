'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight } from '@phosphor-icons/react';

/* ─────────────────────────────────────────────
   Mega CTA — strict modern brutalism style
   ───────────────────────────────────────────── */
export function MegaCTA() {
  const contacts = [
    { label: 'Telegram', href: 'https://t.me/asphxdel', accent: 'var(--accent-lime)' },
    { label: 'Max', href: 'https://max.ru/u/f9LHodD0cOLEAEG1ML1Kb6x0hwUhaitgr4dsB3wLArlv_Mv31pgEbufpBx8', accent: 'var(--accent-magenta)' },
    { label: 'Email', href: 'mailto:i@asphxdel.ru', accent: 'var(--accent-cyan)' },
    { label: '+7 977 266-20-07', href: 'tel:+79772662007', accent: 'var(--accent-orange)' },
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
        borderTop: '2px solid var(--border)',
        background: 'var(--bg)',
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        padding: '6rem 0',
      }}
    >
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
            работать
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
              }}
            >
              вместе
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
            {contacts.map((contact) => (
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
                {contact.label}
                <ArrowUpRight size={20} weight="light" className="arrow-icon" aria-hidden="true" />
              </a>
            ))}
          </div>
        </motion.div>
      </div>

    </section>
  );
}
