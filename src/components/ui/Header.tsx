'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, ArrowRight, List, X } from '@phosphor-icons/react';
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
          <span>Портфолио</span>
          <span style={{ color: 'var(--border)', fontWeight: 400 }}>/</span>
          <span style={{ color: 'var(--fg-muted)', fontWeight: 500 }}>Дизайнер</span>
        </a>

        {/* DESKTOP NAV */}
        <nav
          className="header-nav"
          style={{
            display: 'flex',
            gap: '2rem',
            alignItems: 'center',
            flex: 1,
            justifyContent: 'center',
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

        {/* RIGHT: Контакты CTA — скролл к секции контактов */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
          <a
            href="#contact"
            className="header-cta hide-on-mobile"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              fontWeight: 700,
              textDecoration: 'none',
              letterSpacing: '0.08em',
              color: 'var(--fg)',
              border: '1px solid var(--border)',
              padding: '0.4rem 0.9rem',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = 'var(--fg)';
              (e.currentTarget as HTMLElement).style.background = 'var(--fg)';
              (e.currentTarget as HTMLElement).style.color = 'var(--bg)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
              (e.currentTarget as HTMLElement).style.background = 'transparent';
              (e.currentTarget as HTMLElement).style.color = 'var(--fg)';
            }}
          >
            Контакты
            <ArrowDown size={14} weight="light" aria-hidden="true" />
          </a>

          {/* MOBILE BURGER */}
          <button
            className="header-mobile-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              fontWeight: 700,
              background: 'none',
              border: '1px solid var(--border)',
              color: 'var(--fg)',
              padding: '0.3rem 0.75rem',
              cursor: 'pointer',
              letterSpacing: '0.08em',
              display: 'none',
            }}
          >
            {isMobileMenuOpen ? (
              <X size={20} weight="light" aria-hidden="true" />
            ) : (
              <List size={20} weight="light" aria-hidden="true" />
            )}
          </button>
        </div>

        <style>{`
          @media (max-width: 768px) {
            .header-nav, .header-cta { display: none !important; }
            .header-mobile-toggle { display: block !important; }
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
              alignItems: 'flex-start',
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
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginTop: '2.5rem',
                borderTop: '1px solid var(--border)',
                paddingTop: '2rem',
                width: '100%',
              }}
            >
              {[
                { label: 'Telegram',  url: 'https://t.me/asphxdel' },
                { label: 'Mail',      url: 'mailto:i@asphxdel.ru' },
                { label: 'Телефон',   url: 'tel:+79772662007' },
              ].map((c) => (
                <a
                  key={c.label}
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--fg-muted)',
                    textDecoration: 'none',
                    letterSpacing: '0.08em',
                    transition: 'color 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--fg)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--fg-muted)')}
                >
                  {c.label}
                  <ArrowRight size={16} weight="light" aria-hidden="true" />
                </a>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
