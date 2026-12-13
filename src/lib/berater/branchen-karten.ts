import { BRANCHEN_PFAD, QUELLEN_ART, RECHTS_HINWEIS, branchePfad, branchen, type Branche } from '@/lib/branchen';

import type { Karte } from './karten';
import { teilKarten } from './wissen';

const klein = (text: string) => text.toLowerCase().trim();

/*
 * Branchen (M4) im Wissen des KI-Beraters: Übersicht, je Branche Einleitung, Pflichten mit Fundstelle (Herausgeber nur
 * mit Namen, ohne Adresse), Prüfliste und der Hinweis „keine Rechtsberatung“; dazu jede sichtbare Frage mit derselben
 * Antwort wie auf der Seite (R1).
 */
export function branchenKarten(alle: readonly Branche[] = branchen()): Karte[] {
  return [
    {
      id: 'daten/branchen',
      stufe: 3,
      titel: 'Branchen',
      text: `Schließtechnik nach Branche: ${alle.map((b) => b.name).join(', ')}. Je Branche Pflichten mit Fundstelle, typische Türen, passende Lösungen und eine Prüfliste als PDF.`,
      link: BRANCHEN_PFAD,
      stichworte: ['branche', 'branchen', 'einrichtung'],
    },
    ...alle.flatMap((b) => {
      const link = branchePfad(b.slug);
      const stichworte = [...new Set([klein(b.name), ...b.name.split(/,\s*|\s+und\s+/).map(klein)])];
      return [
        ...teilKarten(
          { id: `daten/branche-${b.slug}`, stufe: 3, titel: `Branchen: ${b.titel}`, link, stichworte },
          [
            b.lead,
            ...b.pflichten.map((p) => `${p.text} Fundstelle: ${p.fundstelle} (${QUELLEN_ART[p.art]}, ${p.herausgeber}).`),
            `Prüfliste: ${b.pruefliste.join('; ')}.`,
            RECHTS_HINWEIS,
          ].join('\n'),
        ),
        ...b.fragen.flatMap((f, i) =>
          teilKarten({ id: `daten/branche-${b.slug}-frage-${i + 1}`, stufe: 3, titel: `${b.name}: ${f.question}`, link, stichworte }, `${f.question}\n${f.answer}`),
        ),
      ];
    }),
  ];
}
