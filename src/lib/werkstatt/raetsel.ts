import { lexikon, lexikonAnker } from '@/lib/portal/lexikon';
import { BAUPLAN } from '@/lib/spiel/schluesselbrett';

import { RAETSEL, TEIL_NAMEN, type RaetselId, type TeilId } from './plan';

/*
 * Werkstatt-Spiel (A-190), Daten für den Server: je Rätsel ein Satz wörtlich aus dem Lexikon (`content/lexikon.json`),
 * nichts neu behauptet (R4). Der Satz nennt das Teil beim Namen; als Tipp nach einer falschen Wahl steht er mit „…“
 * an dessen Stelle. `merkmale` beschreibt nur, was die Figur zeigt (Alt-Text), und nennt den Namen nicht; für
 * Buntbart-, Wendeschlüssel und Wandleser gilt der Text aus dem Spiel am Schlüsselbrett (`BAUPLAN`).
 */

interface TeilQuelle {
  frage: string;
  merkmale: string;
  /** Lexikoneintrag, Absatz und Satz (je ab 0). */
  satz: readonly [string, number, number];
}

const merkmaleAusBauplan = (id: string) => BAUPLAN.find((plan) => plan.id === id)!.merkmale;

export const TEIL_QUELLEN: Record<TeilId, TeilQuelle> = {
  buntbart: { frage: 'Wie heißt dieser Schlüssel?', merkmale: merkmaleAusBauplan('buntbart'), satz: ['buntbartschluessel', 0, 0] },
  wende: { frage: 'Wie heißt dieser Schlüssel?', merkmale: merkmaleAusBauplan('wende'), satz: ['wendeschluessel', 0, 0] },
  profilzylinder: {
    frage: 'Wie heißt dieses Teil?',
    merkmale: 'Länglicher Körper aus Metall; durch ein Fenster an der Seite sieht man eine Reihe goldener Stifte',
    satz: ['profilzylinder', 0, 0],
  },
  rohling: {
    frage: 'Wie heißt dieser Schlüssel?',
    merkmale: 'Messingfarbener Schlüssel mit rundem Kopf und glattem Schaft ohne Einschnitte',
    satz: ['schluesselrohling', 0, 0],
  },
  wandleser: { frage: 'Wie heißt dieses Gerät?', merkmale: merkmaleAusBauplan('wandleser'), satz: ['wandleser', 0, 0] },
  funk: {
    frage: 'Wie heißt dieser Schlüssel?',
    merkmale: 'Abgerundetes graues Gehäuse mit Öse oben und zwei runden Tasten',
    satz: ['funkfernbedienung', 0, 2],
  },
};

/** Sätze eines Absatzes (Satzende mit Punkt, Ausrufe- oder Fragezeichen vor Leerraum). */
export function saetze(absatz: string): string[] {
  return absatz.split(/(?<=[.!?])\s+/).filter(Boolean);
}

export interface RaetselDaten {
  id: RaetselId;
  frage: string;
  merkmale: string;
  /** Der Lexikonsatz mit dem Namen. */
  satz: string;
  /** Derselbe Satz mit „…“ statt des Namens. */
  tipp: string;
  lexikon: { href: string; label: string };
}

/** Daten eines Rätsels aus dem Lexikon. Wirft, wenn Eintrag, Satz oder Name im Satz fehlt (Prüfung im Test). */
export function raetselDaten(id: RaetselId): RaetselDaten {
  const plan = RAETSEL[id];
  const quelle = TEIL_QUELLEN[plan.teil];
  const [eintragId, absatz, nr] = quelle.satz;
  const eintrag = lexikon().find((e) => e.id === eintragId);
  const satz = eintrag ? saetze(eintrag.text[absatz] ?? '')[nr] : undefined;
  if (!eintrag || !satz) throw new Error(`Lexikon: ${eintragId}[${absatz}][${nr}] fehlt`);
  const name = TEIL_NAMEN[plan.teil];
  if (!satz.includes(name)) throw new Error(`Lexikon: Satz zu ${name} nennt den Namen nicht`);
  return {
    id,
    frage: quelle.frage,
    merkmale: quelle.merkmale,
    satz,
    tipp: satz.replace(name, '…'),
    lexikon: { href: `/informationsportal/lexikon#${lexikonAnker(eintrag.id)}`, label: eintrag.begriff },
  };
}
