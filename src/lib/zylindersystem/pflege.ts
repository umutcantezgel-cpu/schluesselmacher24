import { ausfuehrungsName } from './kern';
import type { SystemAusfuehrung, SystemModell, SystemRegeln, ZylinderSystemDaten } from './typen';

/* ==========================================================================
   Zylindersysteme im Admin pflegen (Paket B28-PZ88-02): Übersetzung zwischen dem Payload-Global
   „Zylindersysteme (PZ 88, Magtec)“ und den Daten eines Systems, dazu die Speicherprüfung im Klartext.

   Das Global trägt je System genau die Regelwerte, die die Inhaberin pflegt: Grundpreise je Bauform,
   Aufpreis Gefahrenfunktion, Zuschlag je Stufe und Seite, Schlüssel enthalten, Preis je weiterem Schlüssel,
   Schlüssel mindestens und höchstens, den Preisstand, bei Magtec den Schalter „Preise bestätigt“, den
   Aufpreis Freilaufkupplung, die Grundpreise des Modells 2500 und den Einzelschlüssel bei Nachbestellung,
   dazu je Ausführung „angeboten“ und die wählbaren Maße. Beträge stehen
   dort in Euro wie im übrigen Admin, Maße als Text („27, 31, 35“).

   Texte, Kennungen, Herstellertypen, Kürzel, die Stufenrechnung (Grundmaß, Stufe, erste Stufe) und der
   Bezug der Schlüsselzahlen bleiben im Startbestand (`content/*.json`): Sie beschreiben, was die Preise
   bedeuten, und ändern sich nur mit dem Code. Eine Ausführung ohne Haken „angeboten“ fällt aus den Daten;
   alles Übrige rechnet der Fachkern wie bisher. Eigene Zahlen kommen hier nicht hinzu (G9).
   Rein, ohne Laufzeitbezug zu Payload: Global, Datenschicht, Seed und Tests nutzen dieselben Funktionen.
   ========================================================================== */

/** Eine Ausführung im Global: feste Kennung, Bezeichnung zum Lesen, Haken „angeboten“, Maße als Text. */
export interface PflegeAusfuehrung {
  id?: string | null;
  kennung?: string | null;
  bezeichnung?: string | null;
  angeboten?: boolean | null;
  aussenMm?: string | null;
  innenMm?: string | null;
}

/** Ein System im Global, Beträge in Euro. Felder, die ein System nicht führt, fehlen. */
export interface SystemPflege {
  preiseBestaetigt?: boolean | null;
  preisstand?: string | null;
  doppelzylinder?: number | null;
  knaufzylinder?: number | null;
  halbzylinder?: number | null;
  gefahrenfunktionAufpreis?: number | null;
  freilaufAufpreis?: number | null;
  magtec2500Doppelzylinder?: number | null;
  magtec2500Knaufzylinder?: number | null;
  magtec2500Halbzylinder?: number | null;
  verlaengerungJeStufeUndSeite?: number | null;
  schluesselInklusive?: number | null;
  schluesselPreis?: number | null;
  schluesselMin?: number | null;
  schluesselMax?: number | null;
  nachbestellungSchluessel?: number | null;
  ausfuehrungen?: PflegeAusfuehrung[] | null;
}

/** Daten eines Systems, wie Startbestand und Prüfung sie kennen (Magtec mit Preis der Nachbestellung). */
export type PflegeDaten = ZylinderSystemDaten & { nachbestellungSchluesselCents?: number };

/** Meldung der Speicherprüfung; `feld` ist der Pfad im Block des Systems, etwa `ausfuehrungen.0.aussenMm`. */
export interface PflegeFehler {
  feld: string;
  meldung: string;
}

/** Grenzen der Eingabe, wie im Zylinderkatalog des Bestands. Keine Preise. */
export const PFLEGE_GRENZEN = {
  mmMin: 10,
  mmMax: 200,
  inklusiveMax: 20,
  schluesselMax: 100,
  betragMax: 1_000_000,
} as const;

