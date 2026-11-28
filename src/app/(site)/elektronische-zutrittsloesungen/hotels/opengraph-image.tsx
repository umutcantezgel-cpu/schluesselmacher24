import { vorschaubild } from '@/lib/og/bereichsbild';

export const alt = 'SCHLÜSSELMACHER24 · Zutrittslösungen für Hotels';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Vorschaubild der Objektseite; Text nur aus der Seite (Paket B28-OBJEKT-02). */
export default function Image() {
  return vorschaubild({
    augenbraue: 'SCHLÜSSELMACHER24',
    titel: 'Zutritt für Hotels',
    text: 'Gästezimmer, Sonderbereiche, Personal und Lieferanteneingang mit getrennten Rechten.',
    bereich: 'elektronische-zutrittsloesungen',
  });
}
