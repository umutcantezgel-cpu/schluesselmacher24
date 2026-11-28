import { ValidationError, type CollectionBeforeValidateHook, type FieldHook } from 'payload';

import { formatCents } from '../../lib/format';
import { variantenProbleme, type MerkmalEingabe, type VarianteEingabe } from '../../lib/varianten';

/* Varianten eines Standardartikels (Paket B28-SHOP-01): Prüfung beim Speichern und Angabe in der Liste. */

type Daten = Record<string, unknown> | undefined;

/** Wert aus den neuen Daten, sonst aus dem gespeicherten Stand (Teil-Updates ohne das Feld). */
function feld<T>(data: Daten, originalDoc: Daten, name: string): T | undefined {
  if (data && name in data) return data[name] as T;
  return originalDoc?.[name] as T | undefined;
}

/**
 * Prüft Merkmale und Variantenzeilen beim Speichern, auch bei Entwürfen: keine doppelte Kombination, jeder Wert
 * gehört zu seinem Merkmal, höchstens drei Merkmale. Beim Veröffentlichen brauchen lieferbare Varianten zudem
 * einen Preis über 0 €. Nur bei Standardartikeln und nur, wenn die Speicherung Varianten oder Merkmale berührt.
 */
export const variantenPruefen: CollectionBeforeValidateHook = ({ data, originalDoc, req, collection }) => {
  const neu = data as Daten;
  const alt = originalDoc as Daten;
  if (!neu || !('varianten' in neu || 'variantenMerkmale' in neu || 'typ' in neu || '_status' in neu)) return data;
  if (feld<string>(neu, alt, 'typ') !== 'standard') return data;
  const merkmale = feld<Array<MerkmalEingabe | null>>(neu, alt, 'variantenMerkmale');
  const zeilen = feld<Array<VarianteEingabe | null>>(neu, alt, 'varianten');
  const status = feld<string>(neu, alt, '_status');
  const probleme = variantenProbleme(merkmale, zeilen, { preisPflicht: status === 'published' });
  if (probleme.length === 0) return data;
  throw new ValidationError({
    collection: collection?.slug ?? 'produkte',
    req,
    errors: probleme.map((p) => ({ path: p.pfad, message: p.meldung, label: problemStelle(p.pfad) })),
  });
};

const FELD_NAMEN: Record<string, string> = { name: 'Name', werte: 'Werte', preis: 'Preis', verfuegbarkeit: 'Verfügbarkeit', wert1: 'Merkmal 1', wert2: 'Merkmal 2', wert3: 'Merkmal 3' };

/** Stelle eines Problems für die Sammelmeldung oben im Backend, etwa „Variante 2: Merkmal 1“. */
export function problemStelle(pfad: string): string {
  const [liste, zeile, feld] = pfad.split('.');
  const art = liste === 'variantenMerkmale' ? 'Merkmal' : 'Variante';
  if (zeile === undefined) return liste === 'variantenMerkmale' ? 'Merkmale' : 'Varianten';
  return `${art} ${Number(zeile) + 1}: ${FELD_NAMEN[feld] ?? feld}`;
}

/** Zeilen, wie die Liste sie liest. */
type ZeileGelesen = { preis?: number | null; verfuegbarkeit?: string | null } | null;

/** Angabe für die Liste „Artikel“: Zahl der Varianten und der niedrigste Preis, etwa „3 Varianten, ab 12,90 €“. */
export function variantenAngabe(zeilen: ZeileGelesen[] | null | undefined): string {
  const liste = (zeilen ?? []).filter(Boolean) as NonNullable<ZeileGelesen>[];
  if (liste.length === 0) return '';
  const preise = liste
    .map((z) => z.preis)
    .filter((preis): preis is number => typeof preis === 'number' && preis > 0)
    .map((preis) => Math.round(preis * 100));
  const zahl = liste.length === 1 ? '1 Variante' : `${liste.length} Varianten`;
  if (preise.length === 0) return zahl;
  const min = Math.min(...preise);
  const max = Math.max(...preise);
  return min === max ? `${zahl}, ${formatCents(min)}` : `${zahl}, ab ${formatCents(min)}`;
}

/** Nur Anzeige (virtuelles Feld): Angabe aus den Variantenzeilen des gelesenen Artikels. */
export const variantenAngabeFeld: FieldHook = ({ data, siblingData }) =>
  variantenAngabe(((siblingData ?? data) as { varianten?: ZeileGelesen[] } | undefined)?.varianten);
