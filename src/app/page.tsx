'use client';

import UnifiedPortfolioExperience from '@/components/sections/UnifiedPortfolioExperience';
import { MegaCTA } from '@/components/sections/CTA';
import SmoothScrollEngine from '@/components/ui/SmoothScrollEngine';
import { OrbChoreographyProvider } from '@/components/ui/OrbChoreography';

export default function Home() {
  return (
    <main style={{ minHeight: '100vh', background: '#0A0A0C', color: '#FFFFFF' }}>
      <SmoothScrollEngine />

      <OrbChoreographyProvider>
        {/* 00–05. SINGLE CONTINUOUS WEBGL2 3x3 SHADER CINEMA (Hero → 01 Презентации → 02..05) */}
        <UnifiedPortfolioExperience />

        {/* 06. FINAL CTA — Pulsing WebGL Orb in Hero Preset Colors + Smoked Glass Dock */}
        <MegaCTA />
      </OrbChoreographyProvider>
    </main>
  );
}
