import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { schriftKlassen } from '@/fonts/schriften';
import { STARTSKRIPT } from '@/lib/bewegung';
import { FARBVARIANTE } from '@/lib/visual/area-theme';

import '../(site)/globals.css';

/*
 * Wurzel-Layout für Fenster, die die Website in sich selbst einbettet (A-166): ohne Kopf, Fuß und Leisten. Bisher
 * nur der KI-Berater der Seitenleiste (/berater-fenster). Ein Wechsel zwischen diesem Layout und dem der Website lädt
 * die Seite neu (Next-Doku „Route Groups“); deshalb führen Links aus dem Fenster über die Seite, die es einbettet.
 * Diese Fenster sind nie ein Suchergebnis: noindex, nicht in der Sitemap.
 */
export const metadata: Metadata = {
  title: 'KI-Berater | SCHLÜSSELMACHER24',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function FensterLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="de" className={schriftKlassen} data-farbe={FARBVARIANTE === 'A' ? 'a' : undefined} suppressHydrationWarning>
      <head>
        {/* Bewegung an oder ruhig wie auf der Seite (gleicher Speicher), vor dem ersten Rendern. */}
        <script dangerouslySetInnerHTML={{ __html: STARTSKRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
