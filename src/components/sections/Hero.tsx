'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  TelegramLogo,
  ChatCircle,
  EnvelopeSimple,
} from '@phosphor-icons/react';
import ShaderGradientCanvas from '../ui/ShaderGradientCanvas';
import { useOrbSync } from '../ui/OrbChoreography';

interface HeroPreset {
  num: string;
  name: string;
  subtitle: string;
  color1: string;
  color2: string;
  color3: string;
  noiseStrength: number;
}

const presets: HeroPreset[] = [
  {
    num: '00',
    name: 'Портфолио',
    subtitle:
      'Оживляю визуальную коммуникацию. Презентации, веб-сайты, брендбуки и генеративный дизайн для компаний, которым важен уровень.',
    color1: '#FF3B08',
    color2: '#FF8FA8',
    color3: '#FF9B4E',
    noiseStrength: 0.95,
  },
  {
    num: '01',
    name: 'Презентации',
    subtitle:
      'Питч-деки для топ-менеджмента, инвестиционные материалы и сложная B2B-инфографика с выверенным нарративом.',
    color1: '#0096FF',
    color2: '#56FFCC',
    color3: '#192A88',
    noiseStrength: 1.15,
  },
  {
    num: '02',
    name: 'Веб-системы',
    subtitle:
      'Живые сайты, интерактивные конфигураторы и 3D-лаборатории под ключ — от дизайн-системы до продакшена.',
    color1: '#7C3AED',
    color2: '#FF6EC7',
    color3: '#1B1145',
    noiseStrength: 1.05,
  },
  {
    num: '03',
    name: 'Брендинг',
    subtitle:
      'Брендбуки, упаковка, выставочные носители и AI-кампании — цельный визуальный язык в каждой точке контакта.',
    color1: '#FF430A',
    color2: '#FFD166',
    color3: '#1E0E0A',
    noiseStrength: 1.2,
  },
];

export default function Hero() {
  const [presetIdx, setPresetIdx] = useState(0);
  const { setHeroPresetColors } = useOrbSync();
  const current = presets[presetIdx];

  useEffect(() => {
    setHeroPresetColors([current.color1, current.color2, current.color3]);
  }, [current.color1, current.color2, current.color3, setHeroPresetColors]);

  const nextPreset = () => setPresetIdx((p) => (p + 1) % presets.length);
  const prevPreset = () => setPresetIdx((p) => (p - 1 + presets.length) % presets.length);

  return (
    <section id="hero" className="sg-hero">
      {/* FULL-BLEED LIVE GRAINY WEBGL SHADER GRADIENT (ShaderGradient.co 00 Halo) */}
      <ShaderGradientCanvas
        color1={current.color1}
        color2={current.color2}
        color3={current.color3}
        noiseStrength={current.noiseStrength}
        grain={0.14}
        speed={0.95}
      />

      {/* TOP SPACER FOR FIXED HEADER */}
      <div style={{ height: '32px' }} />

      {/* CENTERED LORA SERIF HERO DISPLAY + PRESET SWITCHER (Exact ShaderGradient.co) */}
      <div className="sg-hero-center">
        <div className="sg-hero-title-row">
          <AnimatePresence mode="wait">
            <motion.h1
              key={current.num}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="sg-h1"
            >
              {current.num} {current.name}
            </motion.h1>
          </AnimatePresence>

          <div className="sg-preset-arrows">
            <button
              type="button"
              onClick={nextPreset}
              className="sg-arrow-btn"
              aria-label="Следующий пресет градиента"
              title="Переключить градиент"
            >
              <ArrowDown size={15} weight="regular" />
            </button>
            <button
              type="button"
              onClick={prevPreset}
              className="sg-arrow-btn"
              aria-label="Предыдущий пресет градиента"
              title="Предыдущий градиент"
            >
              <ArrowUp size={15} weight="regular" />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={current.num + '-sub'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="sg-hero-sub"
          >
            {current.subtitle}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* FLOATING FROSTED BOTTOM DOCK (Exact ShaderGradient.co Tool Dock) */}
      <div className="sg-dock-wrap">
        <span className="sg-dock-caption">Начать проект в удобном формате</span>
        <div className="sg-dock">
          <a
            href="https://t.me/asphxdel"
            target="_blank"
            rel="noopener noreferrer"
            className="sg-dock-tile"
            aria-label="Telegram"
            title="Telegram"
          >
            <TelegramLogo size={22} weight="fill" />
          </a>
          <a
            href="https://max.ru/u/f9LHodD0cOLEAEG1ML1Kb6x0hwUhaitgr4dsB3wLArlv_Mv31pgEbufpBx8"
            target="_blank"
            rel="noopener noreferrer"
            className="sg-dock-tile"
            aria-label="Max"
            title="Max"
          >
            <ChatCircle size={22} weight="fill" />
          </a>
          <a
            href="mailto:i@asphxdel.ru"
            className="sg-dock-tile"
            aria-label="Email"
            title="Email"
          >
            <EnvelopeSimple size={22} weight="fill" />
          </a>
          <a href="#presentations" className="sg-btn-orange" style={{ height: '50px', padding: '0 22px' }}>
            Смотреть кейсы →
          </a>
        </div>
      </div>
    </section>
  );
}
