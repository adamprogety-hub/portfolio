'use client';

import { useEffect, useRef } from 'react';

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const isHovering = useRef(false);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    document.body.classList.add('hide-cursor');
    const el = cursorRef.current;
    if (!el) return;

    el.style.display = 'block';

    const onMove = (e: MouseEvent) => {
      const hovering =
        (e.target as HTMLElement).closest('a, button, .brutal-card') !== null;

      if (hovering !== isHovering.current) {
        isHovering.current = hovering;
        const size = hovering ? '48px' : '16px';
        el.style.width = size;
        el.style.height = size;
      }

      const half = hovering ? 24 : 8;
      el.style.transform = `translate(${e.clientX - half}px, ${e.clientY - half}px)`;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.body.classList.remove('hide-cursor');
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      style={{
        display: 'none',
        position: 'fixed',
        top: 0,
        left: 0,
        width: '16px',
        height: '16px',
        backgroundColor: 'var(--fg)',
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: 10000,
        mixBlendMode: 'difference',
        willChange: 'transform',
        transition: 'width 0.15s ease, height 0.15s ease',
      }}
    />
  );
}
