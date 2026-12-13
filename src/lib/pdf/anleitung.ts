import { areaByKey } from '@/lib/navigation';
import { getSiteUrl } from '@/lib/site-url';
import { belegteSchritte, tutorialPfad } from '@/lib/tutorials/tutorials';
import type { Tutorial } from '@/lib/types';

import type { Blatt } from './blatt';

/*
 * Anleitung als PDF zum Ausdrucken (M6, Z-10): Kurzantwort und alle Schritte der Anleitung im Wortlaut der Seite,
 * dazu eine Spalte zum Abhaken. Reine Daten; gleiche Eingabe, gleiche Datei. Die Seite der Anleitung bleibt die
 * Fassung zum Finden (R1), das PDF steht auf noindex.
 */

/** Adresse des PDFs zu einer Anleitung. */
export function anleitungPdfPfad(slug: string): string {
  return `${tutorialPfad({ slug })}/anleitung.pdf`;
}

export function anleitungDateiname(tutorial: Pick<Tutorial, 'slug'>): string {
  return `Anleitung-${tutorial.slug}.pdf`;
}

export function anleitungBlatt(tutorial: Tutorial): Blatt {
  const adresse = `${getSiteUrl().replace(/^https?:\/\//, '')}${tutorialPfad(tutorial)}`;
  const bereich = areaByKey(tutorial.topic)?.label ?? '';
  return {
    titel: `Anleitung ${tutorial.title}`,
    nummer: tutorial.title,
    betreff: 'Anleitung',
    stand: new Date(tutorial.updatedAt),
    standOhneZeit: true,
    kopf: [
      { name: 'Bereich', wert: bereich },
      { name: 'Ausführlich online', wert: adresse },
    ],
    abschnitte: [
      { titel: 'Kurz gesagt', text: tutorial.answer },
      {
        titel: 'Schritt für Schritt',
        tabelle: {
          kopf: ['Schritt', 'So gehen Sie vor', 'Erledigt'],
          breiten: [0.26, 0.62, 0.12],
          zeilen: belegteSchritte(tutorial).map((schritt, i) => [`${i + 1}. ${schritt.heading}`, schritt.text, '']),
        },
      },
    ],
    fuss: `SCHLÜSSELMACHER24 · Anleitung · ${adresse}`,
  };
}
