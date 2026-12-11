import { systemerklaerungen as standardtexte } from './defaults/systemerklaerungen';

/* ==========================================================================
   Erklärtexte zu Schließsystemen und Zutrittsbausteinen (Paket FA-INHALT-06).

   Die Texte der Systeme auf /schliessanlagen und der Bausteine auf /elektronische-zutrittsloesungen
   pflegt der Betrieb im Global „Erklärtexte Schließanlagen und Zutritt“ (Gruppe Inhalte); ohne
   Datenbank stehen sie in content/systemerklaerungen.json. Startwert und Rückfall ist der Wortlaut aus
   `defaults/systemerklaerungen.ts`.

   Regel je Feld: Ein gepflegter, nicht leerer Text ersetzt den Standardtext; leer oder nur Leerzeichen
   heißt Standardtext. Leere Stichpunkte fallen weg, eine ganz leere Liste heißt Standardliste. Eine
   unbekannte Kennung fällt weg, bei einer doppelten gilt der erste Eintrag, ein fehlender Eintrag hat
   die Standardtexte.

   Kennung, Kürzel, Zeichnung, Symbol und Reihenfolge bleiben im Code: Sie hängen an den Zeichnungen
   und am Konfigurator. Ohne Payload- und Serverbezug: Global (Auswahl, Speicherprüfung), Datenschicht,
   Seed und Seiten nutzen dieselben Funktionen.
   ========================================================================== */

/** Schließsysteme in der Reihenfolge der Seite; dieselben Kennungen wie `LOCK_SYSTEMS`. */
export const SCHLIESSSYSTEM_KENNUNGEN = ['gleichschliessung', 'z', 'hs', 'ghs', 'erweiterbar'] as const;
export type SchliesssystemKennung = (typeof SCHLIESSSYSTEM_KENNUNGEN)[number];

/** Bausteine der elektronischen Zutrittslösung in der Reihenfolge der Seite. */
export const ZUTRITTSBAUSTEIN_KENNUNGEN = [
  'rfid',
  'smartphone',
  'pin',
  'digitale-zylinder',
  'beschlaege',
  'zeitlich-begrenzt',
  'benutzerverwaltung',
  'zeitprofile',
  'sperren',
  'protokoll',
  'kombination',
] as const;
export type ZutrittsbausteinKennung = (typeof ZUTRITTSBAUSTEIN_KENNUNGEN)[number];

/** Pflegbare Texte eines Schließsystems (Namen wie in `LockSystemEntry`). */
export interface SchliesssystemText {
  id: SchliesssystemKennung;
  /** Langform des Namens; die Abkürzung ergänzt die Seite aus dem Code. */
  label: string;
  explanation: string;
  suitableFor: string;
  /** Spalte „Wer öffnet was“ der Vergleichstabelle. */
  opensWhat: string;
  typicalFor: string;
  expandable: string;
  /** Titel und Text hinter dem Info-Symbol; die Zeichnung dazu bleibt im Code. */
  info: { title: string; body: string };
  bullets: string[];
}

/** Pflegbare Texte eines Zutrittsbausteins. */
export interface ZutrittsbausteinText {
  id: ZutrittsbausteinKennung;
  title: string;
  body: string;
  points: string[];
}

/** Alle Erklärtexte, wie die Seiten sie lesen. */
export interface Erklaertexte {
  schliesssysteme: SchliesssystemText[];
  zutrittsbausteine: ZutrittsbausteinText[];
}

/* ---------- Gepflegt oder Standard --------------------------------------- */

type Roh = Record<string, unknown>;

const istObjekt = (wert: unknown): wert is Roh => typeof wert === 'object' && wert !== null && !Array.isArray(wert);

/** Gepflegter Text oder Standardtext: leer oder nur Leerzeichen heißt Standardtext. */
export function textOderStandard(gepflegt: unknown, standard: string): string {
  return typeof gepflegt === 'string' && gepflegt.trim() ? gepflegt.trim() : standard;
}

/** Stichpunkte als Text oder als Zeile `{ text }`: leere fallen weg, eine ganz leere Liste heißt Standardliste. */
export function stichpunkteOderStandard(gepflegt: unknown, standard: readonly string[]): string[] {
  const punkte = (Array.isArray(gepflegt) ? gepflegt : [])
    .map((punkt) => (typeof punkt === 'string' ? punkt : istObjekt(punkt) && typeof punkt.text === 'string' ? punkt.text : ''))
    .map((punkt) => punkt.trim())
    .filter(Boolean);
  return punkte.length ? punkte : [...standard];
}

