'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { List, X } from '@phosphor-icons/react';
import { CHAPTERS, chapterProgress, sceneDistance } from '@/data/chapters';

export default function Header() {
  const [chapterTitle, setChapterTitle] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [measured, setMeasured] = useState(false);

  const anchorRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const collapseTimerRef = useRef<number | null>(null);

  const targetWidth = useMotionValue(156);
  const springWidth = useSpring(targetWidth, {
    stiffness: 400,
    damping: 35,
    mass: 0.72,
  });

  const activeChapter = CHAPTERS.find((c) => c.title === chapterTitle) ?? null;
  const previewChapter =
    hoveredIdx !== null ? CHAPTERS[hoveredIdx] ?? null : activeChapter;
  const islandAccent = previewChapter?.accent ?? '#FFFFFF';

  useEffect(() => {
    const onChapter = (e: Event) => {
      const detail = (e as CustomEvent<string | null>).detail ?? null;
      setChapterTitle(detail);
    };
    window.addEventListener('portfolio:chapter', onChapter);
    return () => window.removeEventListener('portfolio:chapter', onChapter);
  }, []);

  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const sync = () => {
      const w = Math.ceil(el.getBoundingClientRect().width);
      if (w > 0) {
        if (!measured) {
          targetWidth.jump(w);
          springWidth.jump(w);
          setMeasured(true);
        } else {
          targetWidth.set(w);
        }
      }
    };

    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measured, targetWidth, springWidth, expanded, chapterTitle]);

  useEffect(() => {
    return () => {
      if (collapseTimerRef.current !== null) {
        window.clearTimeout(collapseTimerRef.current);
      }
    };
  }, []);

  const openIsland = () => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setExpanded(true);
  };

  const closeIsland = () => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
    }
    collapseTimerRef.current = window.setTimeout(() => {
      setExpanded(false);
      setHoveredIdx(null);
    }, 90);
  };

  useEffect(() => {
    if (!expanded) return;
    const dismiss = () => {
      setExpanded(false);
      setHoveredIdx(null);
    };
    const onOutside = (event: PointerEvent) => {
      if (!anchorRef.current?.contains(event.target as Node)) dismiss();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('pointerdown', onOutside);
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchmove', dismiss, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchmove', dismiss);
    };
  }, [expanded]);

  const scrollToHero = (e: React.MouseEvent) => {
    e.preventDefault();
    setExpanded(false);
    setHoveredIdx(null);
    window.dispatchEvent(
      new CustomEvent('portfolio:scrollTo', { detail: { y: 0, duration: 1.2 } })
    );
  };

  const jumpToChapter = (idx: number) => {
    setExpanded(false);
    setHoveredIdx(null);

    const track = document.getElementById('hero');
    if (!track) return;
    const y = track.offsetTop + chapterProgress(idx) * sceneDistance(track);

    window.dispatchEvent(
      new CustomEvent('portfolio:scrollTo', { detail: { y, duration: 1.3 } })
    );
  };

  return (
    <header className="sg-island-header">
      <div
        className="sg-island-anchor"
        ref={anchorRef}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') openIsland();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') closeIsland();
        }}
      >
        <motion.div
          className={`sg-island-shell${expanded ? ' is-expanded' : ''}`}
          style={
            {
              width: measured ? springWidth : 'auto',
              '--island-accent': islandAccent,
            } as React.CSSProperties
          }
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--igx', `${(e.clientX - rect.left).toFixed(1)}px`);
            e.currentTarget.style.setProperty('--igy', `${(e.clientY - rect.top).toFixed(1)}px`);
            e.currentTarget.style.setProperty('--ig-op', '1');
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.setProperty('--ig-op', '0');
          }}
        >
          <span className="sg-island-glare" aria-hidden="true" />

          <div ref={measureRef} className="sg-island-inner">
            <a
              href="#hero"
              onClick={scrollToHero}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) openIsland();
              }}
              className="sg-island-brand"
            >
              Илья Хаймин
            </a>

            <AnimatePresence mode="popLayout" initial={false}>
              {expanded ? (
                <motion.nav
                  key="island-nav"
                  aria-label="Быстрый переход по разделам"
                  className="sg-island-nav"
                  initial={{ opacity: 0, filter: 'blur(5px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(5px)' }}
                  transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                >
                  <span className="sg-island-sep" aria-hidden="true" />
                  {CHAPTERS.map((ch, idx) => {
                    const isHighlighted =
                      hoveredIdx !== null
                        ? hoveredIdx === idx
                        : activeChapter?.id === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        className={`sg-island-idx-btn${isHighlighted ? ' is-active' : ''}`}
                        onPointerDown={() => setHoveredIdx(idx)}
                        onPointerEnter={(event) => {
                          if (event.pointerType === 'mouse') setHoveredIdx(idx);
                        }}
                        onFocus={() => {
                          openIsland();
                          setHoveredIdx(idx);
                        }}
                        onClick={() => jumpToChapter(idx)}
                        aria-label={`${ch.num} ${ch.title}`}
                      >
                        {isHighlighted && (
                          <motion.span
                            layoutId="sg-island-lens"
                            className="sg-island-lens"
                            transition={{ type: 'spring', duration: 0.28, bounce: 0 }}
                          />
                        )}
                        <span
                          className="sg-island-dot"
                          style={{
                            background: ch.accent,
                            boxShadow: `0 0 8px ${ch.accent}`,
                          }}
                        />
                        <span className="sg-island-num">{ch.num}</span>
                      </button>
                    );
                  })}
                </motion.nav>
              ) : activeChapter ? (
                <motion.div
                  key={`island-ch-${activeChapter.id}`}
                  className="sg-island-current"
                  initial={{ opacity: 0, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(8px)' }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="sg-island-slash">/</span>
                  <span
                    className="sg-island-dot"
                    style={{
                      background: activeChapter.accent,
                      boxShadow: `0 0 8px ${activeChapter.accent}`,
                    }}
                  />
                  <span className="sg-island-ch-num">{activeChapter.num}</span>
                  <span className="sg-island-ch-name">{activeChapter.title}</span>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <button
              type="button"
              className="sg-island-toggle"
              aria-expanded={expanded}
              aria-label={expanded ? 'Закрыть меню разделов' : 'Открыть меню разделов'}
              onClick={() => expanded ? closeIsland() : openIsland()}
            >
              {expanded ? <X size={18} /> : <List size={18} />}
            </button>
          </div>
        </motion.div>

        {/* Chapter preview for the highlighted menu item */}
        <AnimatePresence>
          {expanded && previewChapter && (
            <motion.div
              key={previewChapter.id}
              className="sg-island-whisper"
              initial={{ opacity: 0, y: -4, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -4, filter: 'blur(6px)' }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            >
              <span
                className="sg-island-dot"
                style={{
                  background: previewChapter.accent,
                  boxShadow: `0 0 8px ${previewChapter.accent}`,
                }}
              />
              <span className="sg-island-whisper-num">{previewChapter.num}</span>
              <span>{previewChapter.title}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