/** Beträge eines Systems im Global und ihr Ort in den Daten. */
const BETRAEGE = [
  ['doppelzylinder', 'doppelzylinderCents'],
  ['knaufzylinder', 'knaufzylinderCents'],
  ['halbzylinder', 'halbzylinderCents'],
  ['gefahrenfunktionAufpreis', 'gefahrenfunktionAufpreisCents'],
  ['verlaengerungJeStufeUndSeite', 'verlaengerungJeStufeUndSeiteCents'],
  ['schluesselPreis', 'schluesselCents'],
] as const satisfies ReadonlyArray<readonly [keyof SystemPflege, keyof SystemRegeln]>;

/** Grundpreise weiterer Modelle im Global (A-202); das erste Modell rechnet mit den Grundpreisen des Systems. */
export const MODELL_BETRAEGE = [
  ['magtec2500Doppelzylinder', 'magtec-2500', 'doppelzylinderCents'],
  ['magtec2500Knaufzylinder', 'magtec-2500', 'knaufzylinderCents'],
  ['magtec2500Halbzylinder', 'magtec-2500', 'halbzylinderCents'],
] as const satisfies ReadonlyArray<readonly [keyof SystemPflege, string, keyof SystemModell['regeln']]>;

/** Schlüsselzahlen im Global, gleichnamig in den Regeln. */
const ANZAHLEN = ['schluesselInklusive', 'schluesselMin', 'schluesselMax'] as const satisfies ReadonlyArray<keyof SystemPflege & keyof SystemRegeln>;

/** Führt das System den Schalter „Preise bestätigt“ (Magtec)? */
export function mitFreigabe(basis: PflegeDaten): boolean {
  return typeof basis.preiseBestaetigt === 'boolean';
}

/** Führt das System einen Preis für den nachbestellten Einzelschlüssel (Magtec)? */
export function mitNachbestellung(basis: PflegeDaten): boolean {
  return typeof basis.nachbestellungSchluesselCents === 'number';
}

/** Führt das System eine Freilaufkupplung gegen Aufpreis (Magtec)? */
export function mitFreilauf(basis: PflegeDaten): boolean {
  return basis.regeln.freilaufAufpreisCents !== undefined;
}

/** Führt das System das Modell? */
const mitModell = (basis: PflegeDaten, id: string): boolean => Boolean(basis.modelle?.some((m) => m.id === id));

/** Grundpreise weiterer Modelle, die das System führt. */
export function modellBetraege(basis: PflegeDaten) {
  return MODELL_BETRAEGE.filter(([, id]) => mitModell(basis, id));
}

/* ---------- Beträge, Zahlen, Maße ----------------------------------------- */

const zuEuro = (cents: number): number => Math.round(cents) / 100;

/** Euro → Cent; fehlt der Betrag, bleibt er leer (nie still 0), und die Prüfung meldet ihn. */
function zuCent(euro: number | null | undefined): number | undefined {
  return typeof euro === 'number' && Number.isFinite(euro) ? Math.round(euro * 100) : undefined;
}

const zahl = (wert: number | null | undefined): number | undefined => (typeof wert === 'number' && Number.isFinite(wert) ? wert : undefined);

/** Prüft einen Betrag in Euro wie die übrigen Preisfelder des Admins; `null` heißt in Ordnung. */
export function betragFehler(wert: unknown): string | null {
  if (wert === null || wert === undefined || wert === '') return 'Bitte einen Betrag eintragen.';
  const euro = Number(wert);
  if (!Number.isFinite(euro)) return 'Bitte einen Betrag in Euro eintragen, z. B. 29,90.';
  if (euro < 0) return 'Negative Preise gibt es nicht. Bitte einen Betrag ab 0 eintragen.';
  if (euro > PFLEGE_GRENZEN.betragMax) return 'Dieser Betrag ist zu hoch. Bitte prüfen Sie die Eingabe.';
  if (Math.abs(Math.round(euro * 100) - euro * 100) > 1e-6) return 'Bitte höchstens zwei Nachkommastellen verwenden.';
  return null;
}

/** Prüft eine ganze Zahl im Bereich; `null` heißt in Ordnung. */
export function anzahlFehler(wert: unknown, min: number, max: number): string | null {
  if (wert === null || wert === undefined || wert === '') return 'Bitte eine Zahl eintragen.';
  const n = Number(wert);
  if (!Number.isInteger(n)) return 'Bitte eine ganze Zahl eintragen.';
  if (n < min || n > max) return `Bitte eine Zahl von ${min} bis ${max} eintragen.`;
  return null;
}

