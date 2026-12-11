/*
 * Motorisierungen einer Modellreihe (FA-FAHRZEUGDB, A-089): Leistung, Kraftstoff, Allrad, Cabriolet und
 * Typschlüsselnummer aus KBA FZ 2.2 (content/fahrzeugvarianten.json, scripts/fahrzeuge-varianten-import.mjs).
 * Reine Funktionen für Browser und Server: Auswahl gruppieren, nach Typschlüssel oder Leistung filtern, als
 * Text für Anfrage, Mail und Vorgangsblatt schreiben.
 */

/** Rohform einer Reihe in content/fahrzeugvarianten.json: Handelsnamen und Varianten. */
export interface VariantenRoh {
  n: string[];
  /** [Typschlüssel, kW oder null, Kraftstoffkürzel, Allrad 0/1, Cabriolet 0/1, Bestand, Index in n]. */
  v: Array<[string, number | null, string, number, number, number, number]>;
}

/** Kürzel der Kraftstoffart in FZ 2.2 und ihre Anzeige (Herleitung in scripts/fahrzeuge-varianten-import.mjs). */
export const KRAFTSTOFF_TEXT: Readonly<Record<string, string>> = {
  B: 'Benzin',
  D: 'Diesel',
  E: 'Elektro',
  H: 'Hybrid',
  G: 'Gas',
  'G/B': 'Gas/Benzin',
  S: 'Sonstige',
  '': 'ohne Angabe',
};

/** Reihenfolge der Kraftstoffgruppen in der Auswahl. */
const KRAFTSTOFF_FOLGE = ['B', 'D', 'H', 'E', 'G/B', 'G', 'S', ''];

/** Quellenvermerk der Motorisierungen, sichtbar unter der Auswahl. */
export const VARIANTEN_QUELLE =
  'Quelle der Motorisierungen und Typschlüssel: Kraftfahrt-Bundesamt (KBA), FZ 2, Stand 1.1.2026, © Kraftfahrt-Bundesamt, Flensburg, Datenlizenz Deutschland - Namensnennung - Version 2.0';

/** Eine Variante: ein Typschlüssel mit seinen Merkmalen. */
export interface FahrzeugVariante {
  /** Typschlüsselnummer: die ersten drei Zeichen in Feld 2.2 des Fahrzeugscheins. */
  tsn: string;
  kw: number | null;
  kraftstoff: string;
  allrad: boolean;
  cabrio: boolean;
  /** Fahrzeuge im Bestand laut KBA (Reihenfolge, nicht angezeigt). */
  bestand: number;
  /** Handelsname laut KBA, etwa „Golf Variant“. */
  handelsname: string;
}

/** Motorisierung: gleiche Leistung, gleicher Kraftstoff, Allrad und Aufbau, mit allen Typschlüsseln dazu. */
export interface Motorisierung {
  /** Schlüssel der Auswahl, etwa „110|D|1|0“. */
  schluessel: string;
  kw: number | null;
  kraftstoff: string;
  allrad: boolean;
  cabrio: boolean;
  varianten: FahrzeugVariante[];
}

/** PS aus kW (1 kW = 1,35962 PS), gerundet. */
export function psAusKw(kw: number): number {
  return Math.round(kw * 1.35962);
}

/** Varianten aus der Rohform; unbekannte Kürzel bleiben als Kürzel stehen. */
export function variantenAus(roh: VariantenRoh | null | undefined): FahrzeugVariante[] {
  if (!roh || !Array.isArray(roh.v)) return [];
  return roh.v.map(([tsn, kw, kraftstoff, allrad, cabrio, bestand, name]) => ({
    tsn,
    kw,
    kraftstoff,
    allrad: allrad === 1,
    cabrio: cabrio === 1,
    bestand,
    handelsname: roh.n[name] ?? '',
  }));
}

/** Schlüssel einer Motorisierung. */
export function motorSchluessel(v: Pick<FahrzeugVariante, 'kw' | 'kraftstoff' | 'allrad' | 'cabrio'>): string {
  return [v.kw ?? '', v.kraftstoff, v.allrad ? 1 : 0, v.cabrio ? 1 : 0].join('|');
}

/** Varianten zu Motorisierungen zusammengefasst, nach Leistung, innerhalb nach Bestand. */
export function motorisierungen(varianten: readonly FahrzeugVariante[]): Motorisierung[] {
  const jeSchluessel = new Map<string, Motorisierung>();
  for (const v of varianten) {
    const schluessel = motorSchluessel(v);
    const m = jeSchluessel.get(schluessel) ?? { schluessel, kw: v.kw, kraftstoff: v.kraftstoff, allrad: v.allrad, cabrio: v.cabrio, varianten: [] };
    // Gleicher Typschlüssel mehrfach (mehrere Handelsnamen): eine Variante, Bestände addiert, Namen verbunden.
    const gleich = m.varianten.find((x) => x.tsn === v.tsn);
    if (!gleich) m.varianten.push({ ...v });
    else {
      gleich.bestand += v.bestand;
      if (v.handelsname && !gleich.handelsname.split(' / ').includes(v.handelsname)) {
        gleich.handelsname = [gleich.handelsname, v.handelsname].filter(Boolean).join(' / ');
      }
    }
    jeSchluessel.set(schluessel, m);
  }
  const liste = [...jeSchluessel.values()];
  for (const m of liste) m.varianten.sort((a, b) => b.bestand - a.bestand || a.tsn.localeCompare(b.tsn));
  return liste.sort(
    (a, b) => (a.kw ?? Infinity) - (b.kw ?? Infinity) || Number(a.allrad) - Number(b.allrad) || Number(a.cabrio) - Number(b.cabrio) || a.kraftstoff.localeCompare(b.kraftstoff),
  );
}

