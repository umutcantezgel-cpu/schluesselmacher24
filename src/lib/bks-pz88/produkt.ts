import type { ArtikelVariante, StandardArticle } from '@/lib/types';

/* ==========================================================================
   BKS PZ88 Produktseite (Shopvorgabe der Inhaberin vom 10.12.2026, A-124): reine Auswahllogik.

   Drei Auswahlfelder in fester Reihenfolge: Zylindergröße, Schließart, Gefahrenfunktion. Die Vorgabe vom 30.12.2026
   (Seite 19) nennt wieder alle 29 Größen und 104 Preise und löst REQ-23 („nur mit Gefahrenfunktion“) ab. Gültig ist
   nur, was als Variante im Artikel steht (`content/festartikel.json` oder später das Backend); bei den 27er-Maßen gibt
   es deshalb nur „Ohne Gefahrenfunktion“. Preise kommen nur aus den Varianten, hier steht keine Zahl.
   Läuft im Browser und auf dem Server.
   ========================================================================== */

export type Pz88Artikel = Pick<StandardArticle, 'id' | 'name' | 'merkmale' | 'varianten' | 'maxQty' | 'shippingClass' | 'zusatzschluessel'>;

/** Gewählte Werte; `groesse` bleibt leer, bis der Mensch eine Größe wählt (kein stilles Vorbelegen des Maßes). */
export interface Pz88Wahl {
  groesse: string | null;
  schliessart: string;
  gefahr: string;
}

/** Ausführung mit Not- und Gefahrenfunktion; so heißt der Wert des dritten Merkmals in den Daten. */
export const PZ88_GEFAHRENFUNKTION = 'Mit beidseitiger Gefahrenfunktion';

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

/** Gefahrenfunktionen, die es zur Größe und Schließart gibt (bei 27er-Maßen nur „Ohne“); nur sie stehen zur Wahl. */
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
 * Macht eine Wahl gültig: Unbekannte Werte fallen auf den Start zurück, eine Gefahrenfunktion, die es zur Größe nicht
 * gibt, auf die erste mögliche. Ob dabei etwas umgestellt wurde, sagt der Vergleich mit der gewünschten Wahl.
 */
export function gueltigeWahl(artikel: Pz88Artikel, wahl: Pz88Wahl): Pz88Wahl {
  const start = startWahl(artikel);
  const groesse = wahl.groesse && groessen(artikel).includes(wahl.groesse) ? wahl.groesse : null;
  const schliessart = schliessarten(artikel).includes(wahl.schliessart) ? wahl.schliessart : start.schliessart;
  const gewuenscht = gefahrenfunktionen(artikel).includes(wahl.gefahr) ? wahl.gefahr : start.gefahr;
  const moeglich = gefahrFuer(artikel, groesse, schliessart);
  return { groesse, schliessart, gefahr: moeglich.includes(gewuenscht) ? gewuenscht : (moeglich[0] ?? gewuenscht) };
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
  /** `preisSchluessel()` → Preis in Cent; fehlt = nicht angeboten. */
  preise: Record<string, number | undefined>;
}

/** „Gleichschließend, Ohne Gefahrenfunktion“: Kennung und zugleich lesbarer Name einer Preisspalte. */
export function preisSchluessel(schliessart: string, gefahr: string): string {
  return `${schliessart}, ${gefahr}`;
}

/** Alle Größen mit ihren Preisen, für die offene Preistabelle auf der Seite. */
export function preisTabelle(artikel: Pz88Artikel): PreisZeile[] {
  const varianten = wahlbar(artikel);
  return groessen(artikel).map((groesse) => ({
    groesse,
    preise: Object.fromEntries(
      varianten
        .filter((v) => v.werte[GROESSE] === groesse)
        .map((v) => [preisSchluessel(v.werte[SCHLIESSART], v.werte[GEFAHR]), v.priceCents]),
    ),
  }));
}

/** „31/40 mm (71 mm gesamt)“ → „31/40“; sonst der Text unverändert. */
export function kurzmass(groesse: string): string {
  return /^(\d+\/\d+)\s*mm/.exec(groesse)?.[1] ?? groesse;
}

/* ---------- Wahl in der Adresse (Link teilen, Neuladen) -------------------- */

/** Hat eine Größe eine Seite mit 27 mm? Nur zur Erklärung; welche Kombination es gibt, sagen allein die Varianten. */
export function hat27er(groesse: string | null): boolean {
  return groesse !== null && kurzmass(groesse).split('/').includes('27');
}

