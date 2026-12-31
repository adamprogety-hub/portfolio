'use client';

import UnifiedPortfolioExperience from '@/components/sections/UnifiedPortfolioExperience';
import { MegaCTA } from '@/components/sections/CTA';
import SmoothScrollEngine from '@/components/ui/SmoothScrollEngine';

export default function Home() {
  return (
    <main style={{ minHeight: '100vh', background: '#0A0A0C', color: '#FFFFFF' }}>
      <SmoothScrollEngine />

      <UnifiedPortfolioExperience />
      <MegaCTA />
    </main>
  );
}
