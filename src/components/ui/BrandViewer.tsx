'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowCounterClockwise, BookOpen, Calendar, Cube, HandSwipeLeft, Minus, Plus, ArrowsOutCardinal, ArrowsVertical } from '@phosphor-icons/react';
import gsap from 'gsap';
import { COLLECTION, type BrandItem, type Product } from '@/data/branding';
import { openCoverDialog, partCover } from './coverDialog';
import type { ProductScene } from './productScene';
import './branding.css';

export interface OpenBrandItem {
  item: BrandItem;
  card: HTMLElement;
}

const actions = {
  cofer: ['Поднять крышку', 'Закрыть крышку'],
  diary: ['Открыть ежедневник', 'Закрыть ежедневник'],
  desk: ['Перевернуть', 'К обложке'],
  wall: ['Приблизить январь', 'Весь календарь'],
};

function ProductGallery({ item, signal }: { item: Product; signal: AbortSignal | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ProductScene | null>(null);
  const [status, setStatus] = useState<'pending' | 'ready' | 'unavailable'>('pending');
  const [opened, setOpened] = useState(false);
  const [day, setDay] = useState(16);
  const [index, setIndex] = useState(0);
  const swipe = useRef<number | null>(null);
  const dir = `${COLLECTION}/${item.id}`;
  const ActionIcon = { cofer: ArrowsVertical, diary: BookOpen, desk: ArrowsOutCardinal, wall: Calendar }[item.id];
  const shot = item.shots[index - 1];
  const count = item.shots.length + 1;

  useEffect(() => {
    // The poster animates in first. Only create a GL context once the
    // entrance has finished, and cancel pending work as soon as Back is hit.
    if (!signal || signal.aborted) return;
    const element = canvas.current!;
    const fallback = () => {
      if (!signal.aborted) setStatus('unavailable');
    };
    element.addEventListener('webglcontextlost', fallback);
    // Keep the 3D bundle, environment map and GLB out of the landing page.
    import('./productScene').then(async ({ createProductScene }) => {
      if (signal.aborted) return;
      const model = await createProductScene(element, item.id, signal, setDay);
      if (signal.aborted) {
        model?.dispose();
        return;
      }
      scene.current = model;
      setStatus(model ? 'ready' : 'unavailable');
    }).catch(fallback);

    return () => {
      element.removeEventListener('webglcontextlost', fallback);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [item.id, signal]);

  const step = (direction: number) => setIndex(i => (i + direction + count) % count);

  return (
    <div className="sg-product-gallery" data-product={item.id} onKeyDown={event => {
      if (event.target instanceof HTMLInputElement || event.target === canvas.current) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
      <link rel="preload" href={dir + '/model.glb'} as="fetch" crossOrigin="anonymous" />
      <div className="sg-product-stage">
        <div className="sg-product-studio" inert={!!shot} aria-hidden={!!shot} data-status={status}>
          <div className="sg-product-object">
            <Image alt={item.title} src={dir + '/cutout.webp'} draggable={false} unoptimized fill />
            <canvas ref={canvas} tabIndex={status === 'ready' ? 0 : -1}
              aria-label={`Модель «${item.title}». Для вращения потяните или нажимайте стрелки.`}
              onKeyDown={event => {
                if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
                event.preventDefault();
                scene.current?.turn(event.key);
              }} />
            <span className="sg-product-blur" aria-hidden="true" />
          </div>
          <div className="sg-product-tools">
            <div className="sg-product-toolbar" inert={status !== 'ready'}>
              <span className="sg-product-label"><HandSwipeLeft size={18} />Потяните, чтобы повернуть</span>
              {item.id === 'wall' && (
                <label className="sg-product-day">
                  <input aria-label="День января" type="range" min="1" max="31" value={day}
                    onChange={event => scene.current?.chooseDay(event.currentTarget.valueAsNumber)} />
                  <output>{day} января</output>
                </label>
              )}
              <div className="sg-island-shell sg-product-actions">
                <button type="button" className="sg-product-action" aria-pressed={opened}
                  onClick={() => { scene.current?.toggle(!opened); setOpened(!opened); }}>
                  <ActionIcon size={18} weight="bold" aria-hidden="true" />
                  {actions[item.id][Number(opened)]}
                </button>
                <button type="button" aria-label="Отдалить" onClick={() => scene.current?.zoom(1.24)}>
                  <Minus weight="bold" />
                </button>
                <button type="button" aria-label="Приблизить" onClick={() => scene.current?.zoom(1 / 1.24)}>
                  <Plus weight="bold" />
                </button>
                <button type="button" aria-label="Вернуть исходный ракурс"
                  onClick={() => { scene.current?.reset(); setOpened(false); }}>
                  <ArrowCounterClockwise weight="bold" />
                </button>
              </div>
            </div>
            {status !== 'ready' && (
              <p className="sg-product-notice" role="status">
                {status === 'pending' ? 'Загрузка 3D…' : '3D недоступно. Выберите другой ракурс.'}
              </p>
            )}
          </div>
        </div>
        {shot && (
          <div className="sg-product-photo" key={shot[0]}
            onPointerDown={e => {
              if (!e.isPrimary) return;
              swipe.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerCancel={() => { swipe.current = null; }}
            onPointerUp={e => {
              if (!e.isPrimary || swipe.current === null) return;
              const delta = e.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(delta) > 40) step(delta < 0 ? 1 : -1);
            }}>
            <div className="sg-product-frame">
              <Image unoptimized draggable={false} src={`${dir}/${shot[0]}.webp`} alt={shot[1]} fill />
            </div>
            <span className="sg-product-label" aria-live="polite">{shot[1]}</span>
          </div>
        )}
      </div>
      <div className="sg-product-footer">
        <div className="sg-island-shell sg-product-strip" role="group" aria-label="Модель и ракурсы">
          <button type="button" aria-pressed={!shot} aria-label="3D-модель" onClick={() => setIndex(0)}>
            <Cube size={19} weight="duotone" />3D
          </button>
          {item.shots.map(([file, label], i) => (
            <button type="button" key={file} aria-pressed={index === i + 1} aria-label={label}
              onClick={() => setIndex(i + 1)}>
              <Image src={`${dir}/${file}.webp`} alt="" draggable={false} unoptimized fill />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function BrandViewer({ item, card, onClose }: OpenBrandItem & { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const leaveRef = useRef(onClose);
  const [sceneSignal, setSceneSignal] = useState<AbortSignal | null>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const { art, source, reduce, restore } = openCoverDialog(dialog, card);
    const video = dialog.querySelector('video');
    // The film is only mounted after a tap. Leave native controls available
    // if the browser requires a second user gesture to start playback.
    if (video) void video.play().catch(() => {});
    const stage = dialog.querySelector<HTMLElement>('.sg-product-stage, .sg-brand-film')!;
    const bounds = stage.getBoundingClientRect();
    const controller = new AbortController();
    let closing = false;
    const context = gsap.context(() => {
      const timeline = partCover(card, source);
      timeline.to(art, { opacity: 0, duration: 0.24 }, 0)
        .from(stage, {
          x: source.x + source.width / 2 - bounds.x - bounds.width / 2,
          y: source.y + source.height / 2 - bounds.y - bounds.height / 2,
          scale: Math.min(source.width / bounds.width, source.height / bounds.height),
          duration: 0.58, ease: 'power3.inOut',
        }, 0)
        .from(stage, { opacity: 0, duration: 0.26 }, 0.06);
      if (!video) {
        timeline.from('.sg-product-footer', { y: 22, opacity: 0, duration: 0.3 }, 0.25);
        timeline.eventCallback('onComplete', () => setSceneSignal(controller.signal));
      }
      if (reduce) timeline.progress(1);
      leaveRef.current = () => {
        if (closing) return;
        closing = true;
        controller.abort();
        video?.pause();
        if (reduce || !timeline.time()) return onClose();
        timeline.eventCallback('onReverseComplete', onClose).timeScale(1.35).reverse();
      };
    }, dialog);
    return () => {
      controller.abort();
      video?.pause();
      context.revert();
      restore();
    };
  }, [card, onClose]);

  return (
    <dialog ref={dialogRef} className="sg-reader sg-brand-viewer" aria-label={item.title}
      data-lenis-prevent onCancel={event => { event.preventDefault(); leaveRef.current(); }}>
      <div className="sg-reader-shade" onClick={() => leaveRef.current()} />
      <div className="sg-reader-bar">
        <div className="sg-island-shell">
          <button type="button" onClick={() => leaveRef.current()}>
            <ArrowLeft weight="bold" size={16} aria-hidden="true" />Назад
          </button>
          <span className="sg-reader-name">{item.title}</span>
        </div>
      </div>
      {item.kind === 'film' ? (
        <div className="sg-brand-film">
          <video src={`${COLLECTION}/gifts.mp4`} poster={`${COLLECTION}/gifts.jpg`}
            controls playsInline aria-label="Вручение подарков сотрудникам МЗТА" />
        </div>
      ) : <ProductGallery item={item} signal={sceneSignal} />}
    </dialog>
  );
}
