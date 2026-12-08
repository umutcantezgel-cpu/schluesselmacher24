/*
 * Fahrzeugangabe aus dem gemeinsamen Fahrzeugwähler (A-119): Marke, Modell, Generation, Baujahr und
 * Motorisierung, dazu die Kennung der Reihe im Fahrzeugkatalog oder der Vermerk „nicht in der Liste“.
 * Daraus entstehen die Zeilen der Zusammenfassung (Vorgang, Vorgangsblatt, Admin) und die Felder der
 * Nutzlast, damit der Betrieb nicht raten muss. Die Fahrzeugwahl ersetzt nie den Nachweis (R13).
 *
 * Reine Funktionen ohne Seiteneffekte. Nur relative Importe: Die Prüfung der Einsendung lädt dieses Modul
 * auch in Backend-Hooks (src/lib/einsenden/vorgang.ts).
 */

import type { FahrzeugKlasse } from '../types';

export interface FahrzeugAngabe {
  klasse: FahrzeugKlasse;
  /** Kennung der Reihe im Fahrzeugkatalog (etwa „volkswagen-golf“); leer, wenn nicht aus Liste oder Suche gewählt. */
  reiheId: string;
  marke: string;
  /** Modellreihe, im Formular „Modell“. */
  reihe: string;
  /** Generation aus der Liste der Reihe, freiwillig. */
  generation: string;
  /** Baujahr mit vier Ziffern oder leer. */
  baujahr: string;
  /** Motorisierung aus der Liste (Schlüssel), „frei“ oder leer (siehe MotorisierungAuswahl). */
  motor: string;
  /** Typschlüssel aus Feld 2.2 (drei Zeichen), freiwillig. */
  typschluessel: string;
  /** Motorisierung als Text (aus der Liste mit Typschlüssel oder frei eingetragen). */
  motorisierung: string;
  /** „Nicht in der Liste, selbst eintragen“ gewählt. */
  frei: boolean;
}

/** Höchstlängen wie in den Formularen (Marke 60, Modell 80) und in der Motorisierung (200). */
export const ANGABE_GRENZEN = { marke: 60, reihe: 80, generation: 80, motorisierung: 200 } as const;

/** Form einer Reihen-Kennung im Katalog (wie die Route der Motorisierungen sie prüft). */
const KENNUNG_MUSTER = /^[a-z0-9-]{1,120}$/;
const TSN_MUSTER = /^[A-Z0-9]{3}$/;
const JAHR_MUSTER = /^\d{4}$/;

export function leereAngabe(klasse: FahrzeugKlasse = 'pkw'): FahrzeugAngabe {
  return { klasse, reiheId: '', marke: '', reihe: '', generation: '', baujahr: '', motor: '', typschluessel: '', motorisierung: '', frei: false };
}

/**
 * Angabe aus einem Eintrag des Katalogs (Treffer der Suche oder Wahl aus der Liste). `marke` ersetzt die Marke
 * des Katalogs, wenn der Kunde sie über eine Untermarke gewählt hat (Cupra statt SEAT, FZ-23); die Kennung
 * bleibt die des Katalogs. Generation, Motorisierung und Typschlüssel beginnen leer; ein Baujahr bleibt.
 */
export function angabeAusReihe(
  eintrag: { id: string; marke: string; reihe: string; klasse?: FahrzeugKlasse },
  { marke, baujahr = '' }: { marke?: string; baujahr?: string } = {},
): FahrzeugAngabe {
  return {
    ...leereAngabe(eintrag.klasse ?? 'pkw'),
    reiheId: eintrag.id,
    marke: (marke ?? eintrag.marke).slice(0, ANGABE_GRENZEN.marke),
    reihe: eintrag.reihe.slice(0, ANGABE_GRENZEN.reihe),
    baujahr,
  };
}

/** Kennung einer Reihe aus der Adresse (`?reihe=`): nur in der Form des Katalogs, sonst leer. */
export function reiheAusAdresse(wert: unknown): string {
  const text = Array.isArray(wert) ? wert[0] : wert;
  return typeof text === 'string' && KENNUNG_MUSTER.test(text) ? text : '';
}

/** Eintrag zu einer Kennung in der Klasse; eine unbekannte oder fremde Kennung ergibt `null` (wird übergangen). */
export function reiheImKatalog<T extends { id: string; klasse?: FahrzeugKlasse; sichtbar?: boolean }>(
  katalog: readonly T[],
  kennung: string,
  klasse: FahrzeugKlasse = 'pkw',
): T | null {
  if (!KENNUNG_MUSTER.test(kennung)) return null;
  return katalog.find((e) => e.id === kennung && e.sichtbar !== false && (e.klasse ?? 'pkw') === klasse) ?? null;
}

