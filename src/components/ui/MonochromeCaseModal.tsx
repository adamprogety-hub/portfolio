'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from '@phosphor-icons/react';

export interface MonoSlide {
  bg: string;
  fg: string;
  label: string;
  note: string;
}

interface MonochromeCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  category: string;
  slides: MonoSlide[];
}

export default function MonochromeCaseModal({
  isOpen,
  onClose,
  title,
  category,
  slides,
}: MonochromeCaseModalProps) {
  const [idx, setIdx] = useState(0);

  const swipeStart = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIdx((p) => (p + 1) % slides.length);
      if (e.key === 'ArrowLeft') setIdx((p) => (p - 1 + slides.length) % slides.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, slides.length]);

  const current = slides[idx] || slides[0];

  return (
    <AnimatePresence onExitComplete={() => setIdx(0)}>
      {isOpen && current && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={title}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(10, 10, 10, 0.84)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(1rem, 4vw, 2.5rem)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '920px',
              background: 'rgba(14, 14, 14, 0.86)',
              backdropFilter: 'blur(24px) saturate(180%)',
              WebkitBackdropFilter: 'blur(24px) saturate(180%)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '0px',
              maxHeight: '100%',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              padding: 'clamp(12px, 3.5vw, 24px)',
              color: '#F5F5F2',
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                gap: '1rem',
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    color: '#8A8A8A',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  }}
                >
                  {category} · Превью в разработке
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{title}</div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="presentations-nav-button"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {/* Golden Ratio Monochrome Slide */}
            <div
              className="golden-aspect sg-case-slide"
              onPointerDown={(event) => {
                if (event.isPrimary) swipeStart.current = event.clientX;
              }}
              onPointerCancel={() => { swipeStart.current = null; }}
              onPointerUp={(event) => {
                if (swipeStart.current === null || !event.isPrimary) return;
                const dx = event.clientX - swipeStart.current;
                swipeStart.current = null;
                if (Math.abs(dx) > 40) {
                  setIdx((i) => (i + (dx < 0 ? 1 : -1) + slides.length) % slides.length);
                }
              }}
              style={{
                width: '100%',
                borderRadius: '0px',
                background: current.bg,
                color: current.fg,
                padding: 'clamp(14px, 4vw, 34px)',
                gap: '20px',
                touchAction: 'pan-y pinch-zoom',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  opacity: 0.78,
                }}
              >
                <span>SLIDE {String(idx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
                <span>φ 1.618</span>
              </div>

              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: 'clamp(min(1.8rem, 6vw), 4vw, 3.2rem)',
                    fontWeight: 800,
                    letterSpacing: '-0.03em',
                    lineHeight: 1.05,
                    marginBottom: '10px',
                  }}
                >
                  {current.label}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.92rem',
                    opacity: 0.82,
                    maxWidth: '520px',
                  }}
                >
                  {current.note}
                </div>
              </div>
            </div>

            {/* Controls */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '16px',
              }}
            >
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={`slider-dot${i === idx ? ' slider-dot--active' : ''}`}
                    aria-label={`Слайд ${i + 1}`}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setIdx((p) => (p - 1 + slides.length) % slides.length)}
                  className="presentations-nav-button"
                  aria-label="Предыдущий слайд"
                >
                  <ArrowLeft size={16} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => setIdx((p) => (p + 1) % slides.length)}
                  className="presentations-nav-button"
                  aria-label="Следующий слайд"
                >
                  <ArrowRight size={16} weight="bold" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
