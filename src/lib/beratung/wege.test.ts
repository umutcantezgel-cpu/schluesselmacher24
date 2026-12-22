import { describe, expect, it } from 'vitest';

import { BERATUNGSWEGE, KARTEN_LINK_HINWEIS, KARTEN_LINK_TEXT } from './wege';

const alles = [...BERATUNGSWEGE.flatMap((weg) => [weg.titel, weg.text ?? '']), KARTEN_LINK_TEXT, KARTEN_LINK_HINWEIS].join('\n');
const weg = (wert: string) => BERATUNGSWEGE.find((w) => w.wert === wert);

describe('Beratungswege (REQ-45)', () => {
  it('nennt Hauptstelle, vor Ort, Telefon, das kostenpflichtige Gespräch und den schriftlichen Weg, jeden einmal', () => {
    expect(BERATUNGSWEGE.map((w) => w.wert)).toEqual(['werkstatt', 'vor-ort', 'telefon', 'ausfuehrlich', 'schriftlich']);
  });

  it('bietet weder Videochat noch Videoanruf an', () => {
    expect(alles).not.toMatch(/video|chat/i);
  });

  it('sagt beim Telefon, dass es nur einen Überblick und keine Planung gibt', () => {
    expect(weg('telefon')?.text).toContain('allgemeiner Überblick');
    expect(weg('telefon')?.text).toContain('keine ausführliche Planung');
  });

  it('nennt für das kostenpflichtige Gespräch keinen Betrag', () => {
    expect(weg('ausfuehrlich')?.titel).toContain('kostenpflichtig');
    expect(weg('ausfuehrlich')?.text).toContain('Preis auf Anfrage');
    expect(alles).not.toMatch(/\d|€|Euro/);
  });

  it('verspricht kein Ladenlokal: Die Hauptstelle berät nur nach Termin', () => {
    expect(weg('werkstatt')?.text).toContain('nur nach Terminvereinbarung');
  });
});
