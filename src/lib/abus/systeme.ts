import roh from '../../../content/abus-systeme.json';

/* ==========================================================================
   ABUS-Systeme im Werksprofil (A-202, Vorgabe des Inhabers vom 30.12.2026): Modelle, Maßraster, verkürzte Maße und
   die Zuordnung der Vorhängeschlösser. Eine Quelle für die Schließanlage (alle sieben Modelle, immer Anfrage) und die
   Sperrschließung (nur Magtec, Preise in `content/abus-magtec.json`).

   Feste Herstellerzuordnung ohne Pflege im Backend; geprüft in `systeme.test.ts`. Rein, im Browser und auf dem Server
   nutzbar, darum ohne zod.
   ========================================================================== */

export type AbusSerie = 'Vitess' | 'Bravus' | 'Magtec';
export type AbusModellId =
  | 'vitess-1000'
  | 'vitess-2000'
  | 'vitess-4000'
  | 'bravus-2000'
  | 'bravus-3000'
  | 'magtec-1500'
  | 'magtec-2500';
export type AbusSchlossId = '86ti45' | '480ti45' | 'v83';
/** In welchem Bereich wird das System gewählt? */
export type AbusRubrik = 'schliessanlage' | 'sperrschliessung';

export interface AbusModell {
  id: AbusModellId;
  /** „Bravus 2000“, ohne Marke. */
  name: string;
  serie: AbusSerie;
  /** Kürzel des Werksprofils, z. B. „B2L“. */
  kuerzel: string;
  /** Technischer Vergleich in Stichworten. */
  technik: string;
  /** Richtwert: Doppelzylinder 30/30 mm in einer neuen Schließanlage, brutto. Kein Verkaufspreis. */
  richtwertCents: number;
  /** Gibt es das Modell auch als Sperrschließung? */
  sperrschliessung: boolean;
}

export interface AbusSchloss {
  id: AbusSchlossId;
  name: string;
  /** Set mit Halbzylinder, komplettes Schloss oder nur der Einsatz. */
  art: 'set' | 'schloss' | 'einsatz';
  titel: string;
  /** Lieferumfang in einem Satz. */
  umfang: string;
  /** Kurzangabe im Schließplan, z. B. „30/10 mm im Set“. */
  bestellmass: string;
  masse: { label: string; wert: string }[];
  modelle: AbusModellId[];
}

interface AbusDaten {
  stand: string;
  modelle: AbusModell[];
  masseMm: number[];
  halbzylinderInnenMm: number;
  kurzmasse: { serien: AbusSerie[]; paare: [number, number][] };
  schloesser: AbusSchloss[];
}

const DATEN = roh as unknown as AbusDaten;

/** Die sieben Modelle in der Reihenfolge der Auswahl. */
export const ABUS_MODELLE: readonly AbusModell[] = DATEN.modelle;
/** Reguläre Maße je Seite für Doppel- und Knaufzylinder, beim Halbzylinder für die Schlüsselseite. */
export const ABUS_MASSE_MM: readonly number[] = DATEN.masseMm;
/** Feste zweite Seite des Halbzylinders. */
export const ABUS_HALB_INNEN_MM = DATEN.halbzylinderInnenMm;
export const ABUS_SCHLOESSER: readonly AbusSchloss[] = DATEN.schloesser;

/** Text an jeder Maßauswahl, Wortlaut des Inhabers (Seite 5 der Vorgabe). */
export const MESS_ANLEITUNG =
  'Messen Sie von der Mitte der Befestigungsschraube an der Türkante bis zur Außenfläche des Beschlags. '
  + 'Messen Sie beide Seiten getrennt. Tragen Sie zuerst das Außenmaß ein.';

/** Satz, sobald ein Vorhängeschloss oder Einsatz dabei ist, Wortlaut des Inhabers (Seite 21 der Vorgabe). */
export const SCHLOSS_ANGEBOT_SATZ =
  'Das Vorhängeschloss prüfen wir passend zu Ihrer Schließung. Sie erhalten von uns ein Angebot mit dem Gesamtpreis.';

export function abusModell(id: string | undefined): AbusModell | undefined {
  return ABUS_MODELLE.find((m) => m.id === id);
}

/** „ABUS Bravus 2000“. */
export function abusModellName(modell: Pick<AbusModell, 'name'>): string {
  return `ABUS ${modell.name}`;
}

export function abusSchloss(id: string | undefined): AbusSchloss | undefined {
  return ABUS_SCHLOESSER.find((s) => s.id === id);
}

/** Passt das Schloss zum Modell? In der Sperrschließung nur bei Modellen, die es dort gibt. */
export function schlossPasst(modellId: string | undefined, schlossId: string | undefined, rubrik: AbusRubrik): boolean {
  const modell = abusModell(modellId);
  const schloss = abusSchloss(schlossId);
  if (!modell || !schloss) return false;
  return (rubrik === 'schliessanlage' || modell.sperrschliessung) && schloss.modelle.includes(modell.id);
}

/** Angebotene Schlösser und Einsätze eines Modells; alles andere blendet die Auswahl aus. */
export function schloesserFuer(modellId: string | undefined, rubrik: AbusRubrik): AbusSchloss[] {
  return ABUS_SCHLOESSER.filter((s) => schlossPasst(modellId, s.id, rubrik));
}

/** Verkürzte Paare außen/innen, die für dieses Modell als Anfrage aufgenommen werden; bei Magtec keine. */
export function kurzmasseFuer(modellId: string | undefined): readonly (readonly [number, number])[] {
  const modell = abusModell(modellId);
  return modell && DATEN.kurzmasse.serien.includes(modell.serie) ? DATEN.kurzmasse.paare : [];
}
