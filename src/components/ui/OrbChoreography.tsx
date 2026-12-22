'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

interface OrbContextValue {
  heroPresetColors: [string, string, string];
  setHeroPresetColors: (colors: [string, string, string]) => void;
  setActiveSectionColors: (colors: [string, string, string] | null) => void;
}

const OrbContext = createContext<OrbContextValue>({
  heroPresetColors: ['#FF430A', '#FF8FA8', '#1A0B2E'],
  setHeroPresetColors: () => {},
  setActiveSectionColors: () => {},
});

export function useOrbSync() {
  return useContext(OrbContext);
}

export function OrbChoreographyProvider({ children }: { children: ReactNode }) {
  const [heroPresetColors, setHeroPresetColors] = useState<[string, string, string]>([
    '#FF430A',
    '#FF8FA8',
    '#1A0B2E',
  ]);
  const [, setSectionColors] = useState<[string, string, string] | null>(null);

  return (
    <OrbContext.Provider
      value={{
        heroPresetColors,
        setHeroPresetColors,
        setActiveSectionColors: setSectionColors,
      }}
    >
      {children}
    </OrbContext.Provider>
  );
}