/** Schlüssel mindestens ≤ höchstens; `null` heißt in Ordnung (oder eine der Zahlen fehlt noch). */
export function schluesselSpanneFehler(min: unknown, max: unknown): string | null {
  const unten = Number(min);
  const oben = Number(max);
  if (min === null || min === undefined || max === null || max === undefined || !Number.isFinite(unten) || !Number.isFinite(oben)) return null;
  return unten <= oben
    ? null
    : `„Schlüssel höchstens“ (${oben}) liegt unter „Schlüssel mindestens“ (${unten}). Bitte die Höchstzahl erhöhen oder die Mindestzahl senken.`;
}

/** Prüft den Preisstand als Datum JJJJ-MM-TT; `null` heißt in Ordnung. */
export function preisstandFehler(wert: unknown): string | null {
  const text = typeof wert === 'string' ? wert.trim() : '';
  const meldung = 'Bitte das Datum der Preise als JJJJ-MM-TT eintragen, z. B. 2026-11-28.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return meldung;
  const datum = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(datum.getTime()) || datum.toISOString().slice(0, 10) !== text ? meldung : null;
}

/** Maße als Text, wie im Admin: „27, 31, 35“. */
export function masseZuText(werte: readonly number[] | undefined): string {
  return (werte ?? []).join(', ');
}

/**
 * Liest Maße aus dem Admin („27, 31, 35“; Komma, Semikolon oder Leerzeichen trennen). Ganze Millimeter,
 * aufsteigend, ohne Dubletten; sonst eine Meldung im Klartext.
 */
export function masseAusText(text: unknown): { werte: number[] } | { fehler: string } {
  const roh = typeof text === 'string' ? text.trim() : '';
  if (!roh) return { fehler: 'Bitte mindestens ein Maß in Millimetern eintragen, z. B. „30, 35, 40“.' };
  const kein = (teil: string) => ({
    fehler: `„${teil}“ ist kein Maß in ganzen Millimetern. Bitte nur ganze Zahlen eintragen, mit Komma getrennt, z. B. „30, 35, 40“.`,
  });
  // „35,5“: eine einzelne Ziffer nach dem Komma ist eine Nachkommastelle, kein eigenes Maß (das kleinste hat zwei).
  const dezimal = roh.match(/\d+,\d(?!\d)/);
  if (dezimal) return kein(dezimal[0]);
  const werte: number[] = [];
  for (const teil of roh.split(/[\s,;]+/).filter(Boolean)) {
    if (!/^\d+$/.test(teil)) return kein(teil);
    const mm = Number(teil);
    if (mm < PFLEGE_GRENZEN.mmMin || mm > PFLEGE_GRENZEN.mmMax) {
      return { fehler: `${mm} mm liegt außerhalb des Bereichs. Bitte nur Maße von ${PFLEGE_GRENZEN.mmMin} bis ${PFLEGE_GRENZEN.mmMax} mm eintragen.` };
    }
    werte.push(mm);
  }
  const doppelt = werte.find((mm, i) => werte.indexOf(mm) !== i);
  if (doppelt !== undefined) return { fehler: `${doppelt} mm steht doppelt in der Liste. Bitte jedes Maß nur einmal eintragen.` };
  for (let i = 1; i < werte.length; i++) {
    if (werte[i] < werte[i - 1]) {
      return { fehler: `Bitte die Maße aufsteigend eintragen: ${werte[i]} mm steht hinter ${werte[i - 1]} mm.` };
    }
  }
  return { werte };
}

/**
 * Prüft eine Maßliste des Admins samt Preisstufen: Ab der ersten Stufe muss jedes Maß eine ganze Zahl von
 * Stufen ergeben, sonst wäre der Preis nicht eindeutig. `null` heißt in Ordnung.
 */
export function masseFehler(text: unknown, regeln: Pick<SystemRegeln, 'grundMm' | 'stufeMm' | 'ersteStufeAbMm'>): string | null {
  const gelesen = masseAusText(text);
  if ('fehler' in gelesen) return gelesen.fehler;
  const { grundMm, stufeMm, ersteStufeAbMm } = regeln;
  const daneben = gelesen.werte.find((mm) => mm >= ersteStufeAbMm && (mm - grundMm) % stufeMm !== 0);
  if (daneben === undefined) return null;
  const raster = [0, 1, 2].map((i) => ersteStufeAbMm + i * stufeMm).join(', ');
  return `${daneben} mm passt nicht in die Preisstufen: Ab ${ersteStufeAbMm} mm sind nur Maße im ${stufeMm}-mm-Raster möglich (${raster} …).`;
}

