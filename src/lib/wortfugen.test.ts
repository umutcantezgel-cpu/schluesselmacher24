import { describe, expect, it } from 'vitest';

import { mitWortfugen, namenZusammen, normenZusammen, typenZusammen, WEICHER_TRENNSTRICH } from './wortfugen';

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
    expect(sichtbar(mitWortfugen('Verschlusssicherheit, Angriffswiderstand und Gefahrenfunktion'))).toBe(
      'Verschluss|sicherheit, Angriffs|widerstand und Gefahren|funktion',
    );
  });

  it('trennt die Kacheltitel der Startseite und lange Seitentitel an der Fuge (A-177, 360 px)', () => {
    expect(sichtbar(mitWortfugen('Autoschlüssel'))).toBe('Auto|schlüssel');
    expect(sichtbar(mitWortfugen('Schließanlage'))).toBe('Schließ|anlage');
    expect(sichtbar(mitWortfugen('Elektronische Zutrittslösungen'))).toBe('Elektro|nische Zutritts|lösungen');
    expect(sichtbar(mitWortfugen('Gleichschließende Zylinder (Sperrschließung)', 16))).toBe(
      'Gleich|schließende Zylinder (Sperrschließung)',
    );
    expect(sichtbar(mitWortfugen('Verschiedenschließend'))).toBe('Verschieden|schließend');
    expect(sichtbar(mitWortfugen('Schlüssel einschicken'))).toBe('Schlüssel ein|schicken');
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

  it('hält Normbezeichnungen mit geschützten Leerzeichen zusammen, sonst nichts', () => {
    const nbsp = '\u00a0';
    expect(normenZusammen('Elektrisch verriegelte Fluchttür nach DIN EN 13637')).toBe(`Elektrisch verriegelte Fluchttür nach DIN${nbsp}EN${nbsp}13637`);
    expect(normenZusammen('Panikschloss nach EN 1125 und DIN 18257')).toBe(`Panikschloss nach EN${nbsp}1125 und DIN${nbsp}18257`);
    expect(normenZusammen('DIN EN ISO 9001, VdS 2156 und ASR A2.3')).toBe(`DIN${nbsp}EN${nbsp}ISO${nbsp}9001, VdS${nbsp}2156 und ASR${nbsp}A2.3`);
    expect(normenZusammen('nach DIN EN ISO/IEC 27001 und IEC 62443')).toBe(`nach DIN${nbsp}EN${nbsp}ISO/IEC${nbsp}27001 und IEC${nbsp}62443`);
    expect(normenZusammen('Was die DIN verlangt')).toBe('Was die DIN verlangt');
    expect(normenZusammen('Türen ohne Panik')).toBe('Türen ohne Panik');
  });
});

describe('Typenbezeichnungen in Produktnamen (A-177)', () => {
  const nbsp = '\u00a0';
  it('hält die Nummer am Typkürzel', () => {
    expect(typenZusammen('BURG-WÄCHTER WinSafe WS 22 Fenstersicherung')).toBe(`BURG-WÄCHTER WinSafe WS${nbsp}22 Fenstersicherung`);
    expect(typenZusammen('BKS PZ 66 Profilzylinder')).toBe(`BKS PZ${nbsp}66 Profilzylinder`);
    expect(typenZusammen('ABUS 65 Vorhangschloss aus Messing')).toBe(`ABUS${nbsp}65 Vorhangschloss aus Messing`);
    expect(typenZusammen('Paniktürverschluss mit Stange nach DIN EN 1125')).toBe(`Paniktürverschluss mit Stange nach DIN${nbsp}EN${nbsp}1125`);
  });
  it('lässt Namen ohne Typkürzel unverändert', () => {
    expect(typenZusammen('BKS Panikschloss Serie 18')).toBe('BKS Panikschloss Serie 18');
    expect(typenZusammen('ABUS KeyGarage 787')).toBe('ABUS KeyGarage 787');
    expect(typenZusammen('BURG-WÄCHTER 22')).toBe('BURG-WÄCHTER 22');
    expect(typenZusammen('Profilzylinder PZ-88')).toBe('Profilzylinder PZ-88');
  });
});

describe('Namen mit Bindestrich in Überschriften (A-177)', () => {
  it('setzt nach jedem Bindestrich einen Wortverbinder und lässt den sichtbaren Namen gleich', () => {
    expect(namenZusammen('Mercedes-Benz')).toBe('Mercedes-\u2060Benz');
    expect(namenZusammen('A-Klasse')).toBe('A-\u2060Klasse');
    expect(namenZusammen('Golf')).toBe('Golf');
    expect(namenZusammen('Mercedes-Benz').replaceAll('\u2060', '')).toBe('Mercedes-Benz');
  });
});
