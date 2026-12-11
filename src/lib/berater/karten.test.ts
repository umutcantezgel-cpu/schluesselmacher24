import { describe, expect, it } from 'vitest';

import { dateiZuKarten, istInterneAdresse, klartext, KARTE_MAX } from './karten';

const KOPF = '---\ntitel: Zylinder\nstufe: 2\nlink: /bks-pz-88\nstichworte: Zylinder, Maß\n---\n';

describe('Gedächtnisdateien (A-125)', () => {
  it('zerlegt je Abschnitt in eine Karte, Vorspann mit dem Dateititel', () => {
    const karten = dateiZuKarten(`${KOPF}Kurz vorab.\n\n## Messen\nVon der Mitte der **Schraube** messen.\n\n## Leer\n\n`, 'themen/zylinder.md');
    expect(karten.map((k) => [k.id, k.titel, k.text])).toEqual([
      ['themen/zylinder#0', 'Zylinder', 'Kurz vorab.'],
      ['themen/zylinder#1', 'Zylinder: Messen', 'Von der Mitte der Schraube messen.'],
    ]);
    expect(karten[0]).toMatchObject({ stufe: 2, link: '/bks-pz-88', stichworte: ['zylinder', 'maß'] });
  });

  it('verlangt Kopf, Titel, Stufe 1 oder 2 und eine interne Adresse', () => {
    expect(() => dateiZuKarten('## Ohne Kopf\nText', 'a.md')).toThrow(/Kopf/);
    expect(() => dateiZuKarten('---\nstufe: 2\nlink: /\n---\nText', 'a.md')).toThrow(/titel/);
    expect(() => dateiZuKarten('---\ntitel: A\nstufe: 3\nlink: /\n---\nText', 'a.md')).toThrow(/stufe/);
    expect(() => dateiZuKarten('---\ntitel: A\nstufe: 2\nlink: https://example.org\n---\nText', 'a.md')).toThrow(/interne/);
  });

  it('weist externe Adressen und zu lange Abschnitte ab', () => {
    expect(() => dateiZuKarten(`${KOPF}## A\nSiehe https://example.org`, 'a.md')).toThrow(/externe/);
    expect(() => dateiZuKarten(`${KOPF}## A\n${'x'.repeat(KARTE_MAX + 1)}`, 'a.md')).toThrow(/länger/);
  });

  it('entfernt Auszeichnung, Kommentare und HTML', () => {
    expect(klartext('<!-- quelle: x -->\n- **Fett** und [Link](/a)\n> Zitat <b>x</b>')).toBe('Fett und Link\nZitat x');
  });

  it('erkennt nur Pfade der eigenen Seite als intern', () => {
    for (const ja of ['/', '/bks-pz-88', '/bks-pz-88?groesse=31-40', '/service-und-termin/kontakt#formular']) expect(istInterneAdresse(ja)).toBe(true);
    for (const nein of ['//evil.example', 'https://example.org', 'javascript:alert(1)', '/a b', '/\\evil', 'mailto:a@b.de', '']) {
      expect(istInterneAdresse(nein)).toBe(false);
    }
  });
});
