import type { ArtikelVariante, StandardArticle } from '@/lib/types';

/* ==========================================================================
   BKS PZ88 Produktseite (Shopvorgabe der Inhaberin vom 10.12.2026, A-124): reine Auswahllogik.

   Drei Auswahlfelder in fester Reihenfolge: Zylindergröße, Schließart, Gefahrenfunktion. Gültig ist nur, was
   als Variante im Artikel steht (`content/festartikel.json` oder später das Backend); bei den 27er-Maßen gibt es
   deshalb nur „Ohne Gefahrenfunktion“. Preise kommen nur aus den Varianten, hier steht keine Zahl.
   Läuft im Browser und auf dem Server.
   ========================================================================== */

export type Pz88Artikel = Pick<StandardArticle, 'id' | 'name' | 'merkmale' | 'varianten' | 'maxQty' | 'shippingClass' | 'zusatzschluessel'>;

/** Gewählte Werte; `groesse` bleibt leer, bis der Mensch eine Größe wählt (kein stilles Vorbelegen des Maßes). */
export interface Pz88Wahl {
  groesse: string | null;
  schliessart: string;
  gefahr: string;
}

/** Index der drei Merkmale in den Varianten. */
const GROESSE = 0;
const SCHLIESSART = 1;
const GEFAHR = 2;

function werteVon(artikel: Pz88Artikel, index: number): string[] {
  return artikel.merkmale?.[index]?.werte ?? [];
}

/** Lieferbare Varianten mit Preis; nur sie sind wählbar. */
function wahlbar(artikel: Pz88Artikel): ArtikelVariante[] {
  return (artikel.varianten ?? []).filter((v) => (v.availability ?? 'lieferbar') === 'lieferbar' && v.priceCents > 0);
}

/** Größen in der gepflegten Reihenfolge, nur solche mit mindestens einer wählbaren Variante. */
export function groessen(artikel: Pz88Artikel): string[] {
  const vorhanden = new Set(wahlbar(artikel).map((v) => v.werte[GROESSE]));
  return werteVon(artikel, GROESSE).filter((g) => vorhanden.has(g));
}

export function schliessarten(artikel: Pz88Artikel): string[] {
  return werteVon(artikel, SCHLIESSART);
}

export function gefahrenfunktionen(artikel: Pz88Artikel): string[] {
  return werteVon(artikel, GEFAHR);
}

/** Gefahrenfunktionen, die es zur Größe und Schließart gibt (bei 27er-Maßen nur „Ohne“). */
export function gefahrFuer(artikel: Pz88Artikel, groesse: string | null, schliessart: string): string[] {
  if (!groesse) return gefahrenfunktionen(artikel);
  const da = new Set(
    wahlbar(artikel)
      .filter((v) => v.werte[GROESSE] === groesse && v.werte[SCHLIESSART] === schliessart)
      .map((v) => v.werte[GEFAHR]),
  );
  return gefahrenfunktionen(artikel).filter((g) => da.has(g));
}

/** Startwahl: keine Größe, erste Schließart, erste Gefahrenfunktion (laut Daten „Verschiedenschließend“, „Ohne“). */
export function startWahl(artikel: Pz88Artikel): Pz88Wahl {
  return { groesse: null, schliessart: schliessarten(artikel)[0] ?? '', gefahr: gefahrenfunktionen(artikel)[0] ?? '' };
}

/**
 * Macht eine Wahl gültig: unbekannte Werte fallen auf den Start zurück, eine Gefahrenfunktion, die es zur
 * Größe nicht gibt, auf die erste mögliche. `angepasst` sagt, ob die Gefahrenfunktion umgestellt wurde.
 */
export function gueltigeWahl(artikel: Pz88Artikel, wahl: Pz88Wahl): { wahl: Pz88Wahl; angepasst: boolean } {
  const start = startWahl(artikel);
  const groesse = wahl.groesse && groessen(artikel).includes(wahl.groesse) ? wahl.groesse : null;
  const schliessart = schliessarten(artikel).includes(wahl.schliessart) ? wahl.schliessart : start.schliessart;
  const moeglich = gefahrFuer(artikel, groesse, schliessart);
  const gewuenscht = gefahrenfunktionen(artikel).includes(wahl.gefahr) ? wahl.gefahr : start.gefahr;
  const gefahr = moeglich.includes(gewuenscht) ? gewuenscht : (moeglich[0] ?? gewuenscht);
  return { wahl: { groesse, schliessart, gefahr }, angepasst: gefahr !== gewuenscht };
}

