/*
 * Auswahl über Listen (FA-FAHRZEUGDB, A-089): Marken und Modellreihen des Pkw-Katalogs für die Auswahl
 * Marke → Modell → Generation → Baujahr → Motorisierung. Reine Funktionen.
 */

import type { SuchReihe } from './suche';

type Eintrag = Pick<SuchReihe, 'marke' | 'reihe' | 'sichtbar' | 'klasse'> & { id: string };

const sortierer = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });

/** Alle Marken der Klasse (ohne Klasse: Pkw) von A bis Z, ohne Dubletten. */
export function markenListe(katalog: readonly Eintrag[], klasse: 'pkw' | 'kraftrad' = 'pkw'): string[] {
  const marken = new Set<string>();
  for (const e of katalog) if (e.sichtbar && (e.klasse ?? 'pkw') === klasse) marken.add(e.marke);
  return [...marken].sort(sortierer.compare);
}

/** Modellreihen einer Marke in natürlicher Folge („2er“ vor „10“, „A3“ vor „A10“). */
export function reihenDerMarke<T extends Eintrag>(katalog: readonly T[], marke: string, klasse: 'pkw' | 'kraftrad' = 'pkw'): T[] {
  return katalog
    .filter((e) => e.sichtbar && e.marke === marke && (e.klasse ?? 'pkw') === klasse)
    .sort((a, b) => sortierer.compare(a.reihe, b.reihe) || (a.id < b.id ? -1 : 1));
}

/** Generationsangabe für eine Liste: „Golf VII (2012 bis 2019)“, „Golf VIII (ab 2019)“, ohne Jahre nur der Name. */
export function generationText(g: { bezeichnung: string; baujahrVon?: number; baujahrBis?: number }): string {
  if (!g.baujahrVon) return g.bezeichnung;
  return `${g.bezeichnung} (${g.baujahrBis ? `${g.baujahrVon} bis ${g.baujahrBis}` : `ab ${g.baujahrVon}`})`;
}

/**
 * Jahre zur Auswahl, neueste zuerst: von `von` bis `bis`, durch eine Generation mit Bauzeitraum eingegrenzt.
 * Passt der Bauzeitraum nicht in die Spanne, bleibt die Spanne (keine leere Liste).
 */
export function jahreZurAuswahl(von: number, bis: number, generation?: { baujahrVon?: number; baujahrBis?: number } | null): number[] {
  const a = generation?.baujahrVon ? Math.max(von, generation.baujahrVon) : von;
  const b = generation?.baujahrBis ? Math.min(bis, generation.baujahrBis) : bis;
  const [start, ende] = b >= a ? [a, b] : [von, bis];
  const liste: number[] = [];
  for (let jahr = ende; jahr >= start; jahr -= 1) liste.push(jahr);
  return liste;
}
