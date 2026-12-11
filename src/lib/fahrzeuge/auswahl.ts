/*
 * Auswahl über Listen (FA-FAHRZEUGDB, A-089, A-119): Marken und Modellreihen des Katalogs (Pkw und Krafträder)
 * für die Auswahl Marke → Modell → Generation → Baujahr → Motorisierung. Reine Funktionen.
 */

import { normalisiere, UNTERMARKEN, type SuchReihe } from './suche';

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

/**
 * Modellreihen einer Marke für die Liste, mit den Reihen der Stammmarke bei einer Untermarke (FZ-23, A-119): Das
 * KBA führt etwa Cupra Formentor, Born und Tavascan unter SEAT. Wer „Cupra“ wählt, sieht deshalb zuerst die
 * eigenen Reihen und danach alle Reihen von SEAT mit Hinweis; welche davon als Cupra verkauft werden, belegt
 * die Quelle nicht, darum keine Auswahl. Ohne Untermarke oder ohne Stammmarke im Katalog ist `stamm` leer.
 */
export function reihenFuerListe<T extends Eintrag>(
  katalog: readonly T[],
  marke: string,
  klasse: 'pkw' | 'kraftrad' = 'pkw',
): { eigene: T[]; stamm: { marke: string; reihen: T[] } | null } {
  const eigene = reihenDerMarke(katalog, marke, klasse);
  const stammName = UNTERMARKEN[normalisiere(marke)];
  if (!stammName) return { eigene, stamm: null };
  const stammMarke = markenListe(katalog, klasse).find((m) => normalisiere(m) === stammName);
  if (!stammMarke || stammMarke === marke) return { eigene, stamm: null };
  const reihen = reihenDerMarke(katalog, stammMarke, klasse);
  return { eigene, stamm: reihen.length ? { marke: stammMarke, reihen } : null };
}

/** Erstes Baujahr der Liste, wenn eine Reihe keinen Bauzeitraum trägt (FZ-24: ältere Fahrzeuge wählbar). */
export const ERSTES_BAUJAHR = 1950;

/**
 * Spanne der Baujahre einer Reihe ohne gepflegtes Modell (FZ-24, A-119): vom frühesten Baubeginn ihrer
 * Generationen, sonst ab `ERSTES_BAUJAHR`, bis zum laufenden Jahr (Erstzulassungen können nach dem Bauende
 * liegen).
 */
export function jahreFuerReihe(
  eintrag: { generationen?: ReadonlyArray<{ baujahrVon?: number; baujahrBis?: number }> } | null | undefined,
  jetzt: number,
): { von: number; bis: number } {
  const anfaenge = (eintrag?.generationen ?? []).map((g) => g.baujahrVon).filter((j): j is number => typeof j === 'number' && j > 1880 && j <= jetzt);
  const von = anfaenge.length ? Math.min(...anfaenge) : ERSTES_BAUJAHR;
  return { von: Math.min(von, jetzt), bis: jetzt };
}
