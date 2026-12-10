import { describe, expect, it } from 'vitest';

import { angaben, pruefen, saetze } from './pruefung';

const BELEG = [
  'BKS PZ88 31/40, Verschiedenschließend, ohne Gefahrenfunktion: 18,90 €. Telefon 06441 8056279, E-Mail info@schluesselmacher24.de.',
  'Abholung in der Werkstatt: kostenlos. Lieferung 1.250 Stück.',
];

describe('Quellenprüfung der Antwort (A-125)', () => {
  it('liest Zahlen, Beträge und Maße einheitlich', () => {
    expect(angaben('18,90 € für 31/40, 1.250 Stück, 20,00 €, um 9:30')).toEqual(['18,90', '31/40', '1250', '20', '9:30']);
  });

  it('teilt Sätze, ohne Abkürzungen und Beträge zu zerreißen', () => {
    expect(saetze('Das kostet z. B. 18,90 €. Ca. 2.5 mm mehr! Fertig?\nNeu')).toEqual(['Das kostet z. B. 18,90 €.', 'Ca. 2.5 mm mehr!', 'Fertig?', 'Neu']);
  });

  it('behält belegte Sätze und streicht erfundene Zahlen', () => {
    const r = pruefen('Der PZ88 in 31/40 kostet 18,90 € [1]. In 30/30 kostet er 15,00 €. Rufen Sie 06441 8056279 an.', BELEG);
    expect(r.text).toBe('Der PZ88 in 31/40 kostet 18,90 € [1]. Rufen Sie 06441 8056279 an.');
    expect(r.entfernt).toEqual(['In 30/30 kostet er 15,00 €.']);
  });

  it('streicht Links und fremde E-Mail-Adressen, behält die eigene', () => {
    const r = pruefen('Schreiben Sie an info@schluesselmacher24.de. Oder an chef@example.org. Mehr auf www.example.org.', BELEG);
    expect(r.text).toBe('Schreiben Sie an info@schluesselmacher24.de.');
    expect(r.entfernt).toHaveLength(2);
  });

  it('streicht ungedeckte Zusagen, lässt belegte stehen', () => {
    const r = pruefen('Die Abholung ist kostenlos. Der Versand ist garantiert sofort da. Wir geben 10 Prozent Rabatt.', BELEG);
    expect(r.text).toBe('Die Abholung ist kostenlos.');
    expect(r.entfernt).toHaveLength(2);
  });

  it('streicht Öffnungszeiten, Ladenlokal und Partner-Anschein immer (FA-23, R9, R12)', () => {
    const beleg = ['Wir haben montags geöffnet. Öffnungszeiten 8 bis 18. Partner von BKS.'];
    for (const satz of ['Wir haben montags geöffnet.', 'Unsere Öffnungszeiten finden Sie online.', 'Besuchen Sie unser Ladenlokal.', 'Wir sind Partner von BKS.']) {
      expect(pruefen(satz, beleg).text).toBe('');
    }
    // „bei geöffneter Tür“ beim Messen ist keine Öffnungszeit.
    expect(pruefen('Messen Sie bei geöffneter Tür.', beleg).text).toBe('Messen Sie bei geöffneter Tür.');
  });
});
