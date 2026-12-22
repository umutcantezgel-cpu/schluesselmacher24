import { describe, expect, it } from 'vitest';

import { formatCents } from '@/lib/format';
import type { PriceQuote, SummarySection } from '@/lib/types';

import { anfrageTeamNotizen, anfrageZusammenfassung } from './autoschluessel-buchung';

/* Zusammenfassung der kostenlosen Autoschlüssel-Anfrage (REQ-08 bis REQ-10): Der Kunde sieht sie auf seiner
   Vorgangsseite, das Team im Backend und im Vorgangsblatt. */

const angaben = { leistung: 'Zweitschlüssel anfertigen', marke: 'Volkswagen', modell: 'Golf' };
const quote: PriceQuote = { mode: 'fest', priceCents: 24_900, depositCents: 4_990, slotMinutes: 60, leadTimeDays: 7, requiresVehicleOnSite: true };

const kontakt = (anliegen: string): SummarySection => ({ title: 'Kontakt', rows: [{ label: 'Ort', value: 'Wetzlar' }, { label: 'Ihr Anliegen', value: anliegen }] });

describe('Zusammenfassung der kostenlosen Anfrage', () => {
  it('endet mit „Preis: Auf Anfrage“ und nennt keinen Betrag, auch keinen aus dem Browser', () => {
    const summary = anfrageZusammenfassung([{ title: 'Preis und Anzahlung', rows: [{ label: 'Gesamtpreis', value: '1,00 €' }] }, kontakt('Bitte melden')], angaben, quote);
    expect(summary.map((a) => a.title)).toEqual(['Leistung und Fahrzeug', 'Kontakt', 'Preis']);
    expect(summary.at(-1)?.rows[0]).toEqual({ label: 'Preis', value: 'Auf Anfrage' });
    expect(JSON.stringify(summary)).not.toMatch(/€|Orientierung/);
  });

  it('setzt „Fahrzeug beim Termin“ aus den Stammdaten statt aus dem Browser', () => {
    const browser: SummarySection[] = [{ title: 'Schlüssel und Leistung', rows: [{ label: 'Fahrzeug beim Termin', value: 'frei erfunden' }] }];
    expect(anfrageZusammenfassung(browser, angaben, quote)[1].rows).toEqual([{ label: 'Fahrzeug beim Termin', value: 'wird benötigt' }]);
    expect(anfrageZusammenfassung(browser, angaben, { requiresVehicleOnSite: false })[1].rows).toEqual([
      { label: 'Fahrzeug beim Termin', value: 'nicht zwingend nötig' },
    ]);
  });

  it('schreibt ein leeres Anliegen als „kein Anliegen angegeben“ und lässt ein kurzes stehen', () => {
    const wert = (anliegen: string) => anfrageZusammenfassung([kontakt(anliegen)], angaben, quote)[1].rows[1].value;
    expect(wert('')).toBe('kein Anliegen angegeben');
    expect(wert('   ')).toBe('kein Anliegen angegeben');
    expect(wert('Klemmt')).toBe('Klemmt');
  });

  it('nennt den nachzureichenden Nachweis nur nach der Prüfung des Servers', () => {
    const gefaelscht: SummarySection = { title: 'Nachweis', rows: [{ label: 'Zulassungsbescheinigung Teil I', value: 'liegt vor' }] };
    const fehlt = anfrageZusammenfassung([gefaelscht], angaben, { ...quote, nachweisFehlt: true });
    expect(fehlt.find((a) => a.title === 'Nachweis')?.rows).toEqual([{ label: 'Zulassungsbescheinigung Teil I', value: 'fehlt noch, vor der Fertigung nötig' }]);
    expect(anfrageZusammenfassung([gefaelscht], angaben, quote).some((a) => a.title === 'Nachweis')).toBe(false);
  });
});

describe('Interne Notizen zur Anfrage', () => {
  it('nennen dem Team den fehlenden Nachweis und den Preis aus den Preisregeln', () => {
    expect(anfrageTeamNotizen(quote, true)).toEqual([
      'Nachweis fehlt, vor der Fertigung anfordern (Fahrzeugschein).',
      `Preis laut Preisregeln, nur intern zur Orientierung: ${formatCents(24_900)}.`,
    ]);
    expect(anfrageTeamNotizen({ ...quote, mode: 'pruefung', priceCents: undefined }, false)).toEqual([]);
  });
});
