import { describe, expect, it } from 'vitest';

import {
  anzahlFehler,
  betragFehler,
  masseAusText,
  masseFehler,
  masseZuText,
  preisstandFehler,
  preisstandNachAenderung,
  pz88Abgleich,
  schluesselSpanneFehler,
  type SystemPflege,
} from './pflege';

/*
 * Bausteine der Pflege im Admin (Paket B28-PZ88-02): Maße als Text, Beträge, Schlüsselzahlen und Preisstand,
 * jeweils mit Meldung im Klartext. Die Regeln der Stufen sind erfunden wie bei PZ 88 (Grundmaß 30, Stufe 5,
 * erste Stufe ab 35); Preise kommen hier nicht vor.
 */

const STUFEN = { grundMm: 30, stufeMm: 5, ersteStufeAbMm: 35 };

describe('Maße als Text', () => {
  it('liest Komma, Semikolon und Leerzeichen und schreibt „27, 31, 35“', () => {
    expect(masseAusText('27, 31, 35')).toEqual({ werte: [27, 31, 35] });
    expect(masseAusText(' 27;31  35 ')).toEqual({ werte: [27, 31, 35] });
    expect(masseZuText([27, 31, 35])).toBe('27, 31, 35');
    expect(masseAusText(masseZuText([30, 35, 40, 45, 50, 55, 60, 65, 70]))).toEqual({ werte: [30, 35, 40, 45, 50, 55, 60, 65, 70] });
  });

  it.each([
    ['', 'mindestens ein Maß'],
    ['   ', 'mindestens ein Maß'],
    [undefined, 'mindestens ein Maß'],
    ['30, 35,5', '„35,5“ ist kein Maß in ganzen Millimetern'],
    ['30, 35mm', '„35mm“ ist kein Maß in ganzen Millimetern'],
    ['30, -35', '„-35“ ist kein Maß'],
    ['5, 30', '5 mm liegt außerhalb des Bereichs'],
    ['30, 250', '250 mm liegt außerhalb des Bereichs'],
    ['30, 35, 35, 40', '35 mm steht doppelt'],
    ['30, 40, 35', 'Bitte die Maße aufsteigend eintragen: 35 mm steht hinter 40 mm'],
  ])('lehnt „%s“ ab', (text, meldung) => {
    const gelesen = masseAusText(text);
    expect('fehler' in gelesen && gelesen.fehler).toContain(meldung);
  });

  it('prüft die Preisstufen: ab der ersten Stufe nur im Raster, darunter frei (27 und 31 mm bei PZ 88)', () => {
    expect(masseFehler('27, 31, 35, 40, 80', STUFEN)).toBeNull();
    expect(masseFehler('30, 37', STUFEN)).toBe('37 mm passt nicht in die Preisstufen: Ab 35 mm sind nur Maße im 5-mm-Raster möglich (35, 40, 45 …).');
    expect(masseFehler('30, 30', STUFEN)).toContain('30 mm steht doppelt');
  });
});

describe('Beträge und Schlüsselzahlen', () => {
  it('Beträge: Pflicht, nicht negativ, höchstens zwei Nachkommastellen', () => {
    expect(betragFehler(29.9)).toBeNull();
    expect(betragFehler(0)).toBeNull();
    expect(betragFehler(null)).toBe('Bitte einen Betrag eintragen.');
    expect(betragFehler(-0.01)).toBe('Negative Preise gibt es nicht. Bitte einen Betrag ab 0 eintragen.');
    expect(betragFehler(29.999)).toBe('Bitte höchstens zwei Nachkommastellen verwenden.');
    expect(betragFehler('abc')).toContain('Betrag in Euro');
  });

  it('Schlüsselzahlen: ganze Zahl im Bereich, mindestens ≤ höchstens', () => {
    expect(anzahlFehler(3, 0, 20)).toBeNull();
    expect(anzahlFehler(2.5, 0, 20)).toBe('Bitte eine ganze Zahl eintragen.');
    expect(anzahlFehler(0, 1, 100)).toBe('Bitte eine Zahl von 1 bis 100 eintragen.');
    expect(anzahlFehler(undefined, 1, 100)).toBe('Bitte eine Zahl eintragen.');
    expect(schluesselSpanneFehler(1, 50)).toBeNull();
    expect(schluesselSpanneFehler(3, 3)).toBeNull();
    expect(schluesselSpanneFehler(5, 3)).toBe(
      '„Schlüssel höchstens“ (3) liegt unter „Schlüssel mindestens“ (5). Bitte die Höchstzahl erhöhen oder die Mindestzahl senken.',
    );
    // Fehlt eine der Zahlen, meldet das schon ihr eigenes Feld.
    expect(schluesselSpanneFehler(undefined, 3)).toBeNull();
  });
});

