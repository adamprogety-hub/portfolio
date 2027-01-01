'use client';

import { memo, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft } from '@phosphor-icons/react';
import gsap from 'gsap';
import { openCoverDialog, partCover } from './coverDialog';
import { slideSrc, type Presentation } from '@/data/presentations';
import './presentations.css';

export interface OpenPresentation {
  deck: Presentation;
  card: HTMLElement;
}

function twoDigits(n: number) {
  return String(n).padStart(2, '0');
}

// Changing the page counter while scrolling should not revisit every image.
const Pages = memo(function Pages({ deck }: { deck: Presentation }) {
  return deck.slides.map((label, index) => (
    <Image
      key={index}
      src={slideSrc(deck, index)}
      alt={`${index + 1} из ${deck.slides.length}. ${label}`}
      width={1920}
      height={1080}
      loading={index < 2 ? 'eager' : 'lazy'}
      unoptimized
      draggable={false}
    />
  ));
});

export default function PresentationReader({
  deck, card, onClose,
}: OpenPresentation & { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const leaveRef = useRef<() => void>(onClose);
  const [page, setPage] = useState(1);
  const count = deck.slides.length;

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const scroller = scrollRef.current!;
    const [first, ...rest] = scroller.querySelectorAll<HTMLImageElement>('img');
    const { art, source, reduce, restore } = openCoverDialog(dialog, card);
    let closing = false;
    scroller.focus({ preventScroll: true });

    const updatePage = () => {
      // The first slide starts below the bar. Only blur content that has
      // actually scrolled behind it.
      dialog.toggleAttribute('data-scrolled', scroller.scrollTop > 0);
      const travel = scroller.scrollHeight - scroller.clientHeight;
      const progress = travel > 0 ? Math.max(0, Math.min(1, scroller.scrollTop / travel)) : 0;
      setPage(1 + Math.round(progress * (count - 1)));
    };
    const observer = new ResizeObserver(updatePage);
    observer.observe(scroller);
    observer.observe(first);
    scroller.addEventListener('scroll', updatePage, { passive: true });

    const context = gsap.context((ctx) => {
      const target = first.getBoundingClientRect();
      const chrome = partCover(card, source);
      const entry = gsap.timeline();

      // The first page takes over at the exact screen position of the cover.
      // Keep the site mounted underneath so its scroll position and ring survive.
      gsap.set(art, { visibility: 'hidden' });
      entry.from(first, {
        x: source.x - target.x, y: source.y - target.y, scale: source.width / target.width,
        duration: 0.62, ease: 'power3.inOut',
      }, 0).from(rest.slice(0, Math.ceil(scroller.clientHeight / target.height)), {
        y: (i) => Math.max(64, source.bottom - target.bottom) + 32 * i,
        opacity: 0, duration: 0.48, stagger: 0.045, ease: 'power3.out',
      }, 0.24);
      if (reduce) {
        chrome.progress(1);
        entry.progress(1);
      }

      ctx.add('leave', () => {
        if (closing) return;
        closing = true;
        if (reduce) return onClose();
        scroller.style.overflow = 'hidden';
        chrome.timeScale(1.15).reverse();

        const end = art.getBoundingClientRect();
        const sameLayout = Math.abs(source.width - end.width) < 1 &&
          Math.abs(source.y - end.y) < 1 && Math.abs(target.width - first.offsetWidth) < 1;
        if (scroller.scrollTop === 0 && sameLayout && entry.time() > 0) {
          entry.eventCallback('onReverseComplete', onClose).timeScale(1.35).reverse();
          return;
        }

        // From deep in a deck, fold the visible page into the cover in place.
        // Never animate the user backwards through all the intervening slides.
        entry.progress(1);
        const box = first.getBoundingClientRect();
        const bounds = scroller.getBoundingClientRect();
        const visible = rest.filter((slide) => {
          const r = slide.getBoundingClientRect();
          return r.bottom > bounds.top && r.top < bounds.bottom;
        });
        const toolbar = first.offsetTop;
        if (box.bottom < bounds.top + toolbar + box.height * 0.45 && visible.length) {
          // A sliver of the next slide can be visible at either edge.
          // Start on the page closest to the middle and keep the cover fully in view.
          const top = scroller.scrollTop;
          const room = Math.max(0, bounds.height - toolbar - box.height);
          const distance = (slide: HTMLElement) => Math.abs(slide.offsetTop - toolbar - top - room / 2);
          const middle = visible.reduce((a, b) => distance(a) < distance(b) ? a : b);
          const y = gsap.utils.clamp(top, top + room, middle.offsetTop - toolbar);
          gsap.set(first, { y, opacity: 0 });
        }
        const exit = gsap.timeline({ onComplete: onClose });
        if (visible.length) exit.to(visible, { opacity: 0, y: 48, duration: 0.25 }, 0);
        exit.to(first, { opacity: 1, duration: 0.17 }, 0)
          .to(first, {
            x: end.x - box.x, y: end.y - box.y, scale: end.width / box.width,
            duration: 0.5, ease: 'power3.inOut',
          }, 0);
      });
    }, dialog);
    leaveRef.current = () => context.leave();

    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', updatePage);
      context.revert();
      restore();
    };
  }, [card, count, onClose]);

  return (
    <dialog
      className="sg-reader"
      ref={dialogRef}
      aria-label={deck.title}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        leaveRef.current();
      }}
    >
      <div className="sg-reader-shade" />
      <div className="sg-reader-bar">
        <div className="sg-island-shell" style={{ '--island-accent': deck.accent } as React.CSSProperties}>
          <button type="button" onClick={() => leaveRef.current()}>
            <ArrowLeft weight="bold" size={16} aria-hidden="true" />
            Назад
          </button>
          <span className="sg-reader-name">{deck.title}</span>
          <span className="sg-anima-counter" aria-label={`Слайд ${page} из ${count}`}>
            <b>{twoDigits(page)}</b><i>/</i><span>{twoDigits(count)}</span>
          </span>
        </div>
      </div>
      <div className="sg-reader-scroll" ref={scrollRef} tabIndex={0} role="region" aria-label="Слайды">
        <Pages deck={deck} />
      </div>
    </dialog>
  );
}
