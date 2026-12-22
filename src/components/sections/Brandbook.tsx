'use client';

import { useState } from 'react';
import ShaderGradientCanvas from '../ui/ShaderGradientCanvas';
import { useOrbSync } from '../ui/OrbChoreography';

interface BrandbookSystem {
  id: string;
  name: string;
  subtitle: string;
  pages: string;
  c1: string;
  c2: string;
  c3: string;
  description: string;
}

const systems: BrandbookSystem[] = [
  {
    id: 'mzta',
    name: 'МЗТА',
    subtitle: 'Промышленная экосистема',
    pages: '64 страницы',
    c1: '#7C3AED',
    c2: '#FF6EC7',
    c3: '#180B33',
    description: 'Единые правила логотипа, модульные сетки, деловая документация и шаблоны презентаций для бренда со 100-летней историей.',
  },
  {
    id: 'filanco',
    name: 'Филанко',
    subtitle: 'IT & Data Center',
    pages: '48 страниц',
    c1: '#FF430A',
    c2: '#FFA38A',
    c3: '#260A04',
    description: 'Корпоративный брендбук, система цветового кодирования продуктовых линеек и фото-стандарты.',
  },
  {
    id: 'rtk',
    name: 'РТК Автоматика',
    subtitle: 'B2B Инжиниринг',
    pages: '52 страницы',
    c1: '#00C2FF',
    c2: '#56FFCC',
    c3: '#0E245C',
    description: 'Гайдлайн вёрстки каталогов, технических отчётов, буклетов и упаковки промышленного оборудования.',
  },
  {
    id: 'datahouse',
    name: 'DataHouse',
    subtitle: 'Облачный ЦОД',
    pages: '40 страниц',
    c1: '#10B981',
    c2: '#A7F3D0',
    c3: '#05241B',
    description: 'Визуальные константы для дата-центра: иконографика, инфографические модули и тёмная/светлая темы.',
  },
];

const sheets = ['01 Логотип', '02 Палитра', '03 Типографика', '04 Сетка φ'] as const;

export default function Brandbook() {
  const [sysIdx, setSysIdx] = useState(0);
  const [sheetIdx, setSheetIdx] = useState(0);
  const { setActiveSectionColors } = useOrbSync();

  const current = systems[sysIdx];

  const pickSystem = (idx: number) => {
    setSysIdx(idx);
    const s = systems[idx];
    setActiveSectionColors([s.c1, s.c2, s.c3]);
  };

  return (
    <section id="brandbook" className="sg-section-dark">
      <div className="sg-container">
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span className="sg-mono-code" style={{ color: '#FF430A', display: 'block', marginBottom: '12px' }}>
            03 · БРЕНДБУК И ДИЗАЙН-СИСТЕМЫ
          </span>
          <h2 className="sg-h2" style={{ color: '#FFFFFF' }}>
            Визуальные правила, которые работают
          </h2>
        </div>

        {/* 100% DARK POETIC 2-COL STAGE OVER TRAVELING ORB */}
        <div className="sg-split">
          {/* LEFT: Monumental Lora Serif Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {systems.map((s, idx) => {
                const isActive = idx === sysIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => pickSystem(idx)}
                    onMouseEnter={() => pickSystem(idx)}
                    style={{
                      background: 'none',
                      border: 'none',
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                      padding: '16px 0',
                      textAlign: 'left',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-lora), Lora, serif',
                        fontSize: 'clamp(1.6rem, 3vw, 2.4rem)',
                        color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.34)',
                        transition: 'color 0.25s ease',
                      }}
                    >
                      {s.name}
                    </span>
                    <span className="sg-mono-code" style={{ color: isActive ? '#FF430A' : 'rgba(255,255,255,0.28)' }}>
                      {s.pages}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="sg-lead" style={{ color: '#A3A3A3', marginTop: '8px' }}>
              {current.description}
            </p>
          </div>

          {/* RIGHT: Luminous Grainy Brandbook Monolith + Sheet Switcher */}
          <div className="sg-glass-stage" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                position: 'relative',
                aspectRatio: '16 / 10',
                borderRadius: '16px',
                overflow: 'hidden',
              }}
            >
              <ShaderGradientCanvas
                color1={current.c1}
                color2={current.c2}
                color3={current.c3}
                grain={0.14}
                noiseStrength={0.85 + sheetIdx * 0.2}
                speed={0.8}
              />
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  height: '100%',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  background: 'linear-gradient(180deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.38) 100%)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--sg-mono)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.82)' }}>
                  <span>{current.subtitle}</span>
                  <span>{current.pages}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-lora), Lora, serif', fontSize: 'clamp(1.8rem, 3.2vw, 2.6rem)', color: '#FFFFFF' }}>
                  {sheets[sheetIdx]}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {sheets.map((sh, i) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setSheetIdx(i)}
                  style={{
                    flex: '1 1 auto',
                    padding: '9px 12px',
                    borderRadius: '11px',
                    border: i === sheetIdx ? '1px solid #FF430A' : '1px solid rgba(255,255,255,0.1)',
                    background: i === sheetIdx ? '#FF430A' : 'rgba(255,255,255,0.05)',
                    color: '#FFFFFF',
                    fontFamily: 'var(--sg-sans)',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {sh}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
