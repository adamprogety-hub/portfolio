'use client';

import { useState } from 'react';
import { Globe, Images } from '@phosphor-icons/react';
import ShaderGradientCanvas from '../ui/ShaderGradientCanvas';
import MonochromeCaseModal, { type MonoSlide } from '../ui/MonochromeCaseModal';
import { useOrbSync } from '../ui/OrbChoreography';

interface WebCase {
  id: string;
  index: string;
  title: string;
  description: string;
  url: string;
  tag: string;
  c1: string;
  c2: string;
  c3: string;
}

const webProjects: WebCase[] = [
  {
    id: 'case-04',
    index: '01',
    title: 'АЦИнжиниринг: АСУ ТП',
    description: 'Сайт инжиниринговой компании по программированию ПЛК, сборке шкафов управления и SCADA с интерактивным конфигуратором.',
    url: 'https://asu-tp-original.vercel.app',
    tag: 'Конфигуратор',
    c1: '#00A8E8',
    c2: '#56FFCC',
    c3: '#0D1E5A',
  },
  {
    id: 'case-05',
    index: '02',
    title: 'МЗТА Инжиниринг',
    description: 'Лендинг по модернизации и сборке шкафов автоматики для бизнес-центров и сценарии интеграции с BMS.',
    url: 'https://eng-new-ten.vercel.app',
    tag: 'B2B Лендинг',
    c1: '#FF430A',
    c2: '#FF90A8',
    c3: '#260B05',
  },
  {
    id: 'case-06',
    index: '03',
    title: 'OCF Copilot',
    description: 'Интерфейс для подключения и диагностики ПЛК, OPC-серверов, IoT-шлюзов и AI-помощник настройки оборудования.',
    url: 'https://ocf-hub-1.vercel.app',
    tag: 'AI Интерфейс',
    c1: '#3B82F6',
    c2: '#93C5FD',
    c3: '#0A1738',
  },
  {
    id: 'gos-lend',
    index: '04',
    title: 'Зелёный контур',
    description: 'Премиальный лендинг с интерактивным квиз-калькулятором, Bento UI и SEO-оптимизацией под Москву и МО.',
    url: 'https://portfolio-37do.vercel.app',
    tag: 'Bento UI',
    c1: '#10B981',
    c2: '#A7F3D0',
    c3: '#06261E',
  },
  {
    id: 'asp-cleaning',
    index: '05',
    title: 'Аурачистоты.рф',
    description: 'Тёмный премиальный сайт экстренной уборки: 6 направлений, протокол работы, форма связи и Schema.org.',
    url: 'https://aura-two-steel-43.vercel.app',
    tag: 'Конверсия',
    c1: '#7C3AED',
    c2: '#F472B6',
    c3: '#1B0B36',
  },
  {
    id: 'komega-lab',
    index: '06',
    title: 'Комега — 3D-лаборатория',
    description: 'Веб-лаборатория промышленных контроллеров МЗТА с интерактивным 3D-просмотром и HMI-дашбордами.',
    url: 'https://komega.vercel.app',
    tag: 'WebGL · 3D',
    c1: '#6366F1',
    c2: '#38BDF8',
    c3: '#0F1336',
  },
];

function buildWebSlides(p: WebCase): MonoSlide[] {
  return [
    { bg: p.c1, fg: '#FFFFFF', label: `${p.index} · ${p.title}`, note: p.description },
    { bg: p.c3, fg: '#FFFFFF', label: 'Интерактив и адаптив', note: 'Монохромная заглушка — обновлённые скриншоты сайта добавим позже.' },
  ];
}

