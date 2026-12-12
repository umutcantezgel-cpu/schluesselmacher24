import roh from '../../../content/normen.json';

/*
 * Normen und Regeln (M1-T03): je Eintrag Kennung, amtlicher Titel, Gegenstand in eigenen Worten, was das für
 * Kundinnen und Kunden bedeutet, die passenden Seiten bei uns und die Quelle beim Herausgeber. Normen sind keine
 * Gesetze; Pflichten stehen nur dort, wo eine Rechtsquelle sie belegt (R4, R10).
 */

export const NORMEN_THEMEN = [
  { id: 'zylinder-und-schloss', label: 'Schließzylinder und Schlösser' },
  { id: 'flucht-und-brandschutz', label: 'Fluchttüren und Brandschutz' },
  { id: 'beschlag-und-einbruchschutz', label: 'Beschläge und Einbruchschutz' },
  { id: 'arbeitsstaetten', label: 'Regeln für Arbeitsstätten' },
] as const;

export type NormenThema = (typeof NORMEN_THEMEN)[number]['id'];

export interface NormEintrag {
  id: string;
  /** z. B. „DIN EN 1303“ oder „ASR A1.7“. */
  kennung: string;
  /** Gegenstand in wenigen Worten, z. B. „Schließzylinder“ (Übersicht im Hub). */
  kurz: string;
  /** Amtlicher Titel in Teilen (ohne Ausgabejahr); angezeigt mit Mittelpunkt dazwischen. */
  titelTeile: string[];
  art: 'norm' | 'regel';
  thema: NormenThema;
  gegenstand: string;
  fuerSie: string;
  beiUns: Array<{ href: string; label: string }>;
  quelle: { herausgeber: string; href: string; linkText: string };
}

/** Alle Einträge in der Reihenfolge der Themen, innerhalb des Themas wie in der Datei. */
export function normen(): NormEintrag[] {
  const alle = roh as NormEintrag[];
  return NORMEN_THEMEN.flatMap((thema) => alle.filter((eintrag) => eintrag.thema === thema.id));
}

/** Einträge je Thema; leere Themen fallen weg. */
export function normenNachThema(eintraege: readonly NormEintrag[]): Array<{ id: NormenThema; label: string; eintraege: NormEintrag[] }> {
  return NORMEN_THEMEN.map((thema) => ({ ...thema, eintraege: eintraege.filter((e) => e.thema === thema.id) })).filter(
    (gruppe) => gruppe.eintraege.length > 0,
  );
}

/** Amtlicher Titel als eine Zeile. */
export function normTitel(eintrag: Pick<NormEintrag, 'titelTeile'>): string {
  return eintrag.titelTeile.join(' · ');
}

/** Anker eines Eintrags auf der Normenseite. */
export function normAnker(id: string): string {
  return `norm-${id}`;
}