/** Bezeichnungen je Formular (FZ-19): Die Zeilen behalten die Namen, nach denen Mail und Kurzfassung suchen. */
export interface FahrzeugZeilenBeschriftung {
  /** Zeile der Marke; `null` lässt sie weg (Standard „Marke“). */
  marke?: string | null;
  /** Zeile des Modells; `null` lässt sie weg (Standard „Modell“). */
  modell?: string | null;
  /** Zeile des Baujahrs; `null` lässt sie weg (Standard „Baujahr“). */
  baujahr?: string | null;
}

/** Bezeichnung der Zeile, die sagt, ob das Fahrzeug aus der Liste stammt. */
export const FAHRZEUGLISTE_LABEL = 'Fahrzeugliste';
/** Wortlaut, wenn der Kunde „Nicht in der Liste, selbst eintragen“ gewählt hat. */
export const NICHT_IN_DER_LISTE = 'nicht in der Liste, selbst eingetragen';

/** Zeile „Fahrzeugliste“: Kennung der gewählten Reihe oder der Vermerk „nicht in der Liste“; sonst keine. */
export function fahrzeuglisteZeile(angabe: Pick<FahrzeugAngabe, 'reiheId' | 'frei'>): { label: string; value: string } | null {
  if (angabe.reiheId) return { label: FAHRZEUGLISTE_LABEL, value: `gewählt, Kennung ${angabe.reiheId}` };
  if (angabe.frei) return { label: FAHRZEUGLISTE_LABEL, value: NICHT_IN_DER_LISTE };
  return null;
}

/**
 * Zeilen für die Zusammenfassung in der Folge Marke, Modell, Generation, Baujahr, Motorisierung, Typschlüssel und
 * Fahrzeugliste. Marke, Modell und Baujahr stehen immer da (leer mit `leer`), außer ihre Bezeichnung ist `null`
 * oder `leer` ist `null` (dann nur Angegebenes, etwa bei der freiwilligen Angabe der Einsendung). Generation,
 * Motorisierung, Typschlüssel und Fahrzeugliste stehen nur, wenn es sie gibt; der Typschlüssel nur, wenn er
 * nicht schon in der Motorisierung steht.
 */
export function fahrzeugZeilen(
  angabe: FahrzeugAngabe,
  beschriftung: FahrzeugZeilenBeschriftung = {},
  leer: string | null = 'keine Angabe',
): Array<{ label: string; value: string }> {
  const zeilen: Array<{ label: string; value: string }> = [];
  const feste = (label: string | null | undefined, standard: string, wert: string) => {
    if (label === null) return;
    const text = wert.trim();
    if (text) zeilen.push({ label: label ?? standard, value: text });
    else if (leer !== null) zeilen.push({ label: label ?? standard, value: leer });
  };
  feste(beschriftung.marke, 'Marke', angabe.marke);
  feste(beschriftung.modell, 'Modell', angabe.reihe);
  if (angabe.generation.trim()) zeilen.push({ label: 'Generation', value: angabe.generation.trim() });
  feste(beschriftung.baujahr, 'Baujahr', angabe.baujahr);
  const motor = angabe.motorisierung.trim();
  if (motor) zeilen.push({ label: 'Motorisierung', value: motor });
  if (TSN_MUSTER.test(angabe.typschluessel) && !motor.includes(angabe.typschluessel)) zeilen.push({ label: 'Typschlüssel', value: angabe.typschluessel });
  const liste = fahrzeuglisteZeile(angabe);
  if (liste) zeilen.push(liste);
  return zeilen;
}

/** Felder der Nutzlast; nur, was angegeben ist. Die Kennung der Reihe heißt wie beim Assistenten `fahrzeugreihe`. */
export interface FahrzeugNutzlast {
  fahrzeugreihe?: string;
  marke?: string;
  reihe?: string;
  generation?: string;
  baujahr?: number;
  motorisierung?: string;
  typschluessel?: string;
  nichtInDerListe?: true;
}

/** Nutzlast aus der Angabe: bereinigt, gekürzt, ohne leere Felder. */
export function fahrzeugPayload(angabe: FahrzeugAngabe): FahrzeugNutzlast {
  const marke = angabe.marke.trim().slice(0, ANGABE_GRENZEN.marke);
  const reihe = angabe.reihe.trim().slice(0, ANGABE_GRENZEN.reihe);
  const generation = angabe.generation.trim().slice(0, ANGABE_GRENZEN.generation);
  const motorisierung = angabe.motorisierung.trim().slice(0, ANGABE_GRENZEN.motorisierung);
  const baujahr = angabe.baujahr.trim();
  return {
    ...(KENNUNG_MUSTER.test(angabe.reiheId) ? { fahrzeugreihe: angabe.reiheId } : {}),
    ...(marke ? { marke } : {}),
    ...(reihe ? { reihe } : {}),
    ...(generation ? { generation } : {}),
    ...(JAHR_MUSTER.test(baujahr) ? { baujahr: Number(baujahr) } : {}),
    ...(motorisierung ? { motorisierung } : {}),
    ...(TSN_MUSTER.test(angabe.typschluessel) ? { typschluessel: angabe.typschluessel } : {}),
    ...(!angabe.reiheId && angabe.frei ? { nichtInDerListe: true as const } : {}),
  };
}