/** Bezeichnung einer Ausführung im Admin: „Halbzylinder, Standard (BKS-Servicetyp 8891)“ oder „… (DZ)“. */
export function pflegeBezeichnung(daten: Pick<PflegeDaten, 'profil'>, a: SystemAusfuehrung): string {
  const typ = a.servicetyp !== undefined
    ? `${daten.profil.typBezeichnung ?? 'Typ'} ${a.servicetyp}`
    : a.kuerzel;
  return typ ? `${ausfuehrungsName(a)} (${typ})` : ausfuehrungsName(a);
}

/* ---------- Daten → Global (Seed) ----------------------------------------- */

/** Block eines Systems im Global aus seinen Daten; alle Ausführungen der Daten gelten als angeboten. */
export function systemZuPflege(daten: PflegeDaten): SystemPflege {
  const r = daten.regeln;
  const block: SystemPflege = {};
  if (mitFreigabe(daten)) block.preiseBestaetigt = daten.preiseBestaetigt === true;
  block.preisstand = daten.preisstand;
  for (const [feld, regel] of BETRAEGE) block[feld] = zuEuro(r[regel] as number);
  if (mitFreilauf(daten)) block.freilaufAufpreis = zuEuro(r.freilaufAufpreisCents!);
  for (const [feld, id, regel] of modellBetraege(daten)) block[feld] = zuEuro(daten.modelle!.find((m) => m.id === id)!.regeln[regel]);
  for (const feld of ANZAHLEN) block[feld] = r[feld];
  if (mitNachbestellung(daten)) block.nachbestellungSchluessel = zuEuro(daten.nachbestellungSchluesselCents!);
  block.ausfuehrungen = daten.ausfuehrungen.map((a) => {
    const zeile: PflegeAusfuehrung = {
      kennung: a.id,
      bezeichnung: pflegeBezeichnung(daten, a),
      angeboten: true,
      aussenMm: masseZuText(a.aussenMm),
    };
    if (a.innenMm) zeile.innenMm = masseZuText(a.innenMm);
    return zeile;
  });
  return block;
}

/* ---------- Global → Daten (Datenschicht) --------------------------------- */

/**
 * Rohdaten eines Systems aus Startbestand und Block des Globals, zum Prüfen mit dem Laden des Systems
 * (`ladeBksPz88`, `ladeAbusMagtec`). Was das Global nicht führt, kommt aus dem Startbestand. Fehlende Werte
 * bleiben leer, damit die Prüfung abbricht, statt mit 0 weiterzurechnen; nur die mit A-202 dazugekommenen Beträge
 * nehmen bis zum Abgleich durch den Seed den Startwert. Eine Ausführung ohne Haken „angeboten“ oder ohne Zeile im
 * Global fällt weg.
 */
