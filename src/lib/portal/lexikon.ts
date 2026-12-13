import roh from '../../../content/lexikon.json';

/*
 * Lexikon der Schließtechnik (M1-T03): eine Seite mit Ankern, keine Einzelseiten je Begriff (R3). Die Einträge
 * liegen in content/lexikon.json; Tests prüfen eindeutige Anker, Querverweise und interne Ziele.
 */

export const LEXIKON_BEREICHE = [
  { id: 'zylinder-und-schluessel', label: 'Zylinder und Schlüssel' },
  { id: 'schloss-und-tuer', label: 'Schloss und Tür' },
  { id: 'flucht-und-brandschutz', label: 'Flucht- und Brandschutz' },
  { id: 'schliessanlage', label: 'Schließanlagen' },
  { id: 'elektronik', label: 'Elektronik und Zutritt' },
  { id: 'fahrzeug', label: 'Fahrzeugschlüssel' },
  { id: 'auftrag', label: 'Auftrag und Nachweis' },
] as const;

export type LexikonBereich = (typeof LEXIKON_BEREICHE)[number]['id'];

export interface LexikonEintrag {
  /** Anker auf der Lexikonseite. */
  id: string;
  begriff: string;
  /** Gleichbedeutende Bezeichnungen. */
  auch?: string[];
  bereich: LexikonBereich;
  /** Ein bis drei kurze Absätze. */
  text: string[];
  /** Seite, die den Begriff vertieft. */
  mehr?: { href: string; label: string };
  /** Anker verwandter Einträge. */
  siehe: string[];
  /** Belege im Repo (Datei, optional mit Anker); nur für die Prüfung, nicht für die Seite. */
  quelle?: string[];
}

const SORTIERUNG = new Intl.Collator('de', { sensitivity: 'base', numeric: true });

/** Alle Einträge, alphabetisch nach Begriff (Umlaute wie Grundbuchstaben, DIN 5007-1). */
export function lexikon(): LexikonEintrag[] {
  return [...(roh as LexikonEintrag[])].sort((a, b) => SORTIERUNG.compare(a.begriff, b.begriff));
}

/** Buchstabe der Gruppe: Ä zu A, Ö zu O, Ü zu U; Ziffern unter „0–9“ gibt es hier nicht. */
export function lexikonBuchstabe(begriff: string): string {
  const erster = begriff.trim().charAt(0).toUpperCase();
  return ({ Ä: 'A', Ö: 'O', Ü: 'U' } as Record<string, string>)[erster] ?? erster;
}

/** Einträge nach Anfangsbuchstaben gruppiert, in alphabetischer Reihenfolge. */
export function lexikonNachBuchstaben(eintraege: readonly LexikonEintrag[]): Array<{ buchstabe: string; eintraege: LexikonEintrag[] }> {
  const gruppen = new Map<string, LexikonEintrag[]>();
  for (const eintrag of eintraege) {
    const buchstabe = lexikonBuchstabe(eintrag.begriff);
    if (!gruppen.has(buchstabe)) gruppen.set(buchstabe, []);
    gruppen.get(buchstabe)!.push(eintrag);
  }
  return [...gruppen.entries()]
    .sort(([a], [b]) => SORTIERUNG.compare(a, b))
    .map(([buchstabe, liste]) => ({ buchstabe, eintraege: liste }));
}

/** Bezeichnung eines Bereichs. */
export function lexikonBereichLabel(bereich: LexikonBereich): string {
  return LEXIKON_BEREICHE.find((b) => b.id === bereich)?.label ?? bereich;
}

/** Anker eines Eintrags auf der Lexikonseite. */
export function lexikonAnker(id: string): string {
  return `begriff-${id}`;
}