/** Wert der Motorisierung „Nicht in der Liste, selbst eintragen“ (wie MOTOR_FREI der Auswahl). */
const MOTOR_FREI = 'frei';

/**
 * Angabe ohne Bezug zur Reihe: Wer Marke oder Modell selbst ändert, verlässt die gewählte Reihe. Generation,
 * Typschlüssel und eine Motorisierung aus der Liste gelten dann nicht mehr; eine selbst eingetragene
 * Motorisierung bleibt.
 */
export function angabeOhneReihe(angabe: FahrzeugAngabe): FahrzeugAngabe {
  const ausListe = Boolean(angabe.motor) && angabe.motor !== MOTOR_FREI;
  return { ...angabe, reiheId: '', generation: '', typschluessel: '', ...(ausListe ? { motor: '', motorisierung: '' } : {}) };
}

/** Ist in der Angabe überhaupt ein Fahrzeug genannt? */
export function angabeVorhanden(angabe: Pick<FahrzeugAngabe, 'marke' | 'reihe' | 'reiheId'>): boolean {
  return Boolean(angabe.reiheId || angabe.marke.trim() || angabe.reihe.trim());
}

/**
 * Prüft eine Fahrzeugangabe aus dem Browser (Nutzlast wie `fahrzeugPayload`) auf dem Server. Ergebnis: die
 * bereinigte Angabe, `null` ohne Angabe oder `false`, wenn ein Feld falsch ist (falscher Typ, zu lang, falsche
 * Form). Nichts wird ungeprüft übernommen; unbekannte Felder fallen weg.
 */
export function fahrzeugNutzlastPruefen(roh: unknown, jahr: number = new Date().getFullYear()): FahrzeugNutzlast | null | false {
  if (roh === undefined || roh === null) return null;
  if (typeof roh !== 'object' || Array.isArray(roh)) return false;
  const r = roh as Record<string, unknown>;
  const text = (wert: unknown, max: number): string | false => {
    if (wert === undefined || wert === null) return '';
    if (typeof wert !== 'string') return false;
    const t = wert.trim();
    return t.length > max ? false : t;
  };
  const marke = text(r.marke, ANGABE_GRENZEN.marke);
  const reihe = text(r.reihe, ANGABE_GRENZEN.reihe);
  const generation = text(r.generation, ANGABE_GRENZEN.generation);
  const motorisierung = text(r.motorisierung, ANGABE_GRENZEN.motorisierung);
  if (marke === false || reihe === false || generation === false || motorisierung === false) return false;
  if (r.fahrzeugreihe !== undefined && (typeof r.fahrzeugreihe !== 'string' || !KENNUNG_MUSTER.test(r.fahrzeugreihe))) return false;
  if (r.typschluessel !== undefined && (typeof r.typschluessel !== 'string' || !TSN_MUSTER.test(r.typschluessel))) return false;
  if (r.baujahr !== undefined && (typeof r.baujahr !== 'number' || !Number.isInteger(r.baujahr) || r.baujahr < 1900 || r.baujahr > jahr + 1)) return false;
  if (r.nichtInDerListe !== undefined && r.nichtInDerListe !== true) return false;
  const ergebnis: FahrzeugNutzlast = {
    ...(typeof r.fahrzeugreihe === 'string' ? { fahrzeugreihe: r.fahrzeugreihe } : {}),
    ...(marke ? { marke } : {}),
    ...(reihe ? { reihe } : {}),
    ...(generation ? { generation } : {}),
    ...(typeof r.baujahr === 'number' ? { baujahr: r.baujahr } : {}),
    ...(motorisierung ? { motorisierung } : {}),
    ...(typeof r.typschluessel === 'string' ? { typschluessel: r.typschluessel } : {}),
    ...(r.nichtInDerListe === true && typeof r.fahrzeugreihe !== 'string' ? { nichtInDerListe: true as const } : {}),
  };
  return Object.keys(ergebnis).length > 0 ? ergebnis : null;
}

/** Angabe aus einer geprüften Nutzlast (für die Zeilen der Zusammenfassung auf dem Server). */
export function angabeAusNutzlast(n: FahrzeugNutzlast, klasse: FahrzeugKlasse = 'pkw'): FahrzeugAngabe {
  return {
    ...leereAngabe(klasse),
    reiheId: n.fahrzeugreihe ?? '',
    marke: n.marke ?? '',
    reihe: n.reihe ?? '',
    generation: n.generation ?? '',
    baujahr: typeof n.baujahr === 'number' ? String(n.baujahr) : '',
    typschluessel: n.typschluessel ?? '',
    motorisierung: n.motorisierung ?? '',
    frei: n.nichtInDerListe === true,
  };
}