export function pflegeZuSystem(basis: PflegeDaten, block: SystemPflege): Record<string, unknown> {
  // Das Profil hängt das Laden wieder an; es gehört nicht zu den Rohdaten.
  const start: Record<string, unknown> = { ...basis };
  delete start.profil;
  const regeln: Record<string, unknown> = { ...basis.regeln };
  for (const [feld, regel] of BETRAEGE) regeln[regel] = zuCent(block[feld]);
  for (const feld of ANZAHLEN) regeln[feld] = zahl(block[feld]);
  if (mitFreilauf(basis)) regeln.freilaufAufpreisCents = zuCent(block.freilaufAufpreis) ?? basis.regeln.freilaufAufpreisCents;

  const zeilen = new Map((block.ausfuehrungen ?? []).map((z) => [z.kennung ?? '', z]));
  const ausfuehrungen = basis.ausfuehrungen.flatMap((a) => {
    const zeile = zeilen.get(a.id);
    if (!zeile || zeile.angeboten === false) return [];
    const aussen = masseAusText(zeile.aussenMm);
    const innen = a.innenMm ? masseAusText(zeile.innenMm) : undefined;
    const eintrag: Record<string, unknown> = { ...a, aussenMm: 'werte' in aussen ? aussen.werte : [] };
    if (innen) eintrag.innenMm = 'werte' in innen ? innen.werte : [];
    return [eintrag];
  });

  const roh: Record<string, unknown> = {
    ...start,
    preisstand: typeof block.preisstand === 'string' && block.preisstand.trim() ? block.preisstand.trim() : basis.preisstand,
    regeln,
    ausfuehrungen,
  };
  if (basis.modelle) {
    roh.modelle = basis.modelle.map((modell, i) => {
      // Das erste Modell folgt den Grundpreisen des Systems, siehe `modelleMitPreisen`.
      if (i === 0) return { ...modell, regeln: undefined };
      const eigene = MODELL_BETRAEGE.filter(([, id]) => id === modell.id).map(([feld, , regel]) => [regel, zuCent(block[feld]) ?? modell.regeln[regel]]);
      return { ...modell, regeln: { ...modell.regeln, ...Object.fromEntries(eigene) } };
    });
  }
  if (mitFreigabe(basis)) roh.preiseBestaetigt = block.preiseBestaetigt === true;
  if (mitNachbestellung(basis)) roh.nachbestellungSchluesselCents = zuCent(block.nachbestellungSchluessel);
  return roh;
}

/* ---------- Startwert-Abgleich BKS PZ 88 (Seed, REQ-23 und REQ-26) ---------- */

/** Früherer Startwert je Zusatzschlüssel (Preisliste vom 28.11.2026) in Euro; nur er folgt dem neuen Startwert. */
const PZ88_SCHLUESSELPREIS_FRUEHER = 14.9;
/** Ausführung ohne Gefahrenfunktion: Es gibt sie nicht mehr; ihre Zeile würde jedes Speichern im Admin sperren. */
const PZ88_ENTFALLENE_AUSFUEHRUNG = 'doppel-standard';

/**
 * Was der Seed am gespeicherten Block von BKS PZ 88 nachzieht, oder `null`: die Zeile der entfallenen Ausführung
 * immer, den Zusatzschlüsselpreis nur mit `preisFolgt` und nur, wenn noch genau der frühere Startwert steht. Ein vom
 * Inhaber gesetzter Preis bleibt.
 */
export function pz88Abgleich(block: SystemPflege, start: Pick<SystemPflege, 'schluesselPreis'>, preisFolgt: boolean): Partial<SystemPflege> | null {
  const aenderung: Partial<SystemPflege> = {};
  if (preisFolgt && block.schluesselPreis === PZ88_SCHLUESSELPREIS_FRUEHER && start.schluesselPreis !== block.schluesselPreis) {
    aenderung.schluesselPreis = start.schluesselPreis;
  }
  const zeilen = block.ausfuehrungen ?? [];
  if (zeilen.some((z) => z.kennung === PZ88_ENTFALLENE_AUSFUEHRUNG)) {
    aenderung.ausfuehrungen = zeilen.filter((z) => z.kennung !== PZ88_ENTFALLENE_AUSFUEHRUNG);
  }
  return Object.keys(aenderung).length ? aenderung : null;
}

/* ---------- Startwert-Abgleich ABUS Magtec (Seed, A-202) ------------------- */

/** Frühere Startwerte (Preisraster vom 28.11.2026) in Euro; nur wer noch genau darauf steht, folgt dem neuen. */
const MAGTEC_FRUEHER = {
  preisstand: '2026-11-28',
  doppelzylinder: 49.9,
  knaufzylinder: 54.9,
  halbzylinder: 39.9,
  gefahrenfunktionAufpreis: 5,
  verlaengerungJeStufeUndSeite: 4,
  schluesselPreis: 9.9,
} as const satisfies Partial<SystemPflege>;

/**
 * Was der Seed am gespeicherten Block von ABUS Magtec nachzieht, oder `null`. Immer: die neuen Beträge (Freilauf,
 * Modell 2500) und fehlende Ausführungen, denn ohne sie ließe sich das Global nicht mehr speichern. Nur mit `einmal`:
 * die neuen Preise, wo noch der frühere Startwert steht, und der Schalter „Preise bestätigt“. Er geht aus, solange der
 * Startbestand ihn aus hat: Der Inhaber bestätigt die neuen Preise vor der Veröffentlichung, auch bei eigenen Werten.
 */
