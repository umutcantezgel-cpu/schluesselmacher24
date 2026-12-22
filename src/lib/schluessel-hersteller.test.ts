import { describe, expect, it } from 'vitest';

import { ANDERER_HERSTELLER, HERSTELLER_HINWEIS, SCHLUESSEL_HERSTELLER, SYSTEM_FELD, SYSTEM_HINWEIS, herstellerAusText } from './schluessel-hersteller';

describe('Hersteller für die Eingabe im Codeweg (REQ-14)', () => {
  it('nennt die Hersteller der Anforderung alphabetisch und ohne Doppelte', () => {
    for (const name of ['ABUS', 'ASSA ABLOY', 'BKS', 'BURG-WÄCHTER', 'CES', 'DOM', 'Eurolocks', 'EVVA', 'Gera', 'Huwil', 'ISEO', 'KESO', 'Ronis', 'WILKA', 'Winkhaus']) {
      expect(SCHLUESSEL_HERSTELLER).toContain(name);
    }
    expect([...SCHLUESSEL_HERSTELLER].sort((a, b) => a.localeCompare(b, 'de'))).toEqual(SCHLUESSEL_HERSTELLER);
    expect(new Set(SCHLUESSEL_HERSTELLER).size).toBe(SCHLUESSEL_HERSTELLER.length);
    // Der Auffangeintrag ist kein Hersteller; die Auswahl setzt ihn selbst ans Ende.
    expect(SCHLUESSEL_HERSTELLER).not.toContain(ANDERER_HERSTELLER);
  });

  it('der Hinweis nennt den Auffangeintrag im Wortlaut, das System ist freiwillig', () => {
    expect(HERSTELLER_HINWEIS).toContain(`„${ANDERER_HERSTELLER}“`);
    expect(SYSTEM_FELD).toContain('freiwillig');
    expect(SYSTEM_HINWEIS.replace(/\u00a0/g, ' ')).toContain('zum Beispiel BKS PZ 88 oder WILKA 3600');
  });

  it('erkennt den Hersteller am Textanfang, nicht mitten im Wort', () => {
    expect(herstellerAusText('BKS')).toBe('BKS');
    expect(herstellerAusText('burg-wächter Möbelschloss')).toBe('BURG-WÄCHTER');
    expect(herstellerAusText('Domino Schrank')).toBeUndefined();
    expect(herstellerAusText('Möbelschloss von ABUS')).toBeUndefined();
    expect(herstellerAusText('')).toBeUndefined();
  });
});
