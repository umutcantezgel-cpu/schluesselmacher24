import { describe, expect, it } from 'vitest';

import {
  KONTO_ZIELE,
  LINK_GUELTIG_MS,
  SITZUNG_MS,
  emailSchluessel,
  erinnerungsgrenze,
  kontoVorgangHref,
  kontoZiel,
  loeschgrenze,
  loeschungAb,
} from './regeln';

describe('Fristen des Kundenkontos (E-14)', () => {
  it('Link 15 Minuten, Anmeldung 14 Tage', () => {
    expect(LINK_GUELTIG_MS).toBe(15 * 60 * 1000);
    expect(SITZUNG_MS).toBe(14 * 24 * 60 * 60 * 1000);
  });

  it('löscht 12 Monate nach der letzten Anmeldung und erinnert 30 Tage vorher', () => {
    const lauf = new Date('2027-12-22T02:17:00.000Z');
    expect(loeschgrenze(lauf).toISOString()).toBe('2026-12-22T02:17:00.000Z');
    expect(erinnerungsgrenze(lauf).toISOString()).toBe('2027-01-21T02:17:00.000Z');
    expect(loeschungAb(new Date('2026-12-22T09:00:00.000Z')).toISOString()).toBe('2027-12-22T09:00:00.000Z');
  });
});

describe('Vergleichswert der E-Mail-Adresse', () => {
  it('macht Groß- und Kleinschreibung und Leerraum am Rand gleich', () => {
    expect(emailSchluessel('  Erika.Muster@Example.COM ')).toBe('erika.muster@example.com');
  });

  it('lässt Platzhalterzeichen und fremde Zeichen, wie sie sind', () => {
    expect(emailSchluessel('a_b@example.com')).toBe('a_b@example.com');
    // Das Kelvinzeichen würde beim gewöhnlichen Kleinschreiben zu „k“ und träfe eine fremde Adresse.
    expect(emailSchluessel('eri\u212Aa@example.com')).toBe('eri\u212Aa@example.com');
    expect(emailSchluessel('MÜLLER@example.com')).toBe('mÜller@example.com');
  });
});

describe('Ziele', () => {
  it('nimmt nur Namen aus der Liste, sonst die Übersicht', () => {
    expect(kontoZiel('loeschen')).toBe('loeschen');
    for (const angabe of [undefined, null, 7, '', '//boese.example', 'https://boese.example', 'toString', '__proto__', ['loeschen']]) {
      expect(kontoZiel(angabe)).toBe('uebersicht');
    }
    for (const pfad of Object.values(KONTO_ZIELE)) expect(pfad).toMatch(/^\/konto(\/[a-z]+)?$/);
  });

  it('maskiert die Vorgangsnummer in der Adresse', () => {
    expect(kontoVorgangHref('SM24-B-2026-0007')).toBe('/konto/vorgang/SM24-B-2026-0007');
    expect(kontoVorgangHref('../kasse')).toBe('/konto/vorgang/..%2Fkasse');
  });
});
