import { lexikon, lexikonAnker } from '@/lib/portal/lexikon';

import type { Gegenstand, GegenstandId } from './runden';

/*
 * Spiel am Schlüsselbrett (A-187), Daten für den Server: fünf Gegenstände, ein Haken je Gegenstand. Jede Erklärung
 * stammt wörtlich aus dem Lexikon (`content/lexikon.json`) oder aus dem Ratgeber, nichts ist neu behauptet (R4).
 * `merkmale` beschreibt nur, was die Figur zeigt, und nennt den Namen nicht: Das ist ihr Alt-Text.
 */

interface Bauplan {
  id: GegenstandId;
  name: string;
  merkmale: string;
  /** Absätze aus dem Lexikon: Eintrag und Index des Absatzes. */
  absaetze?: Array<[string, number]>;
  /** Eigene Absätze mit Beleg (nur wo das Lexikon keinen Eintrag hat). */
  belegt?: string[];
  lexikon?: string;
  weiter: { href: string; label: string };
}

/**
 * Bauplan der fünf Gegenstände. `belegt` beim Vorhangschloss steht wörtlich im Ratgeber „Schließanlage planen“
 * (`content/ratgeber-beitraege.json`, schliessanlage-planen); das Lexikon hat dafür keinen Eintrag.
 */
export const BAUPLAN: readonly Bauplan[] = [
  {
    id: 'buntbart',
    name: 'Buntbartschlüssel',
    merkmale: 'Schlüssel mit rundem Ring, langem Schaft und einem gezackten Bart am Ende',
    absaetze: [
      ['buntbartschluessel', 0],
      ['buntbartschloss', 2],
    ],
    lexikon: 'buntbartschluessel',
    weiter: { href: '/schluessel-nach-code', label: 'Schlüssel nach Code' },
  },
  {
    id: 'profilzylinder',
    name: 'Profilzylinderschlüssel',
    merkmale: 'Flacher Schlüssel mit farbiger Kappe am Kopf und Einschnitten an einer Kante',
    absaetze: [
      ['profilzylinder', 1],
      ['schluesselprofil', 0],
    ],
    lexikon: 'profilzylinder',
    weiter: { href: '/schluessel-nach-vorlage', label: 'Schlüssel nach Vorlage' },
  },
  {
    id: 'wende',
    name: 'Wendeschlüssel',
    merkmale: 'Schlüssel mit eckigem Kopf und runden Mulden auf der flachen Seite',
    absaetze: [
      ['wendeschluessel', 0],
      ['wendeschluessel', 1],
    ],
    lexikon: 'wendeschluessel',
    weiter: { href: '/schluessel-nach-vorlage', label: 'Schlüssel nach Vorlage' },
  },
  {
    id: 'vorhangschloss',
    name: 'Vorhangschloss',
    merkmale: 'Kleines Schloss aus Messing mit Bügel und Schlüsselloch',
    belegt: [
      'Eine Schließstelle ist jede Stelle, an der geschlossen wird, also ein Türzylinder, aber auch Briefkasten, Schrank oder Vorhangschloss.',
    ],
    weiter: { href: '/ratgeber/schliessanlage-planen', label: 'Schließanlage planen' },
  },
  {
    id: 'wandleser',
    name: 'Wandleser',
    merkmale: 'Flaches, hochkant montiertes Gerät mit farbigem Leuchtpunkt und runder Fläche darunter',
    absaetze: [
      ['wandleser', 0],
      ['wandleser', 1],
    ],
    lexikon: 'wandleser',
    weiter: { href: '/elektronische-zutrittsloesungen', label: 'Elektronische Zutrittslösungen' },
  },
];

const LEXIKON_PFAD = '/informationsportal/lexikon';

/** Die fünf Gegenstände mit Erklärungen aus den Quellen. Wirft, wenn ein Lexikoneintrag fehlt (Prüfung im Test). */
export function gegenstaende(): Gegenstand[] {
  const eintraege = new Map(lexikon().map((e) => [e.id, e]));
  return BAUPLAN.map((plan) => {
    const ausLexikon = (plan.absaetze ?? []).map(([id, index]) => {
      const text = eintraege.get(id)?.text[index];
      if (!text) throw new Error(`Lexikon: ${id}[${index}] fehlt`);
      return text;
    });
    const eintrag = plan.lexikon ? eintraege.get(plan.lexikon) : undefined;
    if (plan.lexikon && !eintrag) throw new Error(`Lexikon: ${plan.lexikon} fehlt`);
    return {
      id: plan.id,
      name: plan.name,
      merkmale: plan.merkmale,
      erklaerung: [...(plan.belegt ?? []), ...ausLexikon],
      ...(eintrag ? { lexikon: { href: `${LEXIKON_PFAD}#${lexikonAnker(eintrag.id)}`, label: eintrag.begriff } } : {}),
      weiter: plan.weiter,
    };
  });
}
