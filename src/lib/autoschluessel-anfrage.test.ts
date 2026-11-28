import { describe, expect, it } from 'vitest';

import { istPartnerAnfrage } from './auftragsweg';
import {
  ANZAHLUNG_BEI_BUCHUNG,
  AUTOSCHLUESSEL_ANFRAGE_QUELLE,
  BAUJAHR_UNBEKANNT,
  anfrageKurz,
  anzahlungBeiBuchungText,
  anzahlungFuerBuchung,
  baujahrGueltig,
  baujahrText,
  buchungsQuote,
  freigabeZeilen,
  fruehestensTag,
  istAutoschluesselAnfrage,
  orientierungAbschnitt,
  orientierungText,
  restZahlartenText,
  terminBuchenPfad,
  terminFreigabeFehler,
  terminFreigabeOffen,
} from './autoschluessel-anfrage';
import { defaults } from './data/defaults';
import { formatCents } from './format';
import { unterlagenWeg } from './server/unterlagen-pflicht';

/* Autoschlüssel: erst kostenlos anfragen, später verbindlich buchen (B28-AUTO-01). */

const booking = defaults.settings().booking;
const anfrage = { kind: 'anfrage' as const, area: 'autoschluessel' as const, payload: { quelle: AUTOSCHLUESSEL_ANFRAGE_QUELLE } };

describe('Anzahlung in den Einstellungen (Briefing vom 28.11.2026)', () => {
  it('beträgt 49,90 € und ist nach den Grenzen zulässig', () => {
    expect(booking.depositCents).toBe(4_990);
    expect(booking.depositMinCents).toBeLessThanOrEqual(4_990);
    expect(booking.depositMaxCents).toBeGreaterThanOrEqual(4_990);
  });
});

describe('Anzahlung auf Marken- und Modellseiten (B28-AUTO-01B)', () => {
  it('nennt sie nur als Anzahlung der späteren verbindlichen Buchung laut Freigabe', () => {
    const text = anzahlungBeiBuchungText(booking.depositCents);
    expect(text.startsWith('Ihre Anfrage ist kostenlos und unverbindlich.')).toBe(true);
    expect(text).toContain('Eine Anzahlung fällt erst an, wenn Sie nach unserer Prüfung Ihren Termin verbindlich buchen.');
    expect(text).toContain(`Ihre Höhe nennen wir in der Freigabe, in der Regel ${formatCents(4_990)}.`);
    expect(text).toContain('angerechnet');
    expect(ANZAHLUNG_BEI_BUCHUNG).toBe('Anzahlung bei Buchung');
  });

  it('nimmt den Vorschlag, den auch die Freigabe nimmt, wenn das Team keine Anzahlung nennt', () => {
    expect(anzahlungBeiBuchungText(booking.depositCents)).toContain(formatCents(anzahlungFuerBuchung({ totalCents: 34_900 }, booking)));
  });
});