/** Gruppen der Auswahl nach Kraftstoff, in fester Folge. */
export function nachKraftstoff(liste: readonly Motorisierung[]): Array<{ kraftstoff: string; titel: string; motorisierungen: Motorisierung[] }> {
  const gruppen = new Map<string, Motorisierung[]>();
  for (const m of liste) gruppen.set(m.kraftstoff, [...(gruppen.get(m.kraftstoff) ?? []), m]);
  const rang = (k: string) => {
    const i = KRAFTSTOFF_FOLGE.indexOf(k);
    return i < 0 ? KRAFTSTOFF_FOLGE.length : i;
  };
  return [...gruppen]
    .sort(([a], [b]) => rang(a) - rang(b))
    .map(([kraftstoff, motorisierungen]) => ({ kraftstoff, titel: KRAFTSTOFF_TEXT[kraftstoff] ?? kraftstoff, motorisierungen }));
}

/** Leistung als Text: „110 kW (150 PS)“, ohne Angabe „Leistung ohne Angabe“. */
export function leistungText(kw: number | null): string {
  return kw ? `${kw} kW (${psAusKw(kw)} PS)` : 'Leistung ohne Angabe';
}

/** Text einer Motorisierung für die Auswahl: „110 kW (150 PS) · Diesel · Allrad“. */
export function motorisierungText(m: Pick<Motorisierung, 'kw' | 'kraftstoff' | 'allrad' | 'cabrio'>): string {
  return [leistungText(m.kw), KRAFTSTOFF_TEXT[m.kraftstoff] ?? m.kraftstoff, m.allrad && 'Allrad', m.cabrio && 'Cabriolet'].filter(Boolean).join(' · ');
}

/**
 * Text für Anfrage, Mail und Vorgangsblatt: Motorisierung und, wenn gewählt, Typschlüssel mit Handelsname
 * („110 kW (150 PS), Diesel, Allrad, Typschlüssel AAB (Golf Variant)“).
 */
export function motorAngabe(m: Pick<Motorisierung, 'kw' | 'kraftstoff' | 'allrad' | 'cabrio'>, variante?: Pick<FahrzeugVariante, 'tsn' | 'handelsname'> | null): string {
  const teile = [motorisierungText(m).replace(/ · /g, ', ')];
  if (variante?.tsn) teile.push(`Typschlüssel ${variante.tsn}${variante.handelsname ? ` (${variante.handelsname})` : ''}`);
  return teile.join(', ');
}

/** Typschlüssel in der Schreibweise des KBA: drei Zeichen, Großbuchstaben, ohne Leer- und Trennzeichen. */
export function normTsn(text: string): string {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
}

/**
 * Typschlüssel aus einer Eingabe in der Form von Feld 2.2: genau drei Zeichen („AAB“) oder das ganze Feld mit
 * acht bis zehn Zeichen („AAB00123“, Leerzeichen und Trennstriche erlaubt). Sonst null, etwa bei Wörtern
 * wie „Diesel“.
 */
export function tsnAusEingabe(text: string): string | null {
  const kompakt = text.toUpperCase().replace(/[\s./-]+/g, '');
  return /^[A-Z0-9]{3}(?:[A-Z0-9]{5,7})?$/.test(kompakt) ? kompakt.slice(0, 3) : null;
}

/**
 * Filter der Auswahl: ein Typschlüssel (Feld 2.2, siehe `tsnAusEingabe`), eine Leistung in kW oder PS (Zahl,
 * ±1) oder Wörter aus Leistung, Kraftstoff und Handelsname. Leer: alle.
 */
export function filtereMotorisierungen(liste: readonly Motorisierung[], eingabe: string): Motorisierung[] {
  const text = eingabe.trim();
  if (!text) return [...liste];
  const zahl = /^\d{2,4}$/.test(text) ? Number(text) : null;
  const passtLeistung = (m: Motorisierung) => zahl !== null && m.kw !== null && (Math.abs(m.kw - zahl) <= 1 || Math.abs(psAusKw(m.kw) - zahl) <= 1);
  const tsn = tsnAusEingabe(text);
  if (tsn) {
    const jeTsn = new Map(
      liste
        .map((m) => ({ ...m, varianten: m.varianten.filter((v) => v.tsn === tsn) }))
        .filter((m) => m.varianten.length > 0)
        .map((m) => [m.schluessel, m]),
    );
    // Eine reine Zahl kann Leistung oder numerischer Typschlüssel sein („165“): beides, in der Folge der Liste.
    if (zahl !== null) return liste.flatMap((m) => jeTsn.get(m.schluessel) ?? (passtLeistung(m) ? [m] : []));
    if (jeTsn.size) return [...jeTsn.values()];
    // Mit Ziffern ist es eindeutig ein Typschlüssel, der in der Reihe fehlt.
    if (/\d/.test(text)) return [];
  }
  if (zahl !== null) return liste.filter(passtLeistung);
  const woerter = text.toLowerCase().split(/\s+/).filter(Boolean);
  return liste.filter((m) => {
    const inhalt = [motorisierungText(m), ...m.varianten.map((v) => v.handelsname)].join(' ').toLowerCase();
    return woerter.every((w) => inhalt.includes(w));
  });
}
