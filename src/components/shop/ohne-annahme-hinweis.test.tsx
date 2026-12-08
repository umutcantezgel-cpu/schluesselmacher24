import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { OHNE_SPEICHER } from '@/lib/server/ohne-speicher';
import type { CompanyProfile } from '@/lib/types';

import { KONTAKT_PFAD, OHNE_ANNAHME_TITEL, OhneAnnahmeHinweis, kontaktWegeOhneAnnahme } from './ohne-annahme-hinweis';

/*
 * Hinweis vor dem Absenden im Schaufenster (A-119, V-10): derselbe Wortlaut wie die Ablehnung beim Absenden
 * (OHNE_SPEICHER) und nur Wege, die ankommen. Erfundene Kontaktdaten (G4).
 */

const platzhalter = defaults.settings().company;
const gepflegt: CompanyProfile = {
  ...platzhalter,
  legalName: 'Testbetrieb',
  owner: 'Erika Muster',
  street: 'Teststraße 1',
  postalCode: '12345',
  city: 'Teststadt',
  phone: '01234 567890',
  email: 'test@example.org',
  isPlaceholder: false,
};

describe('kontaktWegeOhneAnnahme', () => {
  it('mit gepflegten Angaben: Anruf, E-Mail, dann die Kontaktseite', () => {
    expect(kontaktWegeOhneAnnahme(gepflegt)).toEqual([
      { art: 'telefon', href: 'tel:+491234567890', label: '01234 567890' },
      { art: 'email', href: 'mailto:test@example.org', label: 'test@example.org' },
      { art: 'seite', href: KONTAKT_PFAD, label: 'Alle Kontaktwege' },
    ]);
  });

  it('mit Platzhaltern nur die Kontaktseite, nie ein Platzhalter als Link', () => {
    const wege = kontaktWegeOhneAnnahme(platzhalter);
    expect(wege).toEqual([{ art: 'seite', href: KONTAKT_PFAD, label: 'Alle Kontaktwege' }]);
    expect(JSON.stringify(wege)).not.toContain('Platzhalter');
  });

  it('eine Nummer, die sich nicht sicher wählen lässt, erscheint nicht als Anruf', () => {
    const wege = kontaktWegeOhneAnnahme({ ...gepflegt, phone: 'nach Vereinbarung' });
    expect(wege.map((w) => w.art)).toEqual(['email', 'seite']);
  });

  it('eine E-Mail ohne @ entfällt', () => {
    expect(kontaktWegeOhneAnnahme({ ...gepflegt, email: 'keine Angabe' }).map((w) => w.art)).toEqual(['telefon', 'seite']);
  });
});

describe('OhneAnnahmeHinweis', () => {
  it('nennt die Ablehnung im Wortlaut von OHNE_SPEICHER und die Wege als Links', () => {
    const html = renderToStaticMarkup(<OhneAnnahmeHinweis company={gepflegt} />);
    expect(html).toContain(OHNE_ANNAHME_TITEL);
    expect(html).toContain(OHNE_SPEICHER);
    expect(html).toContain('href="tel:+491234567890"');
    expect(html).toContain('href="mailto:test@example.org"');
    expect(html).toContain(`href="${KONTAKT_PFAD}"`);
    // Ruhiger Hinweis (role note), kein Formular als Ausweg: Formulare nimmt die Seite dann ebenfalls nicht an.
    expect(html).toContain('role="note"');
    expect(html).not.toContain('/service-und-termin/anfrage');
  });

  it('verspricht nichts, was die Seite nicht hat: keine Zeitangabe, keine Erreichbarkeit (R9)', () => {
    const text = renderToStaticMarkup(<OhneAnnahmeHinweis company={gepflegt} />).replace(/<[^>]+>/g, ' ');
    expect(text).not.toMatch(/24 Stunden|24\/7|rund um die Uhr|sofort|bald/i);
  });
});