describe('kostenlose Anfrage', () => {
  it('erkennt nur die Anfrage aus dem Assistenten, nicht Termin, Motorrad oder die allgemeine Frage', () => {
    expect(istAutoschluesselAnfrage(anfrage)).toBe(true);
    expect(istAutoschluesselAnfrage({ ...anfrage, kind: 'termin' })).toBe(false);
    expect(istAutoschluesselAnfrage({ ...anfrage, payload: { quelle: 'motorrad' } })).toBe(false);
    expect(istAutoschluesselAnfrage({ ...anfrage, payload: {} })).toBe(false);
    expect(istAutoschluesselAnfrage({ ...anfrage, area: 'schluessel-nach-vorlage' })).toBe(false);
  });

  it('ist nie eine Partner-Anfrage mit Zahlungslink, auch wenn im Backend ein Partnerweg steht', () => {
    expect(istPartnerAnfrage({ ...anfrage, auftragsweg: 'partner' })).toBe(false);
    expect(istPartnerAnfrage({ kind: 'anfrage', area: 'autoschluessel', auftragsweg: 'partner', payload: {} })).toBe(true);
  });

  it('verlangt dieselben Unterlagen wie der Termin (eigener Weg der Pflichtregel)', () => {
    expect(unterlagenWeg(anfrage)).toBe('autoschluessel-anfrage');
  });

  it('kennt das Baujahr als Jahr oder „weiß ich nicht“, nie als freien Text', () => {
    expect(baujahrGueltig('2018')).toBe(true);
    expect(baujahrGueltig(BAUJAHR_UNBEKANNT)).toBe(true);
    for (const falsch of ['', '18', '20188', '<b>', null, 2018]) expect(baujahrGueltig(falsch)).toBe(false);
    expect(baujahrText(BAUJAHR_UNBEKANNT)).toBe('weiß ich nicht');
    expect(baujahrText('2018')).toBe('2018');
  });

  it('nennt den Preis aus den Preisregeln nur zur Orientierung, nie als Zusage', () => {
    expect(orientierungText({ mode: 'fest', priceCents: 24_900 })).toBe(formatCents(24_900));
    expect(orientierungText({ mode: 'rahmen', priceFromCents: 19_900, priceToCents: 29_900 })).toBe(`${formatCents(19_900)} bis ${formatCents(29_900)}`);
    expect(orientierungText({ mode: 'rahmen', priceFromCents: 19_900 })).toBe(`ab ${formatCents(19_900)}`);
    expect(orientierungText({ mode: 'pruefung' })).toBeNull();
    const abschnitt = orientierungAbschnitt({ mode: 'fest', priceCents: 24_900 });
    expect(abschnitt.title).toContain('unverbindliche Orientierung');
    expect(abschnitt.rows).toContainEqual({ label: 'Verbindlicher Preis', value: 'Den verbindlichen Preis nennen wir nach Prüfung.' });
    expect(abschnitt.rows).toContainEqual({ label: 'Kosten der Anfrage', value: 'keine, die Anfrage ist kostenlos und unverbindlich' });
  });

  it('liest Leistung und Fahrzeug aus den Zeilen der Stammdaten; die Modellangabe des Kunden bleibt getrennt', () => {
    const kurz = anfrageKurz([
      { title: 'Leistung und Fahrzeug', rows: [{ label: 'Gewünschte Leistung', value: 'Zweitschlüssel anfertigen' }, { label: 'Marke', value: 'Volkswagen' }] },
      { title: 'Fahrzeug', rows: [{ label: 'Modell (Angabe des Kunden)', value: 'Golf Country' }] },
    ]);
    expect(kurz).toEqual({ leistung: 'Zweitschlüssel anfertigen', fahrzeug: 'Volkswagen', modellKunde: 'Golf Country' });
  });
});

