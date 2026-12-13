import type { CodeLine } from '@/lib/types';
import { codelinienTitel } from '@/lib/codelinie';

/*
 * Sortierung und Ansicht der Trefferliste (M3-T02, M3-T03). „Empfohlen“ ist die Gruppierung nach Hersteller
 * und System (FA-11-04); jede andere Sortierung zeigt die Treffer als eine Folge ohne Gruppenköpfe.
 */

export type Sortierung = 'empfohlen' | 'name' | 'hersteller' | 'neueste';
export type Ansicht = 'liste' | 'galerie';

export const SORTIERUNG_LABEL: Record<Sortierung, string> = {
  empfohlen: 'Empfohlen',
  name: 'Name A–Z',
  hersteller: 'Hersteller A–Z',
  neueste: 'Neueste zuerst',
};

const vergleich = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });

/** „Neueste zuerst“ nur, wenn mindestens zwei Linien ein Anlagedatum tragen; sonst sortiert die Wahl nichts. */
export function sortierungenFuer(lines: CodeLine[]): Sortierung[] {
  const mitDatum = lines.filter((line) => line.createdAt).length;
  return mitDatum >= 2 ? ['empfohlen', 'name', 'hersteller', 'neueste'] : ['empfohlen', 'name', 'hersteller'];
}

/**
 * Treffer in der gewählten Folge; stabil, bei Gleichstand bleibt die Reihenfolge der Daten. Linien ohne
 * Hersteller oder ohne Anlagedatum stehen am Ende. „Empfohlen“ lässt die Folge unverändert.
 */
export function sortiereLinien(
  lines: CodeLine[],
  sortierung: Sortierung,
  herstellerVon: (line: CodeLine) => string | undefined,
): CodeLine[] {
  if (sortierung === 'empfohlen') return lines;
  const titel = (line: CodeLine) => codelinienTitel(line);
  const kopie = [...lines];
  if (sortierung === 'name') return kopie.sort((a, b) => vergleich.compare(titel(a), titel(b)));
  if (sortierung === 'hersteller') {
    return kopie.sort((a, b) => {
      const ha = herstellerVon(a);
      const hb = herstellerVon(b);
      if (!ha || !hb) return ha ? -1 : hb ? 1 : vergleich.compare(titel(a), titel(b));
      return vergleich.compare(ha, hb) || vergleich.compare(titel(a), titel(b));
    });
  }
  return kopie.sort((a, b) => {
    if (!a.createdAt || !b.createdAt) return a.createdAt ? -1 : b.createdAt ? 1 : 0;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/** Linien mit Treffer der Codesuche zuerst (A-110), sonst stabil in der gegebenen Folge. */
export function trefferZuerst(lines: CodeLine[], treffer: ReadonlySet<string>): CodeLine[] {
  if (treffer.size === 0) return lines;
  return [...lines].sort((a, b) => Number(!treffer.has(a.id)) - Number(!treffer.has(b.id)));
}
