import { vorschaubild } from '@/lib/og/bereichsbild';

export const alt = 'SCHLÜSSELMACHER24 · ABUS Magtec 1500 und 2500: Einzelschließung oder Sperrschließung';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Vorschaubild der Übersicht und beider Wege; Text nur aus der Seite (Paket B28-MAGTEC-01). */
export default function Image() {
  return vorschaubild({
    augenbraue: 'SCHLÜSSELMACHER24',
    titel: 'ABUS Magtec 1500 und 2500',
    text: 'Mechanische Zylinder als Einzelschließung oder Sperrschließung mit Sicherungskarte, nach Ihren Maßen.',
    bereich: 'gleichschliessende-zylinder',
  });
}