describe('Terminfreigabe und Buchung', () => {
  it('prüft Gesamtpreis und Anzahlung des Teams', () => {
    expect(terminFreigabeFehler(undefined, booking)).toContain('Gesamtpreis');
    expect(terminFreigabeFehler({ totalCents: 0 }, booking)).toContain('Gesamtpreis');
    expect(terminFreigabeFehler({ totalCents: 34_900 }, booking)).toBeNull();
    expect(terminFreigabeFehler({ totalCents: 34_900, depositCents: 4_990 }, booking)).toBeNull();
    expect(terminFreigabeFehler({ totalCents: 34_900, depositCents: 0 }, booking)).toContain('größer als 0');
    expect(terminFreigabeFehler({ totalCents: 3_000, depositCents: 4_990 }, booking)).toContain('nicht höher');
    expect(terminFreigabeFehler({ totalCents: 34_900, depositCents: booking.depositMaxCents + 1 }, booking)).toContain('höchstens');
    expect(terminFreigabeFehler({ totalCents: 34_900, depositCents: booking.depositMinCents - 1 }, booking)).toContain('mindestens');
    // Deckt die Anzahlung den ganzen (kleinen) Gesamtpreis, ist sie zulässig.
    expect(terminFreigabeFehler({ totalCents: 3_000, depositCents: 3_000 }, booking)).toBeNull();
  });

  it('nimmt ohne Angabe die Anzahlung aus den Einstellungen, höchstens den Gesamtpreis', () => {
    expect(anzahlungFuerBuchung({ totalCents: 34_900 }, booking)).toBe(4_990);
    expect(anzahlungFuerBuchung({ totalCents: 34_900, depositCents: 7_000 }, booking)).toBe(7_000);
    expect(anzahlungFuerBuchung({ totalCents: 3_000 }, booking)).toBe(3_000);
  });

  it('baut den verbindlichen Festpreis mit Anzahlung und Rest; Terminlänge und Vorlauf aus den Preisregeln', () => {
    const basis = { slotMinutes: 90, leadTimeDays: 7, requiresVehicleOnSite: true };
    expect(buchungsQuote({ totalCents: 34_900 }, booking, basis)).toEqual({
      mode: 'fest',
      priceCents: 34_900,
      depositCents: 4_990,
      remainderCents: 29_910,
      ...basis,
    });
    expect(buchungsQuote({}, booking, basis)).toBeNull();
  });

  it('ist nur freigegeben und mit Gesamtpreis buchbar', () => {
    const v = { ...anfrage, status: 'freigegeben' as const, terminFreigabe: { totalCents: 34_900 } };
    expect(terminFreigabeOffen(v)).toBe(true);
    expect(terminFreigabeOffen({ ...v, status: 'in-pruefung' })).toBe(false);
    expect(terminFreigabeOffen({ ...v, terminFreigabe: {} })).toBe(false);
    expect(terminFreigabeOffen({ ...v, kind: 'termin' })).toBe(false);
  });

  it('führt den persönlichen Link auf die Buchungsseite, mit Kennung und Link-Schlüssel', () => {
    expect(terminBuchenPfad('42', 'abc_-1')).toBe('/autoschluessel/termin-buchen/42?t=abc_-1');
  });

  it('liest „frühestens ab“ als Tag in deutscher Zeit', () => {
    expect(fruehestensTag('2026-12-03')).toBe('2026-12-03');
    // Ein im Backend gewählter Tag kommt als Mitternacht deutscher Zeit (in UTC der Vortag) oder als Mittag.
    expect(fruehestensTag('2026-12-02T23:00:00.000Z')).toBe('2026-12-03');
    expect(fruehestensTag('2026-12-03T12:00:00.000Z')).toBe('2026-12-03');
    expect(fruehestensTag(null)).toBeUndefined();
    expect(fruehestensTag('kein Datum')).toBeUndefined();
  });

  it('nennt die Zahlart des Rests nur, wenn das Team sie angibt', () => {
    expect(restZahlartenText(['bar', 'karte'])).toBe('bar oder mit Karte');
    expect(restZahlartenText(['bar', 'karte', 'ueberweisung'])).toBe('bar, mit Karte oder per Überweisung');
    expect(restZahlartenText(['scheck'])).toBeNull();
    expect(restZahlartenText(undefined)).toBeNull();
  });

  it('zeigt in Mail und Buchungsseite nur, was feststeht', () => {
    expect(freigabeZeilen(undefined)).toEqual([]);
    expect(freigabeZeilen({ totalCents: 34_900, depositCents: 4_990, restMethods: ['bar'], earliestDate: '2026-12-03' })).toEqual([
      ['Verbindlicher Gesamtpreis', formatCents(34_900)],
      ['Anzahlung bei der Terminbuchung', formatCents(4_990)],
      ['Rest beim Termin', formatCents(29_910)],
      ['Zahlart des Rests', 'bar'],
      ['Termin frühestens ab', expect.stringContaining('3. Dezember 2026')],
    ]);
  });
});
