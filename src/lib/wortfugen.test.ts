import { describe, expect, it } from 'vitest';

import { mitWortfugen, WEICHER_TRENNSTRICH } from './wortfugen';

const sichtbar = (text: string) => text.replaceAll(WEICHER_TRENNSTRICH, '|');

describe('Trennstellen an der Wortfuge (A-177)', () => {
  it('setzt den weichen Trennstrich vor das Grundwort', () => {
    expect(sichtbar(mitWortfugen('Einsteckschlösser und Mehrfachverriegelungen'))).toBe(
      'Einsteck|schlösser und Mehrfach|verriegelungen',
    );
    expect(sichtbar(mitWortfugen('Zusatzschlösser und Fenstersicherungen'))).toBe(
      'Zusatz|schlösser und Fenster|sicherungen',
    );
    expect(sichtbar(mitWortfugen('Sperrschließungen'))).toBe('Sperr|schließungen');
    expect(sichtbar(mitWortfugen('Autoschlüsselgehäuse'))).toBe('Auto|schlüssel|gehäuse');
  });

  it('lässt kurze Vorderglieder, Wortanfänge und fremde Wörter unberührt', () => {
    for (const text of ['Schlüssel nach Code', 'Zylinder', 'Panikschloss', 'Tür-Schlösser', 'Ihr Schlüssel']) {
      expect(sichtbar(mitWortfugen(text)), text).toBe(text);
    }
  });

  it('setzt mit Mindestlänge nur in langen Wörtern Trennstellen (Seitentitel)', () => {
    expect(sichtbar(mitWortfugen('Mehrfachverriegelungen', 16))).toBe('Mehrfach|verriegelungen');
    expect(sichtbar(mitWortfugen('Schlüssel- und Schließtechnik in Wetzlar', 16))).toBe(
      'Schlüssel- und Schließtechnik in Wetzlar',
    );
    expect(sichtbar(mitWortfugen('Sicherheitstechnik für Kitas', 16))).toBe('Sicherheits|technik für Kitas');
  });

  it('ändert den sichtbaren Text nicht', () => {
    const text = 'Türschließer und Feststellanlagen';
    expect(mitWortfugen(text).replaceAll(WEICHER_TRENNSTRICH, '')).toBe(text);
  });
});
