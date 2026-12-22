import { describe, expect, it } from 'vitest';

import codeLinesJson from '../../content/code-lines.json';
import type { CodeLine } from '@/lib/types';
import { codeFundstellen, FUNDSTELLE_ALLGEMEIN, fundstellenBild, nachweisSaetze } from './codelinie-weg';

/* Weg zum Schlüssel auf der Herstellerseite (M3-T04): Fundstelle und Berechtigungsnachweis (R13).
 * Erfundene Testdaten aus den Musterlinien (G4). */

const MUSTER = codeLinesJson as CodeLine[];
const linie = (i: number, felder: Partial<CodeLine> = {}): CodeLine => ({ ...MUSTER[i], example: false, ...felder });
const kontext = { alle: [] as CodeLine[], versand: [] };

describe('Fundstelle des Codes', () => {
  it('nimmt gepflegte Hinweise der Linien ohne Dopplung, höchstens drei', () => {
    const hinweis = 'Der Code steht auf der Stirnseite des Zylinders.';
    const saetze = codeFundstellen([linie(0, { codeHint: hinweis }), linie(1, { codeHint: hinweis })], kontext);
    expect(saetze.filter((satz) => satz === hinweis)).toHaveLength(1);
    expect(saetze.length).toBeLessThanOrEqual(3);
  });

  it('nennt den Satz der Rubrikdaten, wenn weder Ratgeber noch Linie etwas sagen', () => {
    expect(codeFundstellen([linie(0, { codeHint: '' })], kontext)).toEqual([FUNDSTELLE_ALLGEMEIN]);
  });

  it('zeigt ein Bild nur, wenn eine Linie eines trägt', () => {
    expect(fundstellenBild([linie(0)])).toBeUndefined();
  });
});

describe('Berechtigungsnachweis (R13)', () => {
  it('ohne Direktkauf: Bestätigung in der Anfrage', () => {
    expect(nachweisSaetze([linie(0, { availability: 'auf-anfrage' })]).join(' ')).toContain(
      'In Ihrer Anfrage bestätigen Sie, dass Sie den Schlüssel nachmachen lassen dürfen.',
    );
  });

  it('mit Pflichtfoto: nennt die Linien und die Sicherungskarte', () => {
    const text = nachweisSaetze([linie(0, { availability: 'lieferbar', photoUpload: 'pflicht' })]).join(' ');
    expect(text).toContain('brauchen wir die Sicherungskarte von vorn und von hinten');
    expect(text).toContain('Die Karte zeigt, dass Sie diesen Schlüssel bestellen dürfen.');
  });

  it('ohne Pflichtfoto: Fertigung nur nach Code, Karte bei geschütztem Profil', () => {
    const text = nachweisSaetze([linie(0, { availability: 'lieferbar', photoUpload: 'optional' })]).join(' ');
    expect(text).toContain('Wir fertigen nur nach dem Code');
    expect(text).toContain('Bei geschütztem Profil');
  });
});