/** Einträge einer Liste nach Kennung; unbekannte Kennungen fallen weg, bei doppelten gilt der erste. */
function nachKennung(liste: unknown, kennungen: readonly string[]): Map<string, Roh> {
  const treffer = new Map<string, Roh>();
  for (const eintrag of Array.isArray(liste) ? liste : []) {
    if (!istObjekt(eintrag) || typeof eintrag.id !== 'string') continue;
    if (!kennungen.includes(eintrag.id) || treffer.has(eintrag.id)) continue;
    treffer.set(eintrag.id, eintrag);
  }
  return treffer;
}

/**
 * Erklärtexte aus gepflegten Daten (Global oder content/systemerklaerungen.json, auch unvollständig oder
 * leer), Feld für Feld mit dem Standardtext ergänzt. Ergebnis: jedes System und jeder Baustein genau
 * einmal, in der Reihenfolge des Codes.
 */
export function erklaertexteMitStandard(roh: unknown): Erklaertexte {
  const start = standardtexte();
  const daten = istObjekt(roh) ? roh : {};
  const systeme = nachKennung(daten.schliesssysteme, SCHLIESSSYSTEM_KENNUNGEN);
  const bausteine = nachKennung(daten.zutrittsbausteine, ZUTRITTSBAUSTEIN_KENNUNGEN);
  return {
    schliesssysteme: start.schliesssysteme.map((s) => {
      const g = systeme.get(s.id) ?? {};
      const info = istObjekt(g.info) ? g.info : {};
      return {
        id: s.id,
        label: textOderStandard(g.label, s.label),
        explanation: textOderStandard(g.explanation, s.explanation),
        suitableFor: textOderStandard(g.suitableFor, s.suitableFor),
        opensWhat: textOderStandard(g.opensWhat, s.opensWhat),
        typicalFor: textOderStandard(g.typicalFor, s.typicalFor),
        expandable: textOderStandard(g.expandable, s.expandable),
        info: { title: textOderStandard(info.title, s.info.title), body: textOderStandard(info.body, s.info.body) },
        bullets: stichpunkteOderStandard(g.bullets, s.bullets),
      };
    }),
    zutrittsbausteine: start.zutrittsbausteine.map((b) => {
      const g = bausteine.get(b.id) ?? {};
      return {
        id: b.id,
        title: textOderStandard(g.title, b.title),
        body: textOderStandard(g.body, b.body),
        points: stichpunkteOderStandard(g.points, b.points),
      };
    }),
  };
}

/**
 * Feste Teile aus dem Code und Texte zusammensetzen, in der Reihenfolge der Kennungen. Fehlt ein Text,
 * gilt der Standardtext; so steht jeder Text nur an einer Stelle.
 */
export function mitTexten<K extends string, T, X extends { id: K }>(
  kennungen: readonly K[],
  teile: Record<K, T>,
  texte: readonly X[],
  standard: readonly X[],
): Array<T & X> {
  return kennungen.map((id) => {
    const text = texte.find((t) => t.id === id) ?? standard.find((t) => t.id === id);
    if (!text) throw new Error(`Erklärtext „${id}“ fehlt im Standard.`);
    return { ...teile[id], ...text };
  });
}

/* ---------- Global im Admin (Payload) ------------------------------------ */

type Zeilentext = string | null | undefined;
type Stichpunktzeilen = Array<{ id?: string | null; text?: Zeilentext }> | null | undefined;

/** Zeile der Liste „Schließsysteme“ im Global. */
export interface SchliesssystemZeile {
  id?: string | null;
  kennung?: string | null;
  name?: Zeilentext;
  erklaerung?: Zeilentext;
  geeignetFuer?: Zeilentext;
  wasOeffnetWas?: Zeilentext;
  typischFuer?: Zeilentext;
  erweiterbar?: Zeilentext;
  infoTitel?: Zeilentext;
  infoText?: Zeilentext;
  stichpunkte?: Stichpunktzeilen;
}

