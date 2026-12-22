'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';

interface IslandChapter {
  id: 'presentations' | 'web' | 'brandbook' | 'branding' | 'опыт';
  num: string;
  title: string;
  accent: string;
  idx: number;
}

const ISLAND_CHAPTERS: IslandChapter[] = [
  { id: 'presentations', num: '01', title: 'Презентации', accent: '#FF8FA8', idx: 0 },
  { id: 'web', num: '02', title: 'Веб', accent: '#7CD4FD', idx: 1 },
  { id: 'brandbook', num: '03', title: 'Брендбук', accent: '#C98BB9', idx: 2 },
  { id: 'branding', num: '04', title: 'Брендирование', accent: '#F5A66C', idx: 3 },
  { id: 'опыт', num: '05', title: 'Опыт', accent: '#6EE7B7', idx: 4 },
];

// Matches UnifiedPortfolioExperience timeline constants:
// HERO_END = 0.068, CH_FULL_DUR = 0.194, open 3D-fan slider plateau center = s + 0.104
const HERO_END = 0.068;
const CH_FULL_DUR = 0.194;
const SLIDER_PLATEAU_OFFSET = 0.104;

export default function Header() {
  const [chapterTitle, setChapterTitle] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [measured, setMeasured] = useState(false);

  const measureRef = useRef<HTMLDivElement>(null);
  const collapseTimerRef = useRef<number | null>(null);

  const targetWidth = useMotionValue(156);
  const springWidth = useSpring(targetWidth, {
    stiffness: 400,
    damping: 35,
    mass: 0.72,
  });

  const activeChapter = ISLAND_CHAPTERS.find((c) => c.title === chapterTitle) ?? null;
  const previewChapter =
    hoveredIdx !== null ? ISLAND_CHAPTERS[hoveredIdx] ?? null : activeChapter;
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

  const scrollToHero = (e: React.MouseEvent) => {
    e.preventDefault();
    setExpanded(false);
    setHoveredIdx(null);
    window.dispatchEvent(
      new CustomEvent('portfolio:scrollTo', { detail: { y: 0, duration: 1.2 } })
    );
  };

  const jumpToChapter = (ch: IslandChapter) => {
    setExpanded(false);
    setHoveredIdx(null);

    if (window.innerWidth <= 900) {
      const mobEl = document.getElementById(`mobile-${ch.id}`);
      if (mobEl) {
        const y = mobEl.getBoundingClientRect().top + window.scrollY - 68;
        window.dispatchEvent(
          new CustomEvent('portfolio:scrollTo', { detail: { y: Math.max(0, y), duration: 1.1 } })
        );
      }
      return;
    }

    const track = document.getElementById('hero');
    if (!track) return;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const progress = HERO_END + ch.idx * CH_FULL_DUR + SLIDER_PLATEAU_OFFSET;
    const y = track.offsetTop + progress * maxScroll;

    window.dispatchEvent(
      new CustomEvent('portfolio:scrollTo', { detail: { y, duration: 1.3 } })
    );
  };

  return (
    <header className="sg-island-header">
      <div
        className="sg-island-anchor"
        onMouseEnter={openIsland}
        onMouseLeave={closeIsland}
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
              onFocus={openIsland}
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
                  {ISLAND_CHAPTERS.map((ch) => {
                    const isHighlighted =
                      hoveredIdx !== null
                        ? hoveredIdx === ch.idx
                        : activeChapter?.id === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        className={`sg-island-idx-btn${isHighlighted ? ' is-active' : ''}`}
                        onMouseEnter={() => setHoveredIdx(ch.idx)}
                        onFocus={() => {
                          openIsland();
                          setHoveredIdx(ch.idx);
                        }}
                        onClick={() => jumpToChapter(ch)}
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
          </div>
        </motion.div>

        {/* Whisper-soft Liquid Glass preview badge below the island when hovering 01–05 */}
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
