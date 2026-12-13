import { QUELLEN_ART, RECHTS_HINWEIS, branchePfad, type Branche } from '@/lib/branchen';
import { getSiteUrl } from '@/lib/site-url';

import type { Blatt } from './blatt';

/*
 * Prüfliste einer Branche als PDF (M4): dieselben Punkte wie auf der Seite zum Abhaken, die Pflichten mit Fundstelle,
 * die Unterlagen für die Anfrage und der Hinweis „keine Rechtsberatung“. Reine Daten; gleiche Eingabe, gleiche Datei.
 */

/** Stand der Inhalte (Recherche M4); erscheint im Kopf und in den Metadaten. */
export const PRUEFLISTE_STAND = new Date('2026-12-13T12:00:00+01:00');

export function prueflisteDateiname(branche: Branche): string {
  return `Pruefliste-${branche.slug}.pdf`;
}

export function prueflisteBlatt(branche: Branche): Blatt {
  const adresse = `${getSiteUrl().replace(/^https?:\/\//, '')}${branchePfad(branche.slug)}`;
  return {
    titel: `Prüfliste ${branche.name}`,
    nummer: branche.name,
    stand: PRUEFLISTE_STAND,
    standOhneZeit: true,
    kopf: [
      { name: 'Thema', wert: branche.titel },
      { name: 'Ausführlich online', wert: adresse },
    ],
    abschnitte: [
      {
        titel: 'Prüfliste zum Abhaken',
        tabelle: {
          kopf: ['Punkt', 'Erledigt', 'Notiz'],
          breiten: [0.6, 0.12, 0.28],
          zeilen: branche.pruefliste.map((punkt) => [punkt, '', '']),
        },
      },
      {
        titel: 'Was Vorschriften verlangen',
        tabelle: {
          kopf: ['In eigenen Worten', 'Fundstelle'],
          breiten: [0.6, 0.4],
          zeilen: branche.pflichten.map((p) => [p.text, `${p.fundstelle} (${QUELLEN_ART[p.art]}, ${p.herausgeber})`]),
        },
      },
      {
        titel: 'Unterlagen für die Anfrage',
        tabelle: { kopf: ['Unterlage', 'Liegt vor'], breiten: [0.8, 0.2], zeilen: branche.unterlagen.map((u) => [u, '']) },
      },
      { titel: 'Hinweis', text: RECHTS_HINWEIS },
    ],
    fuss: `SCHLÜSSELMACHER24 · Prüfliste ${branche.name} · keine Rechtsberatung`,
  };
}
