import { describe, expect, it } from 'vitest';

import type { Karte } from './karten';
import { falten, indexBauen, stamm, suchen, woerter } from './suche';

const karte = (id: string, titel: string, text: string, stufe: 1 | 2 | 3 = 2, stichworte: string[] = []): Karte => ({
  id,
  stufe,
  titel,
  text,
  link: '/',
  stichworte,
});

const KARTEN = [
  karte('kern', 'Kern', 'Zylinder, Schlüssel, Versand und Preise.', 1),
  karte('messen', 'Zylinder messen', 'Messen Sie von der Mitte der Befestigungsschraube bis zur Kante des Beschlags.', 2, ['maß', 'länge']),
  karte('gefahr', 'Gefahrenfunktion', 'Mit Gefahrenfunktion schließt der Zylinder auch, wenn innen ein Schlüssel steckt.'),
  karte('3140', 'BKS PZ88 31/40: Preise', 'Verschiedenschließend, ohne Gefahrenfunktion: 18,90 €', 3, ['31/40']),
  karte('3535', 'BKS PZ88 35/35: Preise', 'Verschiedenschließend, ohne Gefahrenfunktion: 19,90 €', 3, ['35/35']),
];

describe('Suche im Gedächtnis (A-125)', () => {
  it('normalisiert Umlaute, Endungen und Füllwörter', () => {
    expect(falten('Schlüssel Größe')).toBe('schluessel groesse');
    expect(stamm('schliessungen')).toBe('schliess');
    expect(stamm('maß')).toBe('maß');
    expect(woerter('Was kostet der Zylinder in 31 / 40?')).toEqual(['31/40', 'kostet', 'zylind', '31', '40']);
  });

  it('findet die passende Karte und lässt den Kern aus', () => {
    const index = indexBauen(KARTEN);
    expect(suchen(index, 'Wie messe ich meinen Zylinder?')[0].karte.id).toBe('messen');
    expect(suchen(index, 'Was bedeutet Gefahrenfunktion?')[0].karte.id).toBe('gefahr');
    expect(suchen(index, 'Preis für 31/40')[0].karte.id).toBe('3140');
    expect(suchen(index, 'Preis für 35/35')[0].karte.id).toBe('3535');
    expect(suchen(index, 'Versand', 5).some((t) => t.karte.stufe === 1)).toBe(false);
  });

  it('liefert ohne passendes Wort nichts und höchstens die gewünschte Anzahl', () => {
    const index = indexBauen(KARTEN);
    expect(suchen(index, 'und oder aber')).toEqual([]);
    expect(suchen(index, 'Was bedeutet das genau?')).toEqual([]);
    expect(suchen(index, 'Quantenphysik')).toEqual([]);
    expect(suchen(index, 'Zylinder Gefahrenfunktion Preise', 2)).toHaveLength(2);
  });
});
