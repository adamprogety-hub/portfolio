import type { Metadata } from 'next';
import { Lora, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import './shadergradient.css';

import Header from '@/components/ui/Header';

const lora = Lora({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-lora',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500', '600'],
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
    <html lang="ru" className={`${lora.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="sg-body">
        <Header />
        {children}
      </body>
    </html>
  );
}
