import { validateCylinderDraft } from './cylinder-rules';
import type { AbusMagtecDaten } from './abus-magtec/typen';
import type { BksPz88Daten } from './bks-pz88/typen';
import { verfuegbarkeitVon } from './data/shop';
import type { CartItem, CodeLine, CylinderCatalog, StandardArticle } from './types';
import { standardPositionPruefen } from './varianten';
import { kartenAntwortFehlt } from './wege/nachweis';
import { anfrageNoetig, bestellungProblem, preisSperre } from './zylindersystem/kern';

/*
 * Welche Positionen im Korb sich so nicht bestellen lassen: eine Prüfung für Warenkorb und Kasse. Die Schublade führt
 * direkt zur Kasse; dort steht die Meldung deshalb vor dem Ausfüllen. Maßgeblich bleibt der Server (submitOrder).
 */

export interface KorbStammdaten {
  codeLines: CodeLine[];
  standardArticles: StandardArticle[];
  catalog: CylinderCatalog;
  pz88: BksPz88Daten;
  /** Ohne Daten ist eine Position ABUS Magtec nicht bestellbar. */
  magtec?: AbusMagtecDaten;
}

/** Position eines Zylindersystems ohne Daten (etwa ohne Preisraster): nicht bestellbar. */
const SYSTEM_FEHLT = 'Die Angaben zu diesem System sind gerade nicht verfügbar.';

/** Grund, warum sich eine Zusammenstellung so nicht bestellen lässt (Regeln der Kasse), sonst `null`. */
export function zusammenstellungProblem(
  item: Extract<CartItem, { kind: 'zylinder-schliessung' | 'bks-pz88' | 'abus-magtec' }>,
  { catalog, pz88, magtec }: Pick<KorbStammdaten, 'catalog' | 'pz88' | 'magtec'>,
): string | null {
  // Ein älterer Korb kann 27 mm mit Gefahrenfunktion tragen (REQ-23).
  if (item.kind === 'zylinder-schliessung') return validateCylinderDraft(item.draft, catalog);
  // Gesperrt ist auch ein System, dessen Preise die Inhaberin noch nicht freigegeben hat (ABUS Magtec).
  const daten = item.kind === 'bks-pz88' ? pz88 : magtec;
  if (!daten) return SYSTEM_FEHLT;
  return preisSperre(daten) ?? bestellungProblem(daten, item.bestellung) ?? anfrageNoetig(daten, item.bestellung);
}

/**
 * `kartenantwort`: Der Schlüssel ist bestellbar, nur die Antwort zur Sicherungskarte fehlt noch (REQ-18, E-06).
 * `nicht-bestellbar`: Artikel, Variante oder Zusammenstellung gibt es so nicht (mehr). `null`: alles in Ordnung.
 */
export type KorbSperre = 'kartenantwort' | 'nicht-bestellbar' | null;

export function korbSperre(item: CartItem, daten: KorbStammdaten): KorbSperre {
  if (item.kind === 'code-schluessel') {
    const line = daten.codeLines.find((l) => l.id === item.codeLineId);
    if (!line?.active || verfuegbarkeitVon(line) !== 'lieferbar') return 'nicht-bestellbar';
    return kartenAntwortFehlt(item, line) ? 'kartenantwort' : null;
  }
  if (item.kind === 'standard') {
    const article = daten.standardArticles.find((a) => a.id === item.productId);
    const bestellbar =
      article
      && !article.example
      && verfuegbarkeitVon(article) === 'lieferbar'
      && standardPositionPruefen(article, item.variantId, item.zusatzschluessel).ok;
    return bestellbar ? null : 'nicht-bestellbar';
  }
  return zusammenstellungProblem(item, daten) === null ? null : 'nicht-bestellbar';
}
