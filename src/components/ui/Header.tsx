'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  TelegramLogo,
  ChatCircle,
  EnvelopeSimple,
  Phone,
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

const navLinks = [
  { name: 'Презентации', href: '#presentations' },
  { name: 'Веб',       href: '#web' },
  { name: 'Навыки',    href: '#навыки' },
  { name: 'Опыт',      href: '#опыт' },
];

export default function Header() {
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '60px',
          background: scrolled ? 'var(--header-bg-scrolled)' : 'var(--header-bg)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${scrolled ? 'var(--border)' : 'transparent'}`,
          zIndex: 8900,
          display: 'flex',
          alignItems: 'center',
          padding: '0 var(--section-pad-x)',
          justifyContent: 'space-between',
          gap: '1.5rem',
        }}
      >
        {/* LOGO */}
        <a
          href="#hero"
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            fontSize: 'clamp(0.78rem, 1.5vw, 0.9rem)',
            letterSpacing: '0.04em',
            textDecoration: 'none',
            color: 'var(--fg)',
            display: 'flex',
            gap: '0.4rem',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <span>
            П<span className="hide-on-mobile">ортфолио</span>
          </span>
          <span style={{ color: 'var(--border)', fontWeight: 400 }}>/</span>
          <span style={{ color: 'var(--fg-muted)', fontWeight: 500 }}>
            Д<span className="hide-on-mobile">изайнер</span>
          </span>
        </a>

        {/* CENTER: Minimalist neon ribbon logo */}
        <a
          href="#hero"
          aria-label="Наверх"
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          <svg
            width="42"
            height="20"
            viewBox="0 0 42 20"
            fill="none"
            aria-hidden="true"
          >
            <polygon points="2,20 12,0 16,0 6,20" fill="var(--accent-lime)" />
            <polygon points="10,20 20,0 24,0 14,20" fill="var(--accent-cyan)" />
            <polygon points="18,20 28,0 32,0 22,20" fill="var(--accent-magenta)" />
            <polygon points="26,20 36,0 40,0 30,20" fill="var(--accent-orange)" />
          </svg>
        </a>

        {/* DESKTOP NAV */}
        <nav
          className="header-nav"
          style={{
            display: 'flex',
            gap: '2rem',
            alignItems: 'center',
            flex: 1,
            justifyContent: 'flex-end',
          }}
        >
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onMouseEnter={() => setHoveredLink(link.name)}
              onMouseLeave={() => setHoveredLink(null)}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 600,
                textDecoration: 'none',
                letterSpacing: '0.1em',
                color: hoveredLink === link.name ? 'var(--fg)' : 'var(--fg-muted)',
                transition: 'color 0.15s ease',
              }}
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* RIGHT: Mobile burger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
          {/* MOBILE BURGER */}
          <button
            className="header-mobile-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              color: 'var(--fg)',
              cursor: 'pointer',
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {(() => {
              const dots = [
                { cx: 4, cy: 4, ox: 4, oy: 4 },
                { cx: 10, cy: 4, ox: 7, oy: 7 },
                { cx: 16, cy: 4, ox: 16, oy: 4 },
                { cx: 4, cy: 10, ox: 7, oy: 13 },
                { cx: 10, cy: 10, ox: 10, oy: 10 },
                { cx: 16, cy: 10, ox: 13, oy: 7 },
                { cx: 4, cy: 16, ox: 4, oy: 16 },
                { cx: 10, cy: 16, ox: 13, oy: 13 },
                { cx: 16, cy: 16, ox: 16, oy: 16 },
              ];
              return (
                <motion.svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                  animate={{ rotate: isMobileMenuOpen ? 90 : 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  {dots.map((d, idx) => (
                    <motion.circle
                      key={idx}
                      r={1.55}
                      animate={{
                        cx: isMobileMenuOpen ? d.ox : d.cx,
                        cy: isMobileMenuOpen ? d.oy : d.cy,
                      }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    />
                  ))}
                </motion.svg>
              );
            })()}
          </button>
        </div>

        <style>{`
          @media (max-width: 768px) {
            .header-nav, .header-cta { display: none !important; }
            .header-mobile-toggle { display: inline-flex !important; }
          }
        `}</style>
      </motion.header>

      {/* MOBILE OVERLAY */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: '-100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-100%' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 8800,
              background: 'var(--bg)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              gap: '0.5rem',
              padding: 'var(--section-pad-x)',
              paddingTop: '100px',
              overflowY: 'auto',
            }}
          >
            {navLinks.map((link, i) => (
              <motion.a
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ delay: 0.05 + i * 0.07, duration: 0.4, ease: 'easeOut' }}
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(2.5rem, 10vw, 4rem)',
                  fontWeight: 800,
                  textDecoration: 'none',
                  color: 'var(--fg)',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.1,
                  borderBottom: '1px solid transparent',
                  transition: 'color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--fg-muted)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--fg)')}
              >
                {link.name}
              </motion.a>
            ))}

            {/* Contacts */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginTop: '2.5rem',
                borderTop: '1px solid var(--border)',
                paddingTop: '2rem',
                width: '220px',
              }}
            >
              {[
                { label: 'Telegram', url: 'https://t.me/asphxdel', icon: TelegramLogo },
                { label: 'Max', url: 'https://max.ru/u/f9LHodD0cOLEAEG1ML1Kb6x0hwUhaitgr4dsB3wLArlv_Mv31pgEbufpBx8', icon: ChatCircle },
                { label: 'Email', url: 'mailto:i@asphxdel.ru', icon: EnvelopeSimple },
                { label: 'Телефон', url: 'tel:+79772662007', icon: Phone },
              ].map((c) => {
                const Icon = c.icon;
                return (
                  <a
                    key={c.label}
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={c.label}
                    className="presentations-nav-button"
                  >
                    <Icon size={18} weight="fill" aria-hidden="true" />
                  </a>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
