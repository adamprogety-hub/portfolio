'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrollEngine() {
  const veilRef = useRef<HTMLDivElement>(null);
  const blurLayerRef = useRef<HTMLDivElement>(null);
  const darkLayerRef = useRef<HTMLDivElement>(null);
  const warpTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.sg-split, .sg-wheel-stage').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    });

    const snapScrollAndTimelines = (targetY: number) => {
      lenis.scrollTo(targetY, { immediate: true, force: true });
      window.scrollTo(0, targetY);
      ScrollTrigger.update();

      // Advance all scrubbed ScrollTrigger tweens (scrub: 0.65) to 100% immediately
      // so intermediate chapter animations never play in the background after landing!
      ScrollTrigger.getAll().forEach((st) => {
        st.update();
        const scrubTween = st.getTween();
        if (scrubTween) {
          scrubTween.progress(1);
        }
        if (st.animation) {
          st.animation.totalProgress(st.progress, false);
        }
        st.vars.onUpdate?.(st);
      });
    };

    const onScrollTo = (e: Event) => {
      const detail = (e as CustomEvent<{ y: number; duration?: number }>).detail;
      if (!detail || typeof detail.y !== 'number') return;

      const targetY = Math.max(0, detail.y);
      const distance = Math.abs(targetY - window.scrollY);

      // Tiny local adjustment within the same view: smooth glide
      if (distance < window.innerHeight * 0.35) {
        lenis.scrollTo(targetY, {
          duration: 0.65,
          easing: (t) => 1 - Math.pow(1 - t, 3),
        });
        return;
      }

      const veil = veilRef.current;
      const blurLayer = blurLayerRef.current;
      const darkLayer = darkLayerRef.current;
      if (!veil || !blurLayer || !darkLayer) {
        snapScrollAndTimelines(targetY);
        return;
      }

      // Optical Defocus Warp:
      // 1) Current scene melts into 22px optical bokeh -> #0A0A0C obsidian
      // 2) Instant silent scroll & GSAP scrub-tween snap (zero flying intermediate animations!)
      // 3) Target section emerges in soft bokeh and pulls cleanly into razor-sharp focus
      warpTlRef.current?.kill();
      gsap.set(veil, { display: 'block' });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(veil, { display: 'none' });
          gsap.set([blurLayer, darkLayer], { opacity: 0 });
        },
      });
      warpTlRef.current = tl;

      tl.to(blurLayer, { opacity: 1, duration: 0.19, ease: 'sine.out' }, 0)
        .to(darkLayer, { opacity: 0.98, duration: 0.19, ease: 'sine.inOut' }, 0.06)
        .call(() => {
          snapScrollAndTimelines(targetY);
        }, undefined, 0.26)
        .to(darkLayer, { opacity: 0, duration: 0.22, ease: 'sine.out' }, 0.30)
        .to(blurLayer, { opacity: 0, duration: 0.26, ease: 'power2.out' }, 0.35);
    };

    // Cancel wheel momentum and remove the idle scroll loop until the
    // reader or inquiry panel has finished closing.
    const onReader = (event: Event) => {
      if ((event as CustomEvent<boolean>).detail) {
        gsap.ticker.remove(tick);
        lenis.stop();
      } else {
        lenis.start();
        gsap.ticker.add(tick);
      }
    };
    window.addEventListener('portfolio:reader', onReader);
    window.addEventListener('portfolio:scrollTo', onScrollTo);

    return () => {
      warpTlRef.current?.kill();
      window.removeEventListener('portfolio:reader', onReader);
      window.removeEventListener('portfolio:scrollTo', onScrollTo);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div ref={veilRef} className="sg-focus-veil" aria-hidden="true">
      <div ref={blurLayerRef} className="sg-focus-veil-blur" />
      <div ref={darkLayerRef} className="sg-focus-veil-dark" />
    </div>
  );
}
