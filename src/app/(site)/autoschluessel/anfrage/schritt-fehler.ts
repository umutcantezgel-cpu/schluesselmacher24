import { BAUJAHR_UNBEKANNT } from '@/lib/autoschluessel-anfrage';
import { BESCHREIBUNG_MAX } from '@/lib/wege/nachweis';

import { OTHER_MODEL, type AssistentData } from './schritte';

/* ==========================================================================
   Was in einem Schritt noch fehlt oder nicht stimmt (REQ-08)
   Eine Regel für „Weiter“, für die Meldung am Feld und für den Satz in der Leiste:
   Ein Schritt ist erfüllt, wenn seine Liste leer ist. „Weiter“ ist nie stumm gesperrt;
   der Klick zeigt die Meldungen und setzt den Fokus auf das erste Feld der Liste.
   ========================================================================== */

export interface SchrittFehler {
  /** Kennung des Felds (`data-feld`), auf das der Fokus springt. */
  feld: string;
  /** Kurzer Name für den Satz in der Leiste. */
  name: string;
  /** Meldung direkt am Feld. */
  text: string;
  /** Das Feld ist ausgefüllt, aber nicht gültig: Die Meldung erscheint schon beim Verlassen des Felds. */
  ungueltig?: boolean;
}

const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/i;
/** Dieselbe Regel wie auf dem Server (record-schema.ts, `z.email()`), damit das Absenden nicht erst dort scheitert. */
const EMAIL_PATTERN = /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;
const POSTAL_PATTERN = /^\d{4,5}$/;
const TELEFON_ZIFFERN_MIN = 6;

/** Kontaktdaten: Ein Zeichen genügt für jeden Namen („Li“, „O'Neil“), das Anliegen ist freiwillig (REQ-09). */
export function kontaktFehler(data: AssistentData): SchrittFehler[] {
  const fehler: SchrittFehler[] = [];
  const pflicht = (feld: string, wert: string, name: string, text: string) => {
    if (!wert.trim()) fehler.push({ feld, name, text });
    return Boolean(wert.trim());
  };
  pflicht('vorname', data.firstName, 'Vorname', 'Bitte geben Sie Ihren Vornamen ein.');
  pflicht('nachname', data.lastName, 'Nachname', 'Bitte geben Sie Ihren Nachnamen ein.');
  if (pflicht('email', data.email, 'E-Mail-Adresse', 'Bitte geben Sie Ihre E-Mail-Adresse ein.') && !EMAIL_PATTERN.test(data.email.trim())) {
    fehler.push({ feld: 'email', name: 'E-Mail-Adresse', text: 'Bitte prüfen Sie die E-Mail-Adresse. Sie hat ein @ und endet zum Beispiel auf .de.', ungueltig: true });
  }
  if (
    pflicht('telefon', data.phone, 'Telefonnummer', 'Bitte geben Sie Ihre Telefonnummer ein.')
    && data.phone.replace(/\D/g, '').length < TELEFON_ZIFFERN_MIN
  ) {
    fehler.push({ feld: 'telefon', name: 'Telefonnummer', text: 'Bitte geben Sie die Telefonnummer vollständig mit Vorwahl ein.', ungueltig: true });
  }
  // Kurz: Das Feld ist am Telefon nur eine schmale Spalte.
  if (pflicht('plz', data.postalCode, 'Postleitzahl', 'Postleitzahl fehlt.') && !POSTAL_PATTERN.test(data.postalCode.trim())) {
    fehler.push({ feld: 'plz', name: 'Postleitzahl', text: 'Postleitzahl: vier oder fünf Ziffern.', ungueltig: true });
  }
  pflicht('ort', data.city, 'Ort', 'Bitte geben Sie Ihren Ort ein.');
  if (data.note.trim().length > BESCHREIBUNG_MAX) {
    fehler.push({
      feld: 'anliegen',
      name: 'Anliegen',
      text: `Bitte kürzen Sie den Text auf höchstens ${BESCHREIBUNG_MAX} Zeichen. Es sind ${data.note.trim().length}.`,
      ungueltig: true,
    });
  }
  return fehler;
}

/** Fehler eines Schritts ohne Dateien; die Unterlagen-Schritte prüft unterlagen-pruefung.ts. */
export function schrittFehler(stepId: string, data: AssistentData): SchrittFehler[] {
  const eins = (fehlt: boolean, fehler: SchrittFehler) => (fehlt ? [fehler] : []);
  switch (stepId) {
    case 'marke':
      return eins(!data.makeSlug, { feld: 'marke', name: 'Marke', text: 'Bitte wählen Sie zuerst Ihr Fahrzeug.' });
    case 'modell':
      return data.modelSlug === OTHER_MODEL
        ? eins(!data.modelOther.trim(), { feld: 'modell-name', name: 'Modellbezeichnung', text: 'Bitte tragen Sie die Modellbezeichnung ein.' })
        : eins(!data.modelSlug, { feld: 'modell', name: 'Modell', text: 'Bitte wählen Sie ein Modell aus.' });
    case 'baujahr':
      return eins(!/^\d{4}$/.test(data.year) && data.year !== BAUJAHR_UNBEKANNT, {
        feld: 'jahr',
        name: 'Jahr',
        text: 'Bitte wählen Sie das Baujahr oder das Jahr der Erstzulassung, oder „Weiß ich nicht“.',
      });
    case 'fahrzeugdaten':
      return eins(data.vin.trim() !== '' && !VIN_PATTERN.test(data.vin.trim()), {
        feld: 'fin',
        name: 'Fahrgestellnummer',
        text: 'Die Fahrgestellnummer hat 17 Zeichen ohne I, O und Q. Bitte prüfen Sie sie oder lassen Sie das Feld leer.',
        ungueltig: true,
      });
    case 'schluesselart':
      return eins(!data.keyKind, { feld: 'schluesselart', name: 'Schlüsselart', text: 'Bitte wählen Sie die Schlüsselart aus.' });
    case 'vorhandene-schluessel':
      return eins(data.workingKeys === null, {
        feld: 'vorhandene-schluessel',
        name: 'Zahl der Schlüssel',
        text: 'Bitte geben Sie an, wie viele Schlüssel noch funktionieren.',
      });
    case 'leistung':
      return eins(!data.serviceId, { feld: 'leistung', name: 'Leistung', text: 'Bitte wählen Sie die gewünschte Leistung aus.' });
    case 'kontakt':
      return kontaktFehler(data);
    default:
      return [];
  }
}

/** Satz für die Leiste: bei einem Fehler die Meldung selbst, bei mehreren die Namen der Felder. */
export function fehltSatz(fehler: readonly SchrittFehler[]): string {
  if (fehler.length <= 1) return fehler[0]?.text ?? '';
  const namen = fehler.map((f) => f.name);
  return `Bitte ergänzen oder prüfen Sie: ${namen.slice(0, -1).join(', ')} und ${namen.at(-1)}.`;
}