export function magtecAbgleich(block: SystemPflege, start: SystemPflege, einmal: boolean): Partial<SystemPflege> | null {
  const aenderung: Record<string, unknown> = {};
  for (const feld of ['freilaufAufpreis', ...MODELL_BETRAEGE.map(([f]) => f)] as const) {
    if (typeof block[feld] !== 'number') aenderung[feld] = start[feld];
  }
  const zeilen = block.ausfuehrungen ?? [];
  const fehlt = (start.ausfuehrungen ?? []).filter((s) => !zeilen.some((z) => z.kennung === s.kennung));
  if (fehlt.length) {
    const bekannt = (start.ausfuehrungen ?? []).map((s) => zeilen.find((z) => z.kennung === s.kennung) ?? s);
    aenderung.ausfuehrungen = [...bekannt, ...zeilen.filter((z) => !bekannt.includes(z))];
  }
  if (einmal) {
    for (const [feld, frueher] of Object.entries(MAGTEC_FRUEHER) as Array<[keyof typeof MAGTEC_FRUEHER, unknown]>) {
      if (block[feld] === frueher && start[feld] !== frueher) aenderung[feld] = start[feld];
    }
    if (block.preiseBestaetigt && start.preiseBestaetigt === false) aenderung.preiseBestaetigt = false;
  }
  return Object.keys(aenderung).length ? (aenderung as Partial<SystemPflege>) : null;
}

/* ---------- Speicherprüfung ------------------------------------------------ */

/**
 * Prüft den Block eines Systems vor dem Speichern und meldet jeden Fehler im Klartext: keine negativen
 * Preise, Maßlisten aufsteigend, ohne Dubletten und passend zu den Preisstufen, Schlüssel mindestens ≤
 * höchstens, mindestens eine Ausführung angeboten, keine Ausführung hinzugefügt, gelöscht oder doppelt.
 * Zuletzt prüft das Laden des Systems die zusammengesetzten Daten, damit die Seite nie an gespeicherten
 * Werten scheitert.
 */
export function pflegePruefen<T extends PflegeDaten>(basis: T, block: SystemPflege, laden: (roh: unknown) => T): PflegeFehler[] {
  const fehler: PflegeFehler[] = [];
  const melde = (feld: string, meldung: string | null) => {
    if (meldung) fehler.push({ feld, meldung });
  };

  melde('preisstand', preisstandFehler(block.preisstand));
  for (const [feld] of BETRAEGE) melde(feld, betragFehler(block[feld]));
  if (mitFreilauf(basis)) melde('freilaufAufpreis', betragFehler(block.freilaufAufpreis));
  for (const [feld] of modellBetraege(basis)) melde(feld, betragFehler(block[feld]));
  if (mitNachbestellung(basis)) melde('nachbestellungSchluessel', betragFehler(block.nachbestellungSchluessel));
  melde('schluesselInklusive', anzahlFehler(block.schluesselInklusive, 0, PFLEGE_GRENZEN.inklusiveMax));
  melde('schluesselMin', anzahlFehler(block.schluesselMin, 1, PFLEGE_GRENZEN.schluesselMax));
  melde('schluesselMax', anzahlFehler(block.schluesselMax, 1, PFLEGE_GRENZEN.schluesselMax) ?? schluesselSpanneFehler(block.schluesselMin, block.schluesselMax));

  const zeilen = block.ausfuehrungen ?? [];
  zeilen.forEach((zeile, index) => {
    for (const [feld, meldung] of Object.entries(zeileFehler(basis, zeile))) melde(`ausfuehrungen.${index}.${feld}`, meldung);
  });
  melde('ausfuehrungen', ausfuehrungenFehler(basis, zeilen));

  if (fehler.length) return fehler;
  try {
    laden(pflegeZuSystem(basis, block));
  } catch (e) {
    melde('', `Die Werte passen nicht zusammen: ${e instanceof Error ? e.message : String(e)}`);
  }
  return fehler;
}

/**
 * Fehler der Liste als Ganzes: eine Ausführung doppelt oder gelöscht, keine angeboten; `null` heißt in
 * Ordnung. Unbekannte Zeilen meldet `kennungFehler` an der Zeile.
 */
