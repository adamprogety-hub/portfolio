import type { Metadata } from 'next';
import { Syne, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

import CookieBanner from '@/components/ui/CookieBanner';
import ScrollProgress from '@/components/ui/ScrollProgress';
import Header from '@/components/ui/Header';
import CustomCursor from '@/components/ui/CustomCursor';
import Preloader from '@/components/ui/Preloader';

/* ─── ШРИФТЫ ──────────────────────────────────────────
   Heading: PP Neue Machina (self-hosted, /public/fonts/)
            → fallback: Syne (Google Fonts, загружается ниже)
   Body:    Inter (Google Fonts)
   Mono:    JetBrains Mono (Google Fonts)
   ────────────────────────────────────────────────────── */

// Display / headings — ближайший бесплатный аналог PP Neue Machina
const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['400', '600', '700', '800'],
  display: 'swap',
});

// Body text
const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

// Labels / code / mono акценты
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

/* ─── МЕТА ─────────────────────────────────────────── */
export const metadata: Metadata = {
  title: 'Илья Хаймин — Коммуникационный дизайнер и дизайнер презентаций',
  description:
    'Коммуникационный дизайнер с инженерным бэкграундом. B2B-коммуникация, презентации для топ-менеджмента, инвестиционная упаковка, фирстиль клиента. Москва.',
  openGraph: {
    title: 'Илья Хаймин — Коммуникационный дизайнер',
    description: 'B2B-коммуникация на стыке инженерного мышления и визуального языка.',
    locale: 'ru_RU',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body
        className={`${syne.variable} ${inter.variable} ${jetbrainsMono.variable} noise-overlay`}
        style={{ fontFamily: 'var(--font-body)' }}
      >
        <Preloader />
        <CustomCursor />
        <ScrollProgress />
        <Header />
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
