import gsap from 'gsap';
import { sceneDistance } from '@/data/chapters';

export function openCoverDialog(dialog: HTMLDialogElement, card: HTMLElement) {
  const track = card.closest<HTMLElement>('.sg-unified-track')!;
  const position = (window.scrollY - track.offsetTop) / sceneDistance(track);
  const art = card.querySelector<HTMLElement>('.sg-cover-image')!;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const source = art.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent('portfolio:reader', { detail: true }));
  dialog.showModal();

  const restore = () => {
    dialog.close();
    // Some mobile browsers re-anchor the document on rotation even while
    // the dialog owns scrolling. Return to the same point in the chapter.
    if (track.isConnected) {
      const top = Math.round(track.offsetTop + position * sceneDistance(track));
      if (top !== window.scrollY) window.scrollTo({ top, behavior: 'instant' });
    }
    window.dispatchEvent(new CustomEvent('portfolio:reader', { detail: false }));
    card.focus({ preventScroll: true });
  };
  return { art, source, reduce, restore };
}

// Run inside the viewer’s GSAP context so reversing and unmounting reset the fan.
export function partCover(card: HTMLElement, source: DOMRect) {
  const slider = card.closest<HTMLElement>('.sg-cover-slider')!;
  const plate = card.querySelector<HTMLElement>('.sg-cover-plate')!;
  const wings = Array.from(slider.querySelectorAll<HTMLElement>('.sg-refcard'))
    .filter((el) => el !== card && el.style.visibility === 'visible')
    .map(wing => {
      const rect = wing.getBoundingClientRect();
      const distance = rect.left + rect.width / 2 - (source.left + source.width / 2);
      return { wing, distance };
    });
  const controls = slider.querySelectorAll('.sg-anima-controls, [aria-current="true"] .sg-cover-caption');
  const header = document.querySelector('.sg-island-header');
  const chrome = gsap.timeline();
  chrome.to(plate, { opacity: 0, duration: 0.24, ease: 'power2.inOut' }, 0)
    .to(controls, { opacity: 0, y: 38, duration: 0.26, ease: 'power2.in' }, 0)
    .to(header, { opacity: 0, y: -16, duration: 0.24 }, 0)
    .from('.sg-reader-shade', { opacity: 0, duration: 0.34 }, 0.19)
    .from('.sg-reader-bar', { opacity: 0, y: -14, duration: 0.32, ease: 'power3.out' }, 0.23);
  for (const { wing, distance } of wings) {
    const outer = Math.abs(distance) > source.width * 0.7;
    // Independent translate preserves the card's 3D transform, without
    // propagating a new custom property through every child on each frame.
    chrome.fromTo(wing, { translate: '0px' }, {
      translate: `${distance * (outer ? 0.54 : 0.85)}px`,
      duration: outer ? 0.54 : 0.46, ease: 'power2.inOut',
    }, outer ? 0.045 : 0);
  }
  return chrome;
}
