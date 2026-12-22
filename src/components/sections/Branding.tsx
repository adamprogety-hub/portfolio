'use client';

import { useState } from 'react';
import ShaderGradientCanvas from '../ui/ShaderGradientCanvas';
import { useOrbSync } from '../ui/OrbChoreography';

interface BrandingItem {
  id: string;
  label: string;
  desc: string;
  c1: string;
  c2: string;
  c3: string;
  noiseStrength: number;
}

const wheelItems: BrandingItem[] = [
  {
    id: 'pack',
    label: 'Упаковка',
    desc: 'Коробки промышленного оборудования, бирки и полиграфия с подготовкой в печать.',
    c1: '#FF430A',
    c2: '#FF90A8',
    c3: '#210A05',
    noiseStrength: 1.0,
  },
  {
    id: 'merch',
    label: 'Мерч',
    desc: 'Корпоративная одежда, велком-паки, бейджи и сувенирные наборы в единой системе.',
    c1: '#00C2FF',
    c2: '#56FFCC',
    c3: '#091E3A',
    noiseStrength: 1.2,
  },
  {
    id: 'expo',
    label: 'Стенды',
    desc: 'Выставочные пространства, навигация, баннеры и буклеты для отраслевых форумов.',
    c1: '#7C3AED',
    c2: '#F472B6',
    c3: '#180B33',
    noiseStrength: 1.1,
  },
  {
    id: 'digital',
    label: 'Айдентика',
    desc: 'Цифровые носители, соцсети, обложки вебинаров и шаблоны для команды маркетинга.',
    c1: '#10B981',
    c2: '#D4FF00',
    c3: '#07241C',
    noiseStrength: 0.95,
  },
  {
    id: 'ai',
    label: '3D и AI',
    desc: 'Генеративные фотосессии, видео-ролики и ключевые визуалы для запусков продуктов.',
    c1: '#F59E0B',
    c2: '#FF340A',
    c3: '#260E05',
    noiseStrength: 1.3,
  },
];

export default function Branding() {
  const [activeIdx, setActiveIdx] = useState(0);
  const { setActiveSectionColors } = useOrbSync();
  const current = wheelItems[activeIdx];

  const selectWheel = (idx: number) => {
    setActiveIdx(idx);
    const w = wheelItems[idx];
    setActiveSectionColors([w.c1, w.c2, w.c3]);
  };

  return (
    <section id="branding" className="sg-section-dark">
      <div className="sg-container">
        {/* TOP: ShaderGradient "What makes this natural movement?" Centered Video Motion Study */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto' }}>
          <span className="sg-mono-code" style={{ color: '#FF430A', display: 'block', marginBottom: '12px' }}>
            04 · БРЕНДИРОВАНИЕ И ВИЗУАЛЬНЫЙ МИР
          </span>
          <h2 className="sg-h2" style={{ color: '#FFFFFF', marginBottom: '18px' }}>
            Как оживает визуальный образ бренда?
          </h2>
          <p className="sg-lead" style={{ color: '#B3B3B3', marginBottom: '36px' }}>
            Объединяю физические носители, генеративные фотосессии и моушен в единую узнаваемую систему.
          </p>
        </div>

        {/* Centered Ambient Video Card (user's video used as refined motion showcase!) */}
        <div
          style={{
            position: 'relative',
            maxWidth: '760px',
            margin: '0 auto',
            aspectRatio: '16 / 9',
            borderRadius: '20px',
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 28px 70px rgba(0,0,0,0.55)',
          }}
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="/hero-poster.jpg"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          >
            <source src="/hero-bg-web.mp4" type="video/mp4" />
          </video>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(15,15,15,0.08) 0%, rgba(15,15,15,0.68) 100%)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              padding: '20px 24px',
            }}
          >
            <span className="sg-mono-code" style={{ color: 'rgba(255,255,255,0.85)' }}>
              MOTION &amp; ART DIRECTION · SHOWREEL
            </span>
            <span className="sg-mono-code" style={{ color: '#FF430A' }}>
              ● LIVE
            </span>
          </div>
        </div>

        {/* BOTTOM: Iconic ShaderGradient 3-Part Parameter Wheel ("Simply change [Wheel] to create yours") */}
        <div className="sg-wheel-stage">
          <div style={{ textAlign: 'right' }}>
            <div className="sg-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.8rem, 3.2vw, 2.7rem)' }}>
              Собираем
            </div>
          </div>

          <div className="sg-wheel-card">
            <ShaderGradientCanvas
              color1={current.c1}
              color2={current.c2}
              color3={current.c3}
              noiseStrength={current.noiseStrength}
              grain={0.14}
              speed={1.0}
            />
            {wheelItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectWheel(idx)}
                onMouseEnter={() => selectWheel(idx)}
                className={`sg-wheel-item${idx === activeIdx ? ' is-active' : ''}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div style={{ textAlign: 'left' }}>
            <div className="sg-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.8rem, 3.2vw, 2.7rem)', marginBottom: '12px' }}>
              единый бренд
            </div>
            <p className="sg-lead" style={{ color: '#B3B3B3', maxWidth: '300px', fontSize: '0.9rem' }}>
              {current.desc}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