/** Wahl als Suchparameter: `?groesse=31-40&schliessart=2&gefahr=2` (Index ab 1 in der gepflegten Reihenfolge). */
export function wahlAlsParameter(artikel: Pz88Artikel, wahl: Pz88Wahl): URLSearchParams {
  const p = new URLSearchParams();
  if (wahl.groesse) p.set('groesse', kurzmass(wahl.groesse).replace('/', '-'));
  const sa = schliessarten(artikel).indexOf(wahl.schliessart);
  if (sa > 0) p.set('schliessart', String(sa + 1));
  const gf = gefahrenfunktionen(artikel).indexOf(wahl.gefahr);
  if (gf > 0) p.set('gefahr', String(gf + 1));
  return p;
}

/** Liest die Wahl aus Suchparametern; Unbekanntes fällt still auf den Start zurück. */
export function wahlAusParametern(artikel: Pz88Artikel, p: Pick<URLSearchParams, 'get'>): Pz88Wahl {
  const roh = p.get('groesse') ?? '';
  const mass = /^\d{2}-\d{2}$/.test(roh) ? roh.replace('-', '/') : null;
  const nach = (name: string, liste: string[]) => {
    const nummer = Number(p.get(name));
    return (Number.isInteger(nummer) ? liste[nummer - 1] : undefined) ?? '';
  };
  return gueltigeWahl(artikel, {
    groesse: mass ? (groessen(artikel).find((g) => kurzmass(g) === mass) ?? null) : null,
    schliessart: nach('schliessart', schliessarten(artikel)),
    gefahr: nach('gefahr', gefahrenfunktionen(artikel)),
  });
}

/* ---------- Zuletzt gewählte Ausführung im Browser (REQ-35) ----------------- */

/** Eintrag im lokalen Speicher. Der Abgleich über das Kundenkonto folgt mit REQ-56. */
export const PZ88_SPEICHER = 'sm24:pz88-kauf';

/** Alles, was der Kaufbereich merkt: Wahl, Zusatzschlüssel je Zylinder und Stückzahl. */
export interface Pz88Stand {
  wahl: Pz88Wahl;
  zusatz: number;
  menge: number;
}

export function startStand(artikel: Pz88Artikel): Pz88Stand {
  return { wahl: startWahl(artikel), zusatz: 0, menge: 1 };
}

/** Ganze Zahl im Rahmen, sonst der Ersatzwert. */
function ganzzahl(wert: unknown, min: number, max: number, ersatz: number): number {
  return typeof wert === 'number' && Number.isInteger(wert) && wert >= min && wert <= max ? wert : ersatz;
}

/**
 * Liest den gemerkten Stand; kaputte oder nicht mehr angebotene Angaben ergeben `null` oder den Startwert. Stände aus
 * der Zeit, als es den Zylinder nur mit Gefahrenfunktion gab, nennen keine: Sie behalten sie, statt still zu wechseln.
 */
export function standAusSpeicher(artikel: Pz88Artikel, roh: string | null): Pz88Stand | null {
  if (!roh) return null;
  let daten: unknown;
  try {
    daten = JSON.parse(roh);
  } catch {
    return null;
  }
  if (typeof daten !== 'object' || daten === null) return null;
  const { groesse, schliessart, gefahr = PZ88_GEFAHRENFUNKTION, zusatz, menge } = daten as Record<string, unknown>;
  return {
    wahl: gueltigeWahl(artikel, {
      groesse: typeof groesse === 'string' ? groesse : null,
      schliessart: typeof schliessart === 'string' ? schliessart : '',
      gefahr: typeof gefahr === 'string' ? gefahr : '',
    }),
    zusatz: ganzzahl(zusatz, 0, artikel.zusatzschluessel?.max ?? 0, 0),
    menge: ganzzahl(menge, 1, artikel.maxQty, 1),
  };
}

export function standAlsText({ wahl, zusatz, menge }: Pz88Stand): string {
  return JSON.stringify({ ...wahl, zusatz, menge });
}

/** Weicht der Stand vom Start ab? Nur dann nennt die Seite, dass sie ihn wiederhergestellt hat. */
export function istStartStand(artikel: Pz88Artikel, stand: Pz88Stand): boolean {
  return standAlsText(stand) === standAlsText(startStand(artikel));
}
