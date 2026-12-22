'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ChapterTransitionSectionProps {
  id: string;
  num: string;
  title: string;
  centerGradient: string;
  accentDot: string;
  tiltDir?: 1 | -1;
}

const grainSiblings = [
  'radial-gradient(ellipse at 25% 25%, rgba(145, 160, 208, 0.42) 0%, #11131B 82%)',
  'radial-gradient(ellipse at 60% 40%, rgba(36, 62, 168, 0.45) 0%, #090B12 85%)',
  'radial-gradient(ellipse at 70% 30%, rgba(196, 102, 52, 0.42) 0%, #140E0B 82%)',
  'radial-gradient(ellipse at 35% 65%, rgba(44, 96, 82, 0.42) 0%, #0B1011 85%)',
  'radial-gradient(ellipse at 65% 35%, rgba(122, 118, 188, 0.42) 0%, #111119 82%)',
  'radial-gradient(ellipse at 40% 55%, rgba(24, 108, 128, 0.42) 0%, #090E11 85%)',
  'radial-gradient(ellipse at 60% 40%, rgba(132, 54, 122, 0.44) 0%, #110916 82%)',
  'radial-gradient(ellipse at 30% 45%, rgba(168, 82, 34, 0.42) 0%, #130C09 85%)',
];

export default function ChapterTransitionSection({
  id,
  num,
  title,
  centerGradient,
  accentDot,
  tiltDir = -1,
}: ChapterTransitionSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const grid = gridRef.current;
    if (!track || !grid) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      const siblings = gsap.utils.toArray<HTMLElement>(track.querySelectorAll('.sg-ch-sibling'));
      const tiles = gsap.utils.toArray<HTMLElement>(track.querySelectorAll('.sg-ch-tile'));

      // Start as tilted 3x3 grainy grid -> zoom seamlessly into full chapter -> zoom back out to 3x3 tilted grid!
      gsap.set(grid, { scale: 1.0, rotation: tiltDir * 4.2 });
      gsap.set(tiles, { borderRadius: 18 });
      gsap.set(siblings, { opacity: 0.9 });
      gsap.set(titleWrapRef.current, { opacity: 0, scale: 0.88, y: 20 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
        },
      });

      // ENTER (0 -> 0.34): Tilted 3x3 grainy grid un-tilts and zooms center tile to full-screen chapter!
      tl.to(siblings, { opacity: 0.08, duration: 0.2, ease: 'power1.in' }, 0)
        .to(grid, { scale: 3.16, rotation: 0, duration: 0.34, ease: 'power2.inOut' }, 0)
        .to(tiles, { borderRadius: 0, duration: 0.28, ease: 'power1.out' }, 0.04)
        .to(titleWrapRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.2, ease: 'power3.out' }, 0.22);

      // HOLD CHAPTER TITLE (0.34 -> 0.66)

      // EXIT (0.66 -> 1.0): Zooms back out with opposite tilt into 3x3 grainy grid ready for next section!
      tl.to(titleWrapRef.current, { opacity: 0, scale: 0.84, y: -16, duration: 0.16, ease: 'power2.in' }, 0.66)
        .to(grid, { scale: 1.02, rotation: -tiltDir * 4.2, duration: 0.34, ease: 'power2.inOut' }, 0.66)
        .to(tiles, { borderRadius: 18, duration: 0.26, ease: 'power1.out' }, 0.68)
        .to(siblings, { opacity: 0.85, duration: 0.24, ease: 'power1.out' }, 0.72);
    });

    return () => mm.revert();
  }, [tiltDir]);

  return (
    <section ref={trackRef} className="sg-chapter-track">
      {/* Anchor lands right at the centered full-screen chapter hold */}
      <div id={id} style={{ position: 'absolute', top: '42%', left: 0, width: 1, height: 1 }} />

      <div className="sg-chapter-sticky">
        <div ref={gridRef} className="sg-choreo-grid">
          <div className="sg-grid-tile sg-ch-tile sg-ch-sibling sg-film-grain-tile" style={{ background: grainSiblings[0] }} />
          <div className="sg-grid-tile sg-ch-tile sg-ch-sibling sg-film-grain-tile" style={{ background: grainSiblings[1] }} />
          <div className="sg-grid-tile sg-ch-tile sg-ch-sibling sg-film-grain-tile" style={{ background: grainSiblings[2] }} />
          <div className="sg-grid-tile sg-ch-tile sg-ch-sibling sg-film-grain-tile" style={{ background: grainSiblings[3] }} />

          {/* Center Chapter Canvas */}
          <div
            className="sg-grid-tile sg-ch-tile sg-film-grain-tile"
            style={{ background: centerGradient }}
          />

          <div className="sg-grid-tile sg-ch-tile sg-ch-sibling sg-film-grain-tile" style={{ background: grainSiblings[4] }} />
          <div className="sg-grid-tile sg-ch-tile sg-ch-sibling sg-film-grain-tile" style={{ background: grainSiblings[5] }} />
          <div className="sg-grid-tile sg-ch-tile sg-ch-sibling sg-film-grain-tile" style={{ background: grainSiblings[6] }} />
          <div className="sg-grid-tile sg-ch-tile sg-ch-sibling sg-film-grain-tile" style={{ background: grainSiblings[7] }} />
        </div>

        {/* Clean Monumental Chapter Title Only */}
        <div ref={titleWrapRef} className="sg-chapter-title-wrap">
          <div className="sg-chapter-eyebrow">
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: accentDot, display: 'inline-block' }} />
            <span>{num}</span>
          </div>
          <h2 className="sg-h1" style={{ fontSize: 'clamp(2.8rem, 7.6vw, 6.2rem)' }}>
            {title}
          </h2>
        </div>
      </div>
    </section>
  );
}
