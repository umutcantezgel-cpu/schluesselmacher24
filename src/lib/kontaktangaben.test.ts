import { describe, expect, it } from 'vitest';

import { contactSchema } from '@/lib/server/record-schema';

import { emailFehler, kontaktMeldung, kontaktVollstaendig, telefonFehler } from './kontaktangaben';

/* Eine Regel für alle Anfrage-Formulare (REQ-08). Alle Angaben sind erfunden. */

const KONTAKT = { vorname: 'Erika', nachname: 'Muster', email: 'erika@example.org', telefon: '06441 123456' };
const EMAIL = 'Bitte prüfen Sie die E-Mail-Adresse. Sie hat ein @ und endet zum Beispiel auf .de.';
const TELEFON = 'Bitte geben Sie die Telefonnummer vollständig mit Vorwahl ein.';

describe('Kontaktangaben (REQ-08)', () => {
  // Was hier durchgeht, darf der Server nicht erst beim Absenden ablehnen, und umgekehrt.
  it.each([
    ['X', 'Ö', 'erika@example.org'], ['Li', "O'Neil", "o'neil+auto@mail.example.org"], [' A ', 'van der Berg', ' a@b.de '],
    ['Erika', 'Muster', 'test@test'], ['Erika', 'Muster', 'erika@example.o'], ['Erika', 'Muster', 'erika@exämple.org'], [' ', 'Muster', 'a@b.de'], ['Erika', '', 'a@b.de'],
  ])('„%s %s“, %s: Formular und Server urteilen gleich', (vorname, nachname, email) => {
    const server = contactSchema.safeParse({ firstName: vorname, lastName: nachname, email, phone: KONTAKT.telefon, country: 'Deutschland' }).success;
    expect(kontaktVollstaendig({ ...KONTAKT, vorname, nachname, email })).toBe(server);
  });

  it('Ein leeres Feld ist offen, nicht falsch; ungültige Angaben haben je einen Satz', () => {
    for (const leer of ['', '  ']) {
      expect(emailFehler(leer)).toBeUndefined();
      expect(telefonFehler(leer)).toBeUndefined();
      expect(kontaktVollstaendig({ ...KONTAKT, email: leer })).toBe(false);
      expect(kontaktVollstaendig({ ...KONTAKT, telefon: leer })).toBe(false);
    }
    expect(emailFehler('test@test')).toBe(EMAIL);
    for (const telefon of ['12345', '------', 'keins']) expect(telefonFehler(telefon), telefon).toBe(TELEFON);
    for (const telefon of ['123456', '+49 (0) 6441/12-34']) expect(telefonFehler(telefon), telefon).toBeUndefined();
  });

  it('Der Knopf nennt den Grund erst, wenn nichts mehr fehlt, und dann den ersten', () => {
    expect(kontaktMeldung(KONTAKT)).toBeUndefined();
    expect(kontaktMeldung({ ...KONTAKT, email: 'test@test', telefon: '' })).toBeUndefined();
    expect(kontaktMeldung({ ...KONTAKT, email: 'test@test', telefon: '12345' })).toBe(EMAIL);
    expect(kontaktMeldung({ ...KONTAKT, telefon: '12345' })).toBe(TELEFON);
  });
});
