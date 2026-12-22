import { vorschaubild } from '@/lib/og/bereichsbild';

export const alt = 'SCHLÜSSELMACHER24 · BKS PZ 88: Einzelschließung oder Gleichschließung';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Vorschaubild der Übersicht und beider Bestellwege; Text nur aus der Seite (Paket B28-PZ88-01). */
export default function Image() {
  return vorschaubild({
    augenbraue: 'SCHLÜSSELMACHER24',
    titel: 'BKS PZ88 Profilzylinder',
    text: 'Doppelzylinder, Original BKS, immer mit Not- und Gefahrenfunktion: Größe und Schließart wählen.',
    bereich: 'gleichschliessende-zylinder',
  });
}
