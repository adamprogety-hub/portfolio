'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Orb, { type OrbMotionState } from '../ui/Orb';
import ContactPeelDock from '../ui/ContactPeelDock';
import { useOrbSync } from '../ui/OrbChoreography';

gsap.registerPlugin(ScrollTrigger);

export function MegaCTA() {
  const { heroPresetColors } = useOrbSync();
  const sectionRef = useRef<HTMLElement>(null);
  const orbStageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  const orbMotionRef = useRef<OrbMotionState>({
    tiltX: 64,
    tiltY: -36,
    scale: 0.84,
    opacity: 0,
  });

  useEffect(() => {
    const section = sectionRef.current;
    const orbStage = orbStageRef.current;
    const copy = copyRef.current;
    const dock = dockRef.current;
    if (!section || !orbStage || !copy || !dock) return;

    const motion = orbMotionRef.current;

    const ctx = gsap.context(() => {
      // Seamless handoff right as 05 Опыт folds into #0A0A0C depth: calm rise + 2-plane turn + in-place blur focus
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 100%',
          end: 'bottom bottom',
          scrub: 0.65,
        },
      });

      tl.fromTo(
        orbStage,
        { yPercent: 20 },
        { yPercent: 0, duration: 1, ease: 'power1.out' },
        0
      )
        .fromTo(
          motion,
          { opacity: 0 },
          { opacity: 1, duration: 0.34, ease: 'sine.out' },
          0
        )
        .fromTo(
          motion,
          { tiltX: 64, tiltY: -36, scale: 0.84 },
          { tiltX: 0, tiltY: 0, scale: 1, duration: 1, ease: 'power1.inOut' },
          0
        )
        .fromTo(
          copy,
          { opacity: 0, filter: 'blur(14px)' },
          { opacity: 1, filter: 'blur(0px)', duration: 0.48, ease: 'sine.out' },
          0.40
        )
        .fromTo(
          dock,
          { opacity: 0 },
          { opacity: 1, duration: 0.44, ease: 'sine.out' },
          0.48
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="sg-section-dark"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: '96px 24px',
        background: '#0A0A0C',
      }}
    >
      {/* Calm WebGL Orb rising from below and turning gently in 2 planes on scroll */}
      <div
        ref={orbStageRef}
        style={{
          position: 'absolute',
          inset: '-6% 0',
          zIndex: 0,
          pointerEvents: 'auto',
          willChange: 'transform',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
          maskImage:
            'linear-gradient(180deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
        }}
      >
        <Orb
          colors={heroPresetColors}
          backgroundColor="#0A0A0C"
          size={1.06}
          glow={0.8}
          bleed={0.34}
          highlight={0.5}
          trail={0.75}
          speed={0.55}
          hoverIntensity={0.45}
          rotateOnHover
          followCursor
          clickPulse={false}
          intro={false}
          motionRef={orbMotionRef}
        />
      </div>

      {/* Centered copy focuses in place via blur while 3D dock keeps filter-free preserve-3d */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
          maxWidth: '560px',
          padding: '0 16px',
          pointerEvents: 'none',
        }}
      >
        <div
          ref={copyRef}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px',
            willChange: 'opacity, filter',
          }}
        >
          <h2
            className="sg-h1"
            style={{ fontSize: 'clamp(2.3rem, 4.6vw, 3.7rem)', lineHeight: 1.08 }}
          >
            Создадим ваш проект вместе
          </h2>

          <p
            className="sg-lead"
            style={{ color: 'rgba(255,255,255,0.74)', maxWidth: '400px', fontSize: '0.94rem' }}
          >
            Напишите в любой мессенджер — обсудим задачу, сроки и визуальную концепцию.
          </p>
        </div>

        {/* Tilted white dock with light buttons and tactile 3D peel-off hover */}
        <div ref={dockRef} style={{ marginTop: '14px', pointerEvents: 'auto', willChange: 'opacity' }}>
          <ContactPeelDock />
        </div>
      </div>
    </section>
  );
}
