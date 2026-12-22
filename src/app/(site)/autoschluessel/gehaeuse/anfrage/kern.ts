/*
 * Autoschlüssel-Gehäuse-Anfrage (G-20, E6-BAUMEISTER-02): reine Funktionen ohne React. Marke und Modell sind
 * freie Eingaben; der Fahrzeugwähler (A-119) füllt sie aus Suche oder Liste vor und gibt Kennung der Reihe und
 * Generation dazu. Fahrzeugschein, die drei Schlüsselfotos und die Beschreibung prüft das Formular selbst und der
 * Server nach der Pflichtregel (R13, FA-KERN-02); die Fahrzeugwahl ersetzt keinen Nachweis.
 */

import { nameMitAnrede } from '@/lib/anrede';
import { fahrzeugPayload, fahrzeugZeilen, leereAngabe, type FahrzeugAngabe } from '@/lib/fahrzeuge/angabe';
import { LIEFERLAND } from '@/lib/kasse';
import { beschreibungGueltig, BESCHREIBUNG_MAX, BESCHREIBUNG_MIN } from '@/lib/wege/nachweis';
import type { ContactDetails, SummarySection } from '@/lib/types';

import { LEISTUNG_LABEL, LEISTUNG_TEXT, istLeistungWunsch, type GehaeuseLeistungKennung, type LeistungWunsch } from './leistung';

export { BESCHREIBUNG_MAX, BESCHREIBUNG_MIN };

export type TastenAntwort = '1-2' | '3-4' | 'unklar';
export type GehaeuseSchritt = 'fahrzeug' | 'tasten' | 'unterlagen' | 'kontakt' | 'absenden';

export interface GehaeuseDaten {
  /** Gewünschte Leistung (FA-SHOP-02C), Pflicht im Schritt Fahrzeug; „unklar“ ist der ehrliche Ausweg. */
  leistung: LeistungWunsch | '';
  marke: string;
  modell: string;
  baujahr: string;
  /** Kennung der Reihe im Fahrzeugkatalog aus Suche oder Liste (A-119); leer, wenn nicht gewählt. */
  fahrzeugreihe: string;
  /** „Nicht in der Liste, selbst eintragen“ gewählt (G-15). */
  fahrzeugFrei: boolean;
  /** Generation aus der Liste der Reihe, freiwillig. */
  generation: string;
  tasten: TastenAntwort | '';
  /** Kurze Beschreibung des Anliegens, Pflicht (FA-KERN-02). */
  beschreibung: string;
  anrede: string;
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  plz: string;
  ort: string;
}

export const INITIAL: GehaeuseDaten = {
  leistung: '',
  marke: '',
  modell: '',
  baujahr: '',
  fahrzeugreihe: '',
  fahrzeugFrei: false,
  generation: '',
  tasten: '',
  beschreibung: '',
  anrede: '',
  vorname: '',
  nachname: '',
  email: '',
  telefon: '',
  plz: '',
  ort: '',
};

export const MAX_MARKE = 60;
export const MAX_MODELL = 80;
export const BAUJAHR_ERSTES = 1990;

/** Die drei Antworten der Pflichtfrage; die Erklärung dazu steht im Formular über den Karten. */
export const TASTEN_OPTIONEN: ReadonlyArray<{ wert: TastenAntwort; titel: string; satz: string }> = [
  { wert: '1-2', titel: '1 oder 2 Tasten', satz: 'Der Schlüssel hat eine oder zwei Tasten.' },
  { wert: '3-4', titel: '3 oder 4 Tasten', satz: 'Der Schlüssel hat drei oder vier Tasten.' },
  { wert: 'unklar', titel: 'Weiß ich nicht', satz: 'Wir klären es anhand Ihrer Fotos.' },
];

/** Wortlaut im Begleittext der Zusammenfassung. */
export const TASTEN_TEXT: Record<TastenAntwort, string> = {
  '1-2': '1 oder 2 Tasten',
  '3-4': '3 oder 4 Tasten',
  unklar: 'unklar, bitte prüfen',
};

const EMAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Genau vier Ziffern, zwischen 1990 und dem Jahr nach dem laufenden Jahr. */
export function baujahrGueltig(text: string, jahr: number = new Date().getFullYear()): boolean {
  const zahl = text.trim();
  if (!/^\d{4}$/.test(zahl)) return false;
  const wert = Number(zahl);
  return wert >= BAUJAHR_ERSTES && wert <= jahr + 1;
}

/**
 * Prüft je Schritt die Angaben. Fotos stehen nicht hier: das Formular verlangt sie selbst, der Server
 * prüft sie nach der Pflichtregel (FA-KERN-02). Die kurze Beschreibung gehört zum Schritt Kontakt.
 * Beim Absenden muss die gewünschte Leistung beantwortet sein: Ein Zwischenstand von vor FA-SHOP-02C setzt
 * am gespeicherten Schritt fort und hat den ersten Schritt mit der Frage nie gesehen.
 */
export function schrittGueltig(daten: GehaeuseDaten, schritt: GehaeuseSchritt, jahr: number = new Date().getFullYear()): boolean {
  switch (schritt) {
    case 'fahrzeug':
      return (
        istLeistungWunsch(daten.leistung)
        && daten.marke.trim().length >= 1
        && daten.marke.trim().length <= MAX_MARKE
        && daten.modell.trim().length >= 1
        && daten.modell.trim().length <= MAX_MODELL
        && baujahrGueltig(daten.baujahr, jahr)
      );
    case 'tasten':
      return daten.tasten === '1-2' || daten.tasten === '3-4' || daten.tasten === 'unklar';
    case 'kontakt':
      return (
        beschreibungGueltig(daten.beschreibung)
        && daten.vorname.trim().length > 1
        && daten.nachname.trim().length > 1
        && EMAIL_MUSTER.test(daten.email.trim())
        && daten.telefon.replace(/\D/g, '').length >= 6
        && (!daten.plz.trim() || /^\d{5}$/.test(daten.plz.trim()))
      );
    case 'absenden':
      return istLeistungWunsch(daten.leistung);
    default:
      return true;
  }
}