describe('Preisstand', () => {
  it('nur ein gültiges Datum JJJJ-MM-TT', () => {
    expect(preisstandFehler('2026-11-28')).toBeNull();
    expect(preisstandFehler('28.11.2026')).toContain('JJJJ-MM-TT');
    expect(preisstandFehler('2026-02-30')).toContain('JJJJ-MM-TT');
    expect(preisstandFehler('')).toContain('JJJJ-MM-TT');
  });

  const vorher: SystemPflege = {
    preisstand: '2026-11-28',
    doppelzylinder: 10,
    knaufzylinder: 20,
    halbzylinder: 5,
    gefahrenfunktionAufpreis: 1,
    verlaengerungJeStufeUndSeite: 2,
    schluesselInklusive: 3,
    schluesselPreis: 4,
    schluesselMin: 1,
    schluesselMax: 50,
    ausfuehrungen: [{ kennung: 'x', angeboten: true, aussenMm: '30' }],
  };

  it('zieht nach einer Preisänderung auf heute nach, wenn das Datum stehen bleibt', () => {
    expect(preisstandNachAenderung({ ...vorher, doppelzylinder: 11 }, vorher, '2026-12-01')).toBe('2026-12-01');
    expect(preisstandNachAenderung({ ...vorher, schluesselMax: 40 }, vorher, '2026-12-01')).toBe('2026-12-01');
  });

  it('behält ein selbst gesetztes Datum, den Stand ohne Preisänderung und den Startwert beim ersten Füllen', () => {
    expect(preisstandNachAenderung({ ...vorher, doppelzylinder: 11, preisstand: '2026-12-15' }, vorher, '2026-12-01')).toBe('2026-12-15');
    expect(preisstandNachAenderung({ ...vorher, ausfuehrungen: [{ kennung: 'x', angeboten: false, aussenMm: '30' }] }, vorher, '2026-12-01')).toBe('2026-11-28');
    expect(preisstandNachAenderung(vorher, undefined, '2026-12-01')).toBe('2026-11-28');
    expect(preisstandNachAenderung(vorher, {}, '2026-12-01')).toBe('2026-11-28');
  });
});

describe('Startwert-Abgleich BKS PZ 88 im Seed (REQ-23, REQ-26)', () => {
  const zeilen = [
    { id: 'a', kennung: 'doppel-standard', angeboten: true, aussenMm: '27, 31', innenMm: '27, 31' },
    { id: 'b', kennung: 'knauf', angeboten: false, aussenMm: '27, 31', innenMm: '27, 31' },
  ];
  const start = { schluesselPreis: 7.9 };

  it('ersetzt nur den früheren Startwert 14,90 € und nur, solange der Preis folgen darf', () => {
    expect(pz88Abgleich({ schluesselPreis: 14.9, ausfuehrungen: [zeilen[1]] }, start, true)).toEqual({ schluesselPreis: 7.9 });
    expect(pz88Abgleich({ schluesselPreis: 14.9, ausfuehrungen: [zeilen[1]] }, start, false)).toBeNull();
    for (const schluesselPreis of [15.9, 7.9, 0, null]) expect(pz88Abgleich({ schluesselPreis, ausfuehrungen: [zeilen[1]] }, start, true)).toBeNull();
  });

  it('entfernt nur die entfallene Ausführung ohne Gefahrenfunktion, alles andere bleibt wie gepflegt', () => {
    expect(pz88Abgleich({ schluesselPreis: 15.9, ausfuehrungen: zeilen }, start, true)).toEqual({ ausfuehrungen: [zeilen[1]] });
    expect(pz88Abgleich({ schluesselPreis: 14.9, ausfuehrungen: zeilen }, start, true)).toEqual({ schluesselPreis: 7.9, ausfuehrungen: [zeilen[1]] });
  });
});