export function ausfuehrungenFehler(basis: PflegeDaten, zeilen: readonly PflegeAusfuehrung[] | null | undefined): string | null {
  const liste = zeilen ?? [];
  const doppelt = basis.ausfuehrungen.find((a) => liste.filter((z) => z.kennung === a.id).length > 1);
  if (doppelt) return `Die Ausführung „${pflegeBezeichnung(basis, doppelt)}“ steht doppelt. Bitte die zweite Zeile entfernen.`;
  const fehlt = basis.ausfuehrungen.find((a) => !liste.some((z) => z.kennung === a.id));
  if (fehlt) {
    return `Die Ausführung „${pflegeBezeichnung(basis, fehlt)}“ fehlt. Bitte Ausführungen nicht löschen, sondern den Haken „Angeboten“ entfernen; laden Sie die Seite dazu ohne Speichern neu.`;
  }
  const angeboten = liste.filter((z) => z.angeboten !== false && basis.ausfuehrungen.some((a) => a.id === z.kennung));
  return angeboten.length ? null : 'Mindestens eine Ausführung muss angeboten sein. Bitte bei mindestens einer Ausführung den Haken „Angeboten“ setzen.';
}

/** Kennung einer Zeile: nur Ausführungen des Startbestands; `null` heißt in Ordnung. */
export function kennungFehler(basis: PflegeDaten, kennung: unknown): string | null {
  return basis.ausfuehrungen.some((a) => a.id === kennung)
    ? null
    : `Die Ausführung „${typeof kennung === 'string' && kennung ? kennung : 'ohne Kennung'}“ gibt es bei ${basis.name} nicht. Neue Ausführungen legt der Entwickler an; bitte diese Zeile entfernen.`;
}

/** Fehler einer Zeile je Feld (Kennung, Außenmaße, Innenmaße). */
export function zeileFehler(basis: PflegeDaten, zeile: PflegeAusfuehrung): Partial<Record<'kennung' | 'aussenMm' | 'innenMm', string>> {
  const a = basis.ausfuehrungen.find((x) => x.id === zeile.kennung);
  if (!a) return { kennung: kennungFehler(basis, zeile.kennung)! };
  const fehler: Partial<Record<'kennung' | 'aussenMm' | 'innenMm', string>> = {};
  const aussen = masseFehler(zeile.aussenMm, basis.regeln);
  if (aussen) fehler.aussenMm = aussen;
  const innen = innenFehler(basis, a, zeile.innenMm);
  if (innen) fehler.innenMm = innen;
  return fehler;
}

/** Innenmaße: Pflicht bei Ausführungen mit zweitem Maß, leer beim Halbzylinder. */
export function innenFehler(basis: PflegeDaten, a: SystemAusfuehrung, text: unknown): string | null {
  if (a.innenMm) return masseFehler(text, basis.regeln);
  return typeof text === 'string' && text.trim()
    ? `„${ausfuehrungsName(a)}“ hat nur ein Maß (die Schlüsselseite). Bitte das Feld Innenmaße leer lassen.`
    : null;
}

/* ---------- Preisstand ------------------------------------------------------ */

/** Werte, die den Preis ändern; bei Änderung zieht der Preisstand nach. */
function preiswerte(block: SystemPflege | null | undefined): unknown[] {
  const felder = [...BETRAEGE.map(([feld]) => feld), ...ANZAHLEN, 'freilaufAufpreis', ...MODELL_BETRAEGE.map(([feld]) => feld), 'nachbestellungSchluessel'] as const;
  return felder.map((feld) => block?.[feld] ?? null).map((wert) => (wert === null ? null : Number(wert)));
}

/**
 * Preisstand nach dem Speichern: Ändern sich Preise oder Schlüsselregeln und bleibt das Datum unverändert,
 * gilt der heutige Tag; ein selbst eingetragenes Datum bleibt. Beim ersten Füllen bleibt der Startwert.
 */
export function preisstandNachAenderung(neu: SystemPflege, vorher: SystemPflege | null | undefined, heute: string): string | null | undefined {
  if (!vorher || !vorher.ausfuehrungen?.length) return neu.preisstand;
  const geaendert = JSON.stringify(preiswerte(neu)) !== JSON.stringify(preiswerte(vorher));
  return geaendert && neu.preisstand === vorher.preisstand ? heute : neu.preisstand;
}