/** Variante zur vollständigen Wahl; ohne Größe oder ohne Treffer `undefined`. */
export function varianteZurWahl(artikel: Pz88Artikel, wahl: Pz88Wahl): ArtikelVariante | undefined {
  if (!wahl.groesse) return undefined;
  return wahlbar(artikel).find(
    (v) => v.werte[GROESSE] === wahl.groesse && v.werte[SCHLIESSART] === wahl.schliessart && v.werte[GEFAHR] === wahl.gefahr,
  );
}

/** Kleinster Preis aller wählbaren Varianten (für „ab …“), sonst `null`. */
export function abPreisCents(artikel: Pz88Artikel): number | null {
  const preise = wahlbar(artikel).map((v) => v.priceCents);
  return preise.length ? Math.min(...preise) : null;
}

/** Kleinster Preis zur Schließart und Gefahrenfunktion, solange keine Größe gewählt ist. */
export function abPreisFuerWahl(artikel: Pz88Artikel, wahl: Pick<Pz88Wahl, 'schliessart' | 'gefahr'>): number | null {
  const preise = wahlbar(artikel)
    .filter((v) => v.werte[SCHLIESSART] === wahl.schliessart && v.werte[GEFAHR] === wahl.gefahr)
    .map((v) => v.priceCents);
  return preise.length ? Math.min(...preise) : null;
}

/** Eine Zeile der Preistabelle: je Größe der Preis jeder Kombination aus Schließart und Gefahrenfunktion. */
export interface PreisZeile {
  groesse: string;
  /** Schlüssel `${schliessart}\u0000${gefahr}` → Preis in Cent; fehlt = nicht angeboten. */
  preise: Record<string, number>;
}

export function preisSchluessel(schliessart: string, gefahr: string): string {
  return `${schliessart}\u0000${gefahr}`;
}

/** Alle Größen mit ihren Preisen, für die offene Preistabelle auf der Seite. */
export function preisTabelle(artikel: Pz88Artikel): PreisZeile[] {
  const varianten = wahlbar(artikel);
  return groessen(artikel).map((groesse) => {
    const preise: Record<string, number> = {};
    for (const v of varianten) {
      if (v.werte[GROESSE] === groesse) preise[preisSchluessel(v.werte[SCHLIESSART], v.werte[GEFAHR])] = v.priceCents;
    }
    return { groesse, preise };
  });
}

/** „31/40 mm (71 mm gesamt)“ → „31/40“; sonst der Text unverändert. */
export function kurzmass(groesse: string): string {
  return /^(\d+\/\d+)\s*mm/.exec(groesse)?.[1] ?? groesse;
}

/** Hat eine Größe ein 27-mm-Maß? Nur zur Erklärung; welche Kombination es gibt, sagen allein die Varianten. */
export function hat27er(groesse: string | null): boolean {
  return Boolean(groesse) && /(^|\/)27(\/|\s|$)/.test(kurzmass(groesse ?? ''));
}

/* ---------- Wahl in der Adresse (Link teilen, Neuladen) -------------------- */

/** Wahl als Suchparameter: `?groesse=31-40&schliessart=2&gefahr=1` (Indizes ab 1 in der gepflegten Reihenfolge). */
export function wahlAlsParameter(artikel: Pz88Artikel, wahl: Pz88Wahl): URLSearchParams {
  const p = new URLSearchParams();
  if (wahl.groesse) p.set('groesse', kurzmass(wahl.groesse).replace('/', '-'));
  const sa = schliessarten(artikel).indexOf(wahl.schliessart);
  const gf = gefahrenfunktionen(artikel).indexOf(wahl.gefahr);
  if (sa > 0) p.set('schliessart', String(sa + 1));
  if (gf > 0) p.set('gefahr', String(gf + 1));
  return p;
}

/** Liest die Wahl aus Suchparametern; Unbekanntes fällt still auf den Start zurück. */
export function wahlAusParametern(artikel: Pz88Artikel, p: Pick<URLSearchParams, 'get'>): Pz88Wahl {
  const start = startWahl(artikel);
  const roh = p.get('groesse') ?? '';
  const mass = /^\d{2}-\d{2}$/.test(roh) ? roh.replace('-', '/') : null;
  const groesse = mass ? (groessen(artikel).find((g) => kurzmass(g) === mass) ?? null) : null;
  const index = (wert: string | null, liste: string[], rueckfall: string) => {
    const n = Number(wert);
    return Number.isInteger(n) && n >= 1 && n <= liste.length ? liste[n - 1] : rueckfall;
  };
  const schliessart = index(p.get('schliessart'), schliessarten(artikel), start.schliessart);
  const gefahr = index(p.get('gefahr'), gefahrenfunktionen(artikel), start.gefahr);
  return gueltigeWahl(artikel, { groesse, schliessart, gefahr }).wahl;
}
