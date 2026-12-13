import { describe, expect, it } from 'vitest';

import type { Karte } from './karten';
import { falten, indexBauen, JE_QUELLE, stamm, suchanfrage, suchen, THEMEN_VORRANG, woerter } from './suche';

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
    // A-141: „kostet“ gehört zum Fragegerüst wie „was“ und „der“; es zog Karten mit „Kostet …?“ im Titel nach oben.
    expect(woerter('Was kostet der Zylinder in 31 / 40?')).toEqual(['31/40', 'zylind', '31', '40']);
    // „dauert“ gehört ebenfalls zum Gerüst; „Länge“ bleibt als Gegenstand der Frage.
    expect(woerter('Wie lange dauert die Länge?')).toEqual(['laeng']);
    expect(woerter('Wie funktioniert und läuft die Fräsung?')).toEqual(['fraesung'].map(stamm));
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

  it('gibt der Themenkarte bei fast gleicher Punktzahl Vorrang, nicht bei klar besserem Treffer (A-141)', () => {
    const gleich = [
      karte('a-daten', 'Sicherungskarte', 'Die Sicherungskarte gehört zur Schließung.', 3),
      karte('b-thema', 'Sicherungskarte', 'Die Sicherungskarte gehört zur Schließung.', 2),
    ];
    // Ohne Vorrang entschiede bei Gleichstand die Kennung („a-daten“ vor „b-thema“).
    expect(suchen(indexBauen(gleich), 'Sicherungskarte')[0].karte.id).toBe('b-thema');
    expect(THEMEN_VORRANG).toBe(1.1);
    const klar = [
      karte('daten', 'Zusatzschlüssel PZ88', 'Zusatzschlüssel PZ88 bestellen: bis zu fünf Zusatzschlüssel je Zylinder.', 3),
      karte('thema', 'Profilzylinder', 'Der PZ88 ist ein Profilzylinder von BKS.', 2),
    ];
    expect(suchen(indexBauen(klar), 'Zusatzschlüssel zum PZ88')[0].karte.id).toBe('daten');
  });

  it('nimmt höchstens zwei Abschnitte derselben Quelle (A-141)', () => {
    const abschnitte = [
      karte('themen/shop#1', 'Shop', 'Zylinder im Shop bestellen, Zylinder nach Maß.'),
      karte('themen/shop#2', 'Shop', 'Zylinder im Shop bestellen, Zylinder mit Staffelpreis.'),
      karte('themen/shop#3', 'Shop', 'Zylinder im Shop bestellen, Zylinder auf Anfrage.'),
      karte('daten/magtec', 'ABUS Magtec', 'Der Magtec ist ein Zylinder.', 3),
    ];
    expect(JE_QUELLE).toBe(2);
    expect(suchen(indexBauen(abschnitte), 'Zylinder bestellen').map((t) => t.karte.id)).toEqual([
      'themen/shop#1',
      'themen/shop#2',
      'daten/magtec',
    ]);
  });

  it('zerlegt zusammengesetzte Wörter und nimmt bei kurzer Nachfrage die vorige Frage mit (A-167)', () => {
    const karten = [
      karte('wohnung', 'Wohnungsschlüssel verloren', 'Ist der Schlüssel zuzuordnen, tauschen Sie den Zylinder der Tür.'),
      karte('auto', 'Autoschlüssel verloren', 'Für einen Autoschlüssel brauchen wir den Fahrzeugschein.'),
      karte('rund', 'Rundzylinder', 'Ein Rundzylinder hat keinen Steg.'),
    ];
    const index = indexBauen(karten);
    expect(suchen(index, 'Ich habe meinen Haustürschlüssel verloren')[0].karte.id).toBe('wohnung');
    expect(suchen(index, 'Hausschlüssel weg, was tun?')[0].karte.id).toBe('wohnung');
    expect(woerter('Rundzylinder')).toEqual(expect.arrayContaining(['zylind']));
    // „Und was brauche ich dafür?“ hat keinen eigenen Begriff; mit eigenem Gegenstand bleibt die Frage allein.
    expect(suchanfrage('Und was brauche ich dafür?', 'Haustürschlüssel verloren')).toBe('Haustürschlüssel verloren Und was brauche ich dafür?');
    expect(suchanfrage('Was kostet ein Rundzylinder?', 'Haustürschlüssel verloren')).toBe('Was kostet ein Rundzylinder?');
    expect(suchanfrage('Und dafür?')).toBe('Und dafür?');
  });
});