/** Zeile der Liste „Zutrittsbausteine“ im Global. */
export interface ZutrittsbausteinZeile {
  id?: string | null;
  kennung?: string | null;
  titel?: Zeilentext;
  text?: Zeilentext;
  stichpunkte?: Stichpunktzeilen;
}

/** Das Global, soweit die Seiten es lesen. */
export interface SystemerklaerungenDoc {
  schliesssysteme?: SchliesssystemZeile[] | null;
  zutrittsbausteine?: ZutrittsbausteinZeile[] | null;
}

/** Textfelder je Liste des Globals (Seed-Abgleich, Tests). */
export const SCHLIESSSYSTEM_FELDER = [
  'name',
  'erklaerung',
  'geeignetFuer',
  'wasOeffnetWas',
  'typischFuer',
  'erweiterbar',
  'infoTitel',
  'infoText',
  'stichpunkte',
] as const satisfies ReadonlyArray<keyof SchliesssystemZeile>;
export const ZUTRITTSBAUSTEIN_FELDER = ['titel', 'text', 'stichpunkte'] as const satisfies ReadonlyArray<keyof ZutrittsbausteinZeile>;

const punkteAusZeilen = (zeilen: Stichpunktzeilen) => (zeilen ?? []).map((zeile) => zeile?.text);

/** Erklärtexte aus dem Global; leere Felder und fehlende Zeilen haben die Standardtexte. */
export function erklaertexteAusGlobal(doc: SystemerklaerungenDoc | null | undefined): Erklaertexte {
  return erklaertexteMitStandard({
    schliesssysteme: (doc?.schliesssysteme ?? []).map((z) => ({
      id: z.kennung,
      label: z.name,
      explanation: z.erklaerung,
      suitableFor: z.geeignetFuer,
      opensWhat: z.wasOeffnetWas,
      typicalFor: z.typischFuer,
      expandable: z.erweiterbar,
      info: { title: z.infoTitel, body: z.infoText },
      bullets: punkteAusZeilen(z.stichpunkte),
    })),
    zutrittsbausteine: (doc?.zutrittsbausteine ?? []).map((z) => ({
      id: z.kennung,
      title: z.titel,
      body: z.text,
      points: punkteAusZeilen(z.stichpunkte),
    })),
  });
}

type Gefuellt<Z, K> = { [F in Exclude<keyof Z, 'id' | 'kennung' | 'stichpunkte'>]-?: string } & {
  kennung: K;
  stichpunkte: Array<{ text: string }>;
};

/** Zeilen des Globals mit allen Texten, wie der Seed sie anlegt. */
export interface ErklaertexteZeilen {
  schliesssysteme: Array<Gefuellt<SchliesssystemZeile, SchliesssystemKennung>>;
  zutrittsbausteine: Array<Gefuellt<ZutrittsbausteinZeile, ZutrittsbausteinKennung>>;
}

/** Startwert des Globals (Seed): jede Zeile mit Kennung und allen Texten. */
export function erklaertexteZuPayload(texte: Erklaertexte): ErklaertexteZeilen {
  return {
    schliesssysteme: texte.schliesssysteme.map((s) => ({
      kennung: s.id,
      name: s.label,
      erklaerung: s.explanation,
      geeignetFuer: s.suitableFor,
      wasOeffnetWas: s.opensWhat,
      typischFuer: s.typicalFor,
      erweiterbar: s.expandable,
      infoTitel: s.info.title,
      infoText: s.info.body,
      stichpunkte: s.bullets.map((text) => ({ text })),
    })),
    zutrittsbausteine: texte.zutrittsbausteine.map((b) => ({
      kennung: b.id,
      titel: b.title,
      text: b.body,
      stichpunkte: b.points.map((text) => ({ text })),
    })),
  };
}

/** Kennungen, die in den Zeilen mehr als einmal vorkommen (Speicherprüfung im Admin). */
export function doppelteKennungen(zeilen: unknown): string[] {
  const gesehen = new Set<string>();
  const doppelt = new Set<string>();
  for (const zeile of Array.isArray(zeilen) ? zeilen : []) {
    const kennung = istObjekt(zeile) ? zeile.kennung : undefined;
    if (typeof kennung !== 'string' || !kennung) continue;
    if (gesehen.has(kennung)) doppelt.add(kennung);
    gesehen.add(kennung);
  }
  return [...doppelt];
}