/** Angabe des Fahrzeugwählers aus den Daten des Formulars (A-119); ohne Motorisierung. */
export function gehaeuseAngabe(daten: GehaeuseDaten): FahrzeugAngabe {
  return {
    ...leereAngabe('pkw'),
    reiheId: daten.fahrzeugreihe ?? '',
    marke: daten.marke,
    reihe: daten.modell,
    generation: daten.generation ?? '',
    baujahr: daten.baujahr,
    frei: daten.fahrzeugFrei === true,
  };
}

/** Daten des Formulars aus einer Angabe des Wählers; das Baujahr bleibt beim eigenen Feld des Formulars. */
export function gehaeuseDatenAus(angabe: FahrzeugAngabe): Pick<GehaeuseDaten, 'marke' | 'modell' | 'fahrzeugreihe' | 'fahrzeugFrei' | 'generation'> {
  return {
    marke: angabe.marke.slice(0, MAX_MARKE),
    modell: angabe.reihe.slice(0, MAX_MODELL),
    fahrzeugreihe: angabe.reiheId,
    fahrzeugFrei: angabe.frei,
    generation: angabe.generation,
  };
}

/** Zusammenfassung für Vorschau, Bestätigung und Vorgangsblatt. */
export function gehaeuseZusammenfassung(daten: GehaeuseDaten): SummarySection[] {
  const anschrift = [daten.plz.trim(), daten.ort.trim()].filter(Boolean).join(' ');
  return [
    {
      title: 'Fahrzeug und Schlüssel',
      rows: [
        { label: 'Marke', value: daten.marke.trim() || 'fehlt noch' },
        { label: 'Modell', value: daten.modell.trim() || 'fehlt noch' },
        { label: 'Baujahr', value: daten.baujahr.trim() || 'fehlt noch' },
        // Generation und Fahrzeugliste nur, wenn es sie gibt (A-119).
        ...fahrzeugZeilen(gehaeuseAngabe(daten), { marke: null, modell: null, baujahr: null }, null),
        { label: 'Tasten am Schlüssel', value: daten.tasten ? TASTEN_TEXT[daten.tasten] : 'noch offen' },
        { label: LEISTUNG_LABEL, value: istLeistungWunsch(daten.leistung) ? LEISTUNG_TEXT[daten.leistung] : 'noch offen' },
        { label: 'Ihr Anliegen', value: daten.beschreibung.trim() || 'fehlt noch' },
      ],
    },
    {
      title: 'Kontakt',
      rows: [
        {
          label: 'Name',
          value: nameMitAnrede(daten.anrede, daten.vorname, daten.nachname),
        },
        { label: 'E-Mail', value: daten.email.trim() },
        { label: 'Telefon', value: daten.telefon.trim() },
        { label: 'Anschrift', value: anschrift || 'keine Angabe' },
        { label: 'Versandland', value: LIEFERLAND || 'keine Angabe' },
      ],
    },
  ];
}

/**
 * Vorbelegung aus der Adresse (`?leistung=`): gilt nur, solange der Kunde selbst noch nichts gewählt hat. Sie wird
 * nicht gespeichert; erst die eigene Wahl steht im Zwischenstand.
 */
export function mitVorbelegung(daten: GehaeuseDaten, vorbelegung: GehaeuseLeistungKennung | ''): GehaeuseDaten {
  return daten.leistung || !vorbelegung ? daten : { ...daten, leistung: vorbelegung };
}

/** Kontakt für den Vorgang; das Land ist immer das Lieferland. */
export function kontaktAus(daten: GehaeuseDaten): ContactDetails {
  return {
    salutation: daten.anrede.trim() || undefined,
    firstName: daten.vorname.trim(),
    lastName: daten.nachname.trim(),
    email: daten.email.trim(),
    phone: daten.telefon.trim(),
    postalCode: daten.plz.trim() || undefined,
    city: daten.ort.trim() || undefined,
    country: LIEFERLAND,
  };
}

/**
 * Nutzlast des Vorgangs. Die Pflichtfrage ist beim Absenden beantwortet (`schrittGueltig`, Schritt absenden). Ohne
 * gültige Antwort geht die Leistung leer mit; erst der Server setzt dann „unklar“. Der Browser macht aus einer nicht
 * gestellten Frage keine Antwort.
 */
export function payloadAus(daten: GehaeuseDaten) {
  // Kennung der Reihe, Generation und Vermerk „nicht in der Liste“ nur, wenn es sie gibt (A-119).
  const { fahrzeugreihe, generation, nichtInDerListe } = fahrzeugPayload(gehaeuseAngabe(daten));
  return {
    quelle: 'gehaeuse',
    marke: daten.marke.trim(),
    modell: daten.modell.trim(),
    baujahr: Number(daten.baujahr.trim()),
    ...(fahrzeugreihe ? { fahrzeugreihe } : {}),
    ...(generation ? { generation } : {}),
    ...(nichtInDerListe ? { nichtInDerListe } : {}),
    tasten: daten.tasten || 'unklar',
    leistung: istLeistungWunsch(daten.leistung) ? daten.leistung : '',
    beschreibung: daten.beschreibung.trim(),
  };
}
