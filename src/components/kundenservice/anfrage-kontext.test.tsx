import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { ablaufWerte } from '@/lib/kundenservice/ablauf';
import { ABSCHLUSS_TEXT, ANTWORTWEG_SATZ } from '@/lib/kundenservice/wege';
import type { Rubrik } from '@/lib/types';

vi.mock('@/lib/data', () => ({
  getSettings: async () => defaults.settings(),
  getRubriken: async () => defaults.rubriken(),
  getRubrik: async (id: string) => defaults.rubriken().find((r) => r.id === id) ?? null,
}));

const { AnfrageKontext, AllgemeinerAnfrageKontext, RubrikAnfrageKontext } = await import('./anfrage-kontext');

const rubrik = (id: string): Rubrik => defaults.rubriken().find((r) => r.id === id)!;
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('AnfrageKontext (M2-T06)', () => {
  it('zeigt Schritte, Unterlagen, Nachweis, Abschluss und Antwortweg der Rubrik', () => {
    const autoschluessel = rubrik('autoschluessel');
    const html = renderToStaticMarkup(<AnfrageKontext rubrik={autoschluessel} werte={ablaufWerte(defaults.settings())} />);
    const inhalt = text(html);
    expect(html).toContain('So läuft Ihre Anfrage ab');
    for (const schritt of autoschluessel.ablauf) expect(inhalt).toContain(schritt.titel);
    expect(html.match(/<li /g)).toHaveLength(autoschluessel.ablauf.length);
    expect(inhalt).toContain('Fahrzeugschein, Fotos des Schlüssels');
    expect(inhalt).toContain('Fahrzeugschein auf den Besteller oder Vollmacht');
    expect(inhalt).toContain(ABSCHLUSS_TEXT['termin-anzahlung'].satz);
    expect(inhalt).toContain(ANTWORTWEG_SATZ);
    expect(html).toContain('href="/service-und-termin/terminstatus"');
    // Keine offenen Platzhalter aus den Schritten
    expect(inhalt).not.toMatch(/\{[a-z]+\}/);
  });

  it('lässt die Schritte weg, wenn die Seite sie selbst zeigt, und Unterlagen, wenn keine verlangt sind', () => {
    const html = renderToStaticMarkup(<AnfrageKontext rubrik={rubrik('beratung')} werte={{}} mitSchritten={false} />);
    expect(html).not.toContain('<ol');
    expect(html).not.toContain('Unterlagen');
    expect(text(html)).toContain('Kein Nachweis beim Absenden');
    expect(text(html)).toContain(ABSCHLUSS_TEXT.beratung.satz);
  });

  it('zeigt beim Gehäuse den heutigen Abschluss (Anfrage bis zur Freigabe, A-036)', () => {
    const html = renderToStaticMarkup(<AnfrageKontext rubrik={rubrik('autoschluessel-gehaeuse')} werte={{}} />);
    expect(text(html)).toContain(ABSCHLUSS_TEXT.anfrage.titel);
    expect(text(html)).not.toContain(ABSCHLUSS_TEXT['angebot-zahlungslink'].titel);
  });

  it('entfällt, solange die Rubrik nicht live ist', async () => {
    expect(await RubrikAnfrageKontext({ id: 'transponder-kopie' })).toBeNull();
    expect(await RubrikAnfrageKontext({ id: 'gibt-es-nicht' })).toBeNull();
    expect(await RubrikAnfrageKontext({ id: 'fahrradschluessel' })).not.toBeNull();
  });
});

describe('AllgemeinerAnfrageKontext (M2-T06)', () => {
  it('nennt den Antwortweg und nur die Wege mit Nachweis', async () => {
    const html = renderToStaticMarkup(await AllgemeinerAnfrageKontext());
    const inhalt = text(html);
    expect(inhalt).toContain(ANTWORTWEG_SATZ);
    expect(inhalt).toContain('Sicherungskarte bei geschützten Profilen');
    expect(inhalt).not.toContain('Kein Nachweis nötig');
    expect(html).toContain('href="/autoschluessel"');
    expect(html).toContain('href="/schluessel-nach-code"');
    expect(html).not.toContain('href="/shop"');
  });
});