export default function WebSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [modalProject, setModalProject] = useState<WebCase | null>(null);
  const { setActiveSectionColors } = useOrbSync();

  const current = webProjects[activeIdx];

  const handleSelect = (idx: number) => {
    setActiveIdx(idx);
    const p = webProjects[idx];
    setActiveSectionColors([p.c1, p.c2, p.c3]);
  };

  return (
    <section id="web" className="sg-section-dark">
      <div className="sg-container">
        <div style={{ textAlign: 'center', marginBottom: '44px' }}>
          <span className="sg-mono-code" style={{ color: '#FF430A', display: 'block', marginBottom: '12px' }}>
            02 · ВЕБ И ИНТЕРФЕЙСЫ
          </span>
          <h2 className="sg-h2" style={{ color: '#FFFFFF' }}>
            Живые сайты и 3D-интерфейсы
          </h2>
        </div>

        {/* FLOATING FROSTED GLASS SPOTLIGHT OVER TRAVELING ORB */}
        <div
          className="sg-glass-stage"
          style={{
            padding: 'clamp(1.5rem, 3.5vw, 3rem)',
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.15fr)',
            gap: 'clamp(1.75rem, 4vw, 3.5rem)',
            alignItems: 'center',
          }}
        >
          {/* Left: Clean Poetic Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <span className="sg-mono-code" style={{ color: 'rgba(255,255,255,0.55)' }}>
              {current.index} / 06 · {current.tag}
            </span>
            <h3
              style={{
                fontFamily: 'var(--font-lora), Lora, serif',
                fontWeight: 400,
                fontSize: 'clamp(1.8rem, 3.2vw, 2.7rem)',
                lineHeight: 1.12,
                color: '#FFFFFF',
                margin: 0,
              }}
            >
              {current.title}
            </h3>
            <p className="sg-lead" style={{ color: '#B3B3B3' }}>
              {current.description}
            </p>

            <div className="sg-btn-row">
              <a
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                className="sg-btn-orange"
              >
                <Globe size={17} weight="fill" />
                <span>Открыть сайт →</span>
              </a>
              <button
                type="button"
                onClick={() => setModalProject(current)}
                className="sg-btn-dark"
              >
                <Images size={17} weight="fill" />
                <span>Скрины</span>
              </button>
            </div>
          </div>

          {/* Right: Luminous Grainy WebGL Preview Card */}
          <div
            onClick={() => setModalProject(current)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setModalProject(current);
              }
            }}
            style={{
              position: 'relative',
              aspectRatio: '16 / 10',
              borderRadius: '18px',
              overflow: 'hidden',
              cursor: 'pointer',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <ShaderGradientCanvas
              color1={current.c1}
              color2={current.c2}
              color3={current.c3}
              grain={0.14}
              speed={0.85}
            />
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                height: '100%',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: 'linear-gradient(180deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.4) 100%)',
              }}
            >
              <span className="sg-mono-code" style={{ color: 'rgba(255,255,255,0.85)' }}>
                {current.url.replace('https://', '')}
              </span>
              <div style={{ fontFamily: 'var(--font-lora), Lora, serif', fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', color: '#FFFFFF' }}>
                {current.index} · {current.tag}
              </div>
            </div>
          </div>
        </div>

        {/* SLEEK HORIZONTAL FROSTED PILL SELECTOR */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            marginTop: '24px',
          }}
        >
          {webProjects.map((p, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelect(idx)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '13px',
                  border: isActive ? '1px solid #FF430A' : '1px solid rgba(255,255,255,0.1)',
                  background: isActive ? 'rgba(255, 67, 10, 0.16)' : 'rgba(255,255,255,0.04)',
                  color: isActive ? '#FFFFFF' : '#999999',
                  fontFamily: 'var(--sg-sans)',
                  fontSize: '0.82rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  backdropFilter: 'blur(10px)',
                }}
              >
                <span style={{ opacity: 0.5, marginRight: '6px' }}>{p.index}</span>
                {p.title.split(':')[0].split('—')[0].trim()}
              </button>
            );
          })}
        </div>

        <style>{`
          @media (max-width: 900px) {
            #web .sg-glass-stage {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>
      </div>

      <MonochromeCaseModal
        isOpen={!!modalProject}
        onClose={() => setModalProject(null)}
        title={modalProject?.title || ''}
        category="Веб-проект"
        slides={modalProject ? buildWebSlides(modalProject) : []}
      />
    </section>
  );
}
