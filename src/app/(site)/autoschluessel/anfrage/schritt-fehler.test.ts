import { describe, expect, it } from 'vitest';

import { contactSchema } from '@/lib/server/record-schema';

import { fehltSatz, kontaktFehler, schrittFehler } from './schritt-fehler';
import { OTHER_MODEL, type AssistentData } from './schritte';

/* Regeln für „Weiter“ und die Meldungen am Feld (REQ-08, REQ-09). Alle Angaben sind erfunden. */

const KONTAKT = { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '06441 123456', postalCode: '35576', city: 'Wetzlar', country: 'Deutschland', note: '' };
const daten = (angaben: Partial<AssistentData> = {}) => ({ ...KONTAKT, ...angaben }) as AssistentData;
const felder = (angaben: Partial<AssistentData>) => kontaktFehler(daten(angaben)).map((f) => f.feld);

describe('Kontaktdaten', () => {
  it.each(['Li', 'Test', "O'Neil", 'Özgür', 'Å', 'X', 'Müller-Lüdenscheidt', 'van der Berg', '李', ' Ed '])('„%s“ ist ein gültiger Name, wie auf dem Server', (name) => {
    expect(felder({ firstName: name, lastName: name })).toEqual([]);
    expect(contactSchema.safeParse({ ...KONTAKT, firstName: name, lastName: name }).success).toBe(true);
  });

  it('nennt jedes leere Pflichtfeld in der Reihenfolge der Felder; Leerzeichen zählen nicht', () => {
    const fehler = kontaktFehler(daten({ firstName: ' ', lastName: '', email: '', phone: '', postalCode: '', city: '  ' }));
    expect(fehler.map((f) => f.feld)).toEqual(['vorname', 'nachname', 'email', 'telefon', 'plz', 'ort']);
    for (const f of fehler) {
      expect(f.text, f.feld).toMatch(/^(Bitte geben Sie .+ ein|Postleitzahl fehlt)\.$/);
      expect(f.ungueltig, f.feld).toBeUndefined();
    }
  });

  // Was hier durchgeht, darf der Server nicht mit einer allgemeinen Meldung ablehnen, und umgekehrt.
  it.each([
    'erika@example.org', "o'neil+auto@mail.example.org", 'e.m@example.co', 'a@b.de',
    'erika', 'erika@', 'erika@example', 'erika@example.o', 'erika..m@example.org', '.erika@example.org', 'erika @example.org', 'erika@exämple.org', 'erika@example.org.',
  ])('E-Mail „%s“ prüft das Formular wie der Server', (email) => {
    const gueltig = contactSchema.safeParse({ ...KONTAKT, email }).success;
    expect(felder({ email })).toEqual(gueltig ? [] : ['email']);
  });

  it('Telefon braucht sechs Ziffern, gleich mit welchen Trennzeichen', () => {
    for (const phone of ['06441 123456', '+49 (0) 6441/12-34', '123456']) expect(felder({ phone }), phone).toEqual([]);
    for (const phone of ['12345', '------', '0 6 4']) expect(felder({ phone }), phone).toEqual(['telefon']);
  });

  it('Postleitzahl: vier oder fünf Ziffern (Deutschland, Österreich, Schweiz)', () => {
    for (const postalCode of ['35576', '1010', ' 8001 ']) expect(felder({ postalCode }), postalCode).toEqual([]);
    for (const postalCode of ['355', '355760', '3557a']) expect(felder({ postalCode }), postalCode).toEqual(['plz']);
  });

  it('das Anliegen ist freiwillig, ohne Mindestmaß; die Obergrenze bleibt (REQ-09)', () => {
    for (const note of ['', '   ', 'x', 'Bitte Rückruf', 'a'.repeat(2000)]) expect(felder({ note }), `${note.length} Zeichen`).toEqual([]);
    const [zuLang] = kontaktFehler(daten({ note: 'a'.repeat(2001) }));
    expect(zuLang).toMatchObject({ feld: 'anliegen', ungueltig: true });
    expect(zuLang.text).toBe('Bitte kürzen Sie den Text auf höchstens 2000 Zeichen. Es sind 2001.');
  });
});

describe('Übrige Schritte', () => {
  it('jeder Schritt nennt eine leere Angabe mit einem eigenen Satz', () => {
    const leer = { makeSlug: '', modelSlug: '', modelOther: '', year: '', vin: '', keyKind: '', workingKeys: null, serviceId: '' } as unknown as AssistentData;
    for (const schritt of ['marke', 'modell', 'baujahr', 'schluesselart', 'vorhandene-schluessel', 'leistung']) {
      const fehler = schrittFehler(schritt, leer);
      expect(fehler, schritt).toHaveLength(1);
      expect(fehltSatz(fehler), schritt).toMatch(/^Bitte .+\.$/);
    }
    expect(schrittFehler('fahrzeugdaten', leer)).toEqual([]);
    expect(schrittFehler('absenden', leer)).toEqual([]);
  });

  it('kein funktionierender Schlüssel (0) ist eine Angabe, keine Lücke', () => {
    expect(schrittFehler('vorhandene-schluessel', daten({ workingKeys: 0 }))).toEqual([]);
  });

  it('ein nicht aufgeführtes Modell braucht nur eine Bezeichnung, auch eine kurze', () => {
    expect(schrittFehler('modell', daten({ modelSlug: OTHER_MODEL, modelOther: ' ' })).map((f) => f.feld)).toEqual(['modell-name']);
    expect(schrittFehler('modell', daten({ modelSlug: OTHER_MODEL, modelOther: '3' }))).toEqual([]);
  });

  it('Fahrgestellnummer: leer oder 17 Zeichen ohne I, O und Q', () => {
    for (const vin of ['', 'WVWZZZ1KZ6W000001', 'wvwzzz1kz6w000001']) expect(schrittFehler('fahrzeugdaten', daten({ vin })), vin).toEqual([]);
    for (const vin of ['WVWZZZ1KZ6W00000', 'WVWZZZ1KZ6W00000O']) expect(schrittFehler('fahrzeugdaten', daten({ vin }))[0]?.feld, vin).toBe('fin');
  });
});

describe('Satz in der Leiste', () => {
  it('nennt eine Lücke mit ihrer Meldung und mehrere mit den Namen der Felder', () => {
    expect(fehltSatz([])).toBe('');
    expect(fehltSatz(kontaktFehler(daten({ city: '' })))).toBe('Bitte geben Sie Ihren Ort ein.');
    expect(fehltSatz(kontaktFehler(daten({ lastName: '', email: 'erika@', city: '' })))).toBe('Bitte ergänzen oder prüfen Sie: Nachname, E-Mail-Adresse und Ort.');
  });
});
