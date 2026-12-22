import { describe, expect, it } from 'vitest';

import { defaults } from '../data/defaults';
import {
  ALLGEMEINE_ANFRAGE_MAX,
  BESCHREIBUNG_MAX,
  KARTEN_ANTWORTEN,
  KARTEN_LABEL,
  KARTEN_LABEL_KORB,
  PFLICHTTEXT_FEHLT,
  SCHLUESSEL_STECKPLAETZE,
  STECKPLATZ_LABEL,
  UPLOAD_STECKPLAETZE,
  codeFotoKategorie,
  codeVerlangtKarte,
  dateiBezeichnung,
  fotoAnfrageVerlangtKarte,
  kartenAntwort,
  kartenAntwortFehlt,
  kartenVermerk,
  pflichttextFehler,
  steckplatzPasst,
  textZuLang,
} from './nachweis';

describe('Berechtigungsnachweis in den Schlüsselwegen (R13, E6-OPUS-01)', () => {
  it('macht das Pflichtfoto einer Codelinie zur Sicherungskarte und lässt freiwillige Fotos Schlüsselfotos', () => {
    expect(codeFotoKategorie({ photoUpload: 'pflicht' })).toBe('sicherungskarte');
    expect(codeFotoKategorie({ photoUpload: 'optional' })).toBe('schluesselfoto');
    expect(codeFotoKategorie({ photoUpload: 'nein' })).toBe('schluesselfoto');
    const geschuetzt = defaults.codeLines().filter(codeVerlangtKarte).map((l) => l.id);
    expect(geschuetzt).toEqual(['zy-02']);
  });

  it('verlangt die Karte in der Foto-Anfrage nur bei „ja“ und liest nur bekannte Antworten', () => {
    expect(fotoAnfrageVerlangtKarte({ sicherungskarte: 'ja' })).toBe(true);
    expect(fotoAnfrageVerlangtKarte({ sicherungskarte: 'nein' })).toBe(false);
    expect(fotoAnfrageVerlangtKarte({})).toBe(false);
    expect(kartenAntwort('unklar')).toBe('unklar');
    expect(kartenAntwort('JA')).toBe('');
    expect(kartenAntwort(undefined)).toBe('');
  });

  it('verlangt die Antwort genau bei Linien, die nach der Karte fragen, auch in früheren Körben (E-06)', () => {
    const fragt = { photoUpload: 'optional' } as const;
    const frueher: { note: string; sicherungskarte?: string } = { note: 'Sicherungskarte: vorhanden, Foto liegt bei' };
    for (const position of [{}, frueher as { sicherungskarte?: string }, { sicherungskarte: '' }, { sicherungskarte: 'vorhanden' }]) {
      expect(kartenAntwortFehlt(position, fragt)).toBe(true);
    }
    for (const { wert } of KARTEN_ANTWORTEN) expect(kartenAntwortFehlt({ ...frueher, sicherungskarte: wert }, fragt)).toBe(false);
    // Mit Pflichtfoto steht die Karte ohne Frage fest, ohne Fotos fragt die Linie nicht.
    expect(kartenAntwortFehlt({}, { photoUpload: 'pflicht' })).toBe(false);
    expect(kartenAntwortFehlt({}, { photoUpload: 'nein' })).toBe(false);
  });

  it('sagt „bitte prüfen“ nur der Werkstatt, nicht dem Kunden im Warenkorb', () => {
    expect(KARTEN_LABEL.unklar).toContain('bitte prüfen');
    expect(KARTEN_LABEL_KORB.unklar).toBe('weiß ich nicht, wir prüfen das vor der Fertigung');
  });

  it('unterscheidet im Vermerk für die Werkstatt „nicht beantwortet“ von „nicht gefragt“ (REQ-18)', () => {
    expect(kartenVermerk('ja')).toBe(KARTEN_LABEL.ja);
    expect(kartenVermerk('')).toBe('nicht beantwortet, bitte prüfen');
    expect(kartenVermerk(undefined)).toBeNull();
    expect(kartenVermerk('vorhanden')).toBeNull();
  });

  it('hat für jede Antwort einen Text im Formular und in der Zusammenfassung, ohne Gedankenstriche', () => {
    expect(KARTEN_ANTWORTEN.map((a) => a.wert)).toEqual(['ja', 'nein', 'unklar']);
    for (const a of KARTEN_ANTWORTEN) {
      expect(KARTEN_LABEL[a.wert]).toBeTruthy();
      expect(`${a.titel} ${a.satz} ${KARTEN_LABEL[a.wert]}`).not.toMatch(/[–—!]/);
    }
  });
});

