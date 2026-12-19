/*
 * Spiel am Schlüsselbrett (A-187), Logik ohne Daten: Gegenstände, Runden, Zeit und Ergebnis. Läuft im Browser;
 * die Erklärungen aus dem Lexikon baut `schluesselbrett.ts` auf dem Server.
 */

export const GEGENSTAND_IDS = ['buntbart', 'profilzylinder', 'wende', 'vorhangschloss', 'wandleser'] as const;
export type GegenstandId = (typeof GEGENSTAND_IDS)[number];

/** Zahl der Runden: eine je Haken am Brett. */
export const RUNDEN = GEGENSTAND_IDS.length;

/** Zahl der Namen zur Wahl je Runde (der richtige und zwei andere). */
export const WAHL = 3;

export interface Gegenstand {
  id: GegenstandId;
  name: string;
  /** Was die Figur zeigt, ohne den Namen zu verraten (Alt-Text auf dem Tresen). */
  merkmale: string;
  /** Erklärung nach der Antwort, ein bis zwei Absätze aus den Quellen. */
  erklaerung: string[];
  /** Eintrag im Lexikon, falls es einen gibt. */
  lexikon?: { href: string; label: string };
  /** Der passende Weg auf der Seite. */
  weiter: { href: string; label: string };
}

/** Eine Runde: der Gegenstand auf dem Tresen und die Namen zur Wahl (Ids, in Anzeigereihenfolge). */
export interface Runde {
  gegenstand: GegenstandId;
  wahl: GegenstandId[];
}

/** Zufallsquelle 0 ≤ x < 1; im Test fest, im Spiel `Math.random`. */
export type Zufall = () => number;

function mischen<T>(liste: readonly T[], zufall: Zufall): T[] {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

/**
 * Fünf Runden: jeder Gegenstand genau einmal, in gemischter Folge; je Runde der richtige Name und zwei andere,
 * gemischt. Ohne Zufall (Server, erstes Bild) steht alles in fester Folge, damit HTML und Hydrierung gleich sind.
 */
export function runden(zufall?: Zufall): Runde[] {
  const folge = zufall ? mischen(GEGENSTAND_IDS, zufall) : [...GEGENSTAND_IDS];
  return folge.map((gegenstand, i) => {
    const andere = GEGENSTAND_IDS.filter((id) => id !== gegenstand);
    const zwei = zufall ? mischen(andere, zufall).slice(0, WAHL - 1) : [andere[i % andere.length], andere[(i + 1) % andere.length]];
    const wahl = zufall ? mischen([gegenstand, ...zwei], zufall) : [...zwei.slice(0, i % WAHL), gegenstand, ...zwei.slice(i % WAHL)];
    return { gegenstand, wahl };
  });
}

/** Zeit als „m:ss“ (Ziffern ohne Einheit, für die Mono-Anzeige). */
export function zeitText(sekunden: number): string {
  const s = Math.max(0, Math.floor(sekunden));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Ergebnis in Worten für Anzeige und Vorleser. */
export function ergebnisText(treffer: number, sekunden: number): string {
  const zeit = zeitText(sekunden);
  if (treffer === RUNDEN) return `Alle ${RUNDEN} erkannt, in ${zeit} Minuten. Das Brett ist voll.`;
  if (treffer === 0) return `Diesmal keiner erkannt, Zeit ${zeit} Minuten. Unten steht, woran Sie jeden erkennen.`;
  return `${treffer} von ${RUNDEN} erkannt, in ${zeit} Minuten.`;
}