describe('Steckplätze der Kundendateien (FA-KERN-02, A-048)', () => {
  it('kennt genau die acht Steckplätze mit Beschriftung', () => {
    expect([...UPLOAD_STECKPLAETZE]).toEqual([
      'fahrzeugschein', 'schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze', 'ersatznachweis', 'typenschild', 'sicherungskarte', 'sonstiges',
    ]);
    expect([...SCHLUESSEL_STECKPLAETZE]).toEqual(['schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']);
    for (const platz of UPLOAD_STECKPLAETZE) expect(STECKPLATZ_LABEL[platz].length).toBeGreaterThan(3);
  });

  it('lässt den Fahrzeugschein-Steckplatz nur für die Kategorie Fahrzeugschein zu (R13)', () => {
    expect(steckplatzPasst('fahrzeugschein', 'fahrzeugschein')).toBe(true);
    expect(steckplatzPasst('dokument', 'fahrzeugschein')).toBe(false);
    expect(steckplatzPasst('schluesselfoto', 'fahrzeugschein')).toBe(false);
    expect(steckplatzPasst('fahrzeugschein', 'ersatznachweis')).toBe(false);
    expect(steckplatzPasst('dokument', 'ersatznachweis')).toBe(true);
    expect(steckplatzPasst('schluesselfoto', 'schluessel-spitze')).toBe(true);
    expect(steckplatzPasst('fahrzeugschein', 'schluessel-spitze')).toBe(false);
    expect(steckplatzPasst('grundriss', 'sonstiges')).toBe(true);
    expect(steckplatzPasst('grundriss', undefined)).toBe(true);
  });

  it('beschriftet Dateien mit Steckplatz, ältere mit ihrer Art', () => {
    const art = { schluesselfoto: 'Schlüsselfoto' };
    expect(dateiBezeichnung({ category: 'schluesselfoto', steckplatz: 'schluessel-rueckseite' }, art)).toBe('Schlüssel Rückseite');
    expect(dateiBezeichnung({ category: 'schluesselfoto', steckplatz: 'sonstiges' }, art)).toBe('Schlüsselfoto (Sonstiges)');
    expect(dateiBezeichnung({ category: 'schluesselfoto' }, art)).toBe('Schlüsselfoto');
  });
});

describe('Beschreibung des Anliegens ohne Mindestlänge (REQ-09)', () => {
  it('freiwilliger Text: leer, ein Zeichen und die Obergrenze gelten, ein Zeichen mehr nennt beide Zahlen', () => {
    for (const text of [undefined, null, '', '   ', 'x', 'x'.repeat(BESCHREIBUNG_MAX), `  ${'x'.repeat(BESCHREIBUNG_MAX)}  `]) {
      expect(textZuLang(text), String(text).slice(0, 5)).toBeUndefined();
    }
    expect(textZuLang('x'.repeat(2001))).toBe('Bitte kürzen Sie den Text auf höchstens 2000 Zeichen. Es sind 2001.');
  });

  it.each([
    ['allgemeine Anfrage', { thema: 'tuer-und-schliesstechnik' }, 'beschreibung', ALLGEMEINE_ANFRAGE_MAX],
    ['Einsatz vor Ort', { quelle: 'vor-ort' }, 'beschreibung', BESCHREIBUNG_MAX],
    ['Beratung', { quelle: 'beratung', thema: 'Etwas anderes' }, 'beschreibung', BESCHREIBUNG_MAX],
    ['Kontakt', { quelle: 'kontakt' }, 'nachricht', BESCHREIBUNG_MAX],
  ] as const)('%s: Der Text ist das Anliegen, also Pflicht, ein Zeichen genügt', (_, payload, feld, max) => {
    const fehler = (text?: unknown) => pflichttextFehler({ ...payload, [feld]: text });
    for (const leer of [undefined, null, '', '  \n ', 7]) expect(fehler(leer)).toBe(PFLICHTTEXT_FEHLT);
    for (const gueltig of ['x', 'x'.repeat(max)]) expect(fehler(gueltig)).toBeUndefined();
    expect(fehler('x'.repeat(max + 1))).toContain(`höchstens ${max} Zeichen`);
  });

  it('lässt Wege mit eigener Prüfung und Unbekanntes in Ruhe', () => {
    for (const payload of [{}, { quelle: 'einsenden' }, { quelle: 'motorrad' }, { quelle: 'constructor' }, { quelle: ['kontakt'] }]) {
      expect(pflichttextFehler(payload), JSON.stringify(payload)).toBeUndefined();
    }
  });
});
