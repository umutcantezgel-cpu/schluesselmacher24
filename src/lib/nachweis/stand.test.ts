import { describe, expect, it } from 'vitest';

import type { BusinessRecord, UploadRef } from '../types';
import { fehlendeNachweise, karteUnklar, nachweisAnsicht, nachweisBeimAnlegen, summaryNachgereicht } from './stand';

/* Stand des Nachweises am Vorgang (E-06, E-07). Erfundene Testdaten (G4). */

const ANGELEGT = '2026-12-22T08:00:00.000Z';

const datei = (category: UploadRef['category'], teil: Partial<UploadRef> = {}): UploadRef => ({
  id: `d-${category}`,
  fileName: 'datei.jpg',
  sizeBytes: 1,
  mimeType: 'image/jpeg',
  uploadedAt: ANGELEGT,
  category,
  storageKey: '7',
  ...teil,
});

type Vorgang = Pick<BusinessRecord, 'kind' | 'area' | 'payload' | 'uploads' | 'createdAt' | 'status' | 'nachweis'>;
const vorgang = (teil: Partial<Vorgang>): Vorgang => ({ kind: 'anfrage', area: 'autoschluessel', status: 'neu', payload: {}, uploads: [], createdAt: ANGELEGT, ...teil });

const autoAnfrage = (teil: Partial<Vorgang> = {}) => vorgang({ payload: { quelle: 'autoschluessel-anfrage', workingKeys: 1, unterlagenNachreichen: true }, ...teil });
const code = (sicherungskarte: unknown, teil: Partial<Vorgang> = {}) =>
  vorgang({ kind: 'bestellung', area: 'schluessel-nach-code', payload: { items: [{ code: 'T1', sicherungskarte }] }, ...teil });

describe('Welcher Nachweis fehlt', () => {
  it('Autoschlüssel-Anfrage ohne Fahrzeugschein: Er fehlt, bis eine gespeicherte Datei vorliegt', () => {
    expect(fehlendeNachweise(autoAnfrage())).toEqual(['fahrzeugschein']);
    // Eine Datei ohne Kennung hat die Ablage nie erreicht.
    expect(fehlendeNachweise(autoAnfrage({ uploads: [datei('fahrzeugschein', { storageKey: undefined })] }))).toEqual(['fahrzeugschein']);
    expect(fehlendeNachweise(autoAnfrage({ uploads: [datei('fahrzeugschein', { steckplatz: 'fahrzeugschein' })] }))).toEqual([]);
  });

  it('E-Scooter ohne Ersatznachweis: Berechtigungsnachweis', () => {
    const scooter = (uploads: UploadRef[]) => vorgang({ payload: { quelle: 'fahrzeug-anfrage', klasse: 'e-scooter', ersatznachweis: 'kaufbeleg', keinTypenschild: true }, uploads });
    expect(fehlendeNachweise(scooter([]))).toEqual(['berechtigung']);
    expect(fehlendeNachweise(scooter([datei('dokument', { steckplatz: 'ersatznachweis' })]))).toEqual([]);
  });

  it('Sicherungskarte: „Ja“ ohne Datei und „Weiß ich nicht“ fehlen, „Nein“ nicht, in Bestellung und Anfrage (E-06)', () => {
    expect(fehlendeNachweise(code('ja'))).toEqual(['sicherungskarte']);
    expect(fehlendeNachweise(code('ja', { uploads: [datei('sicherungskarte')] }))).toEqual([]);
    expect(fehlendeNachweise(code('unklar'))).toEqual(['sicherungskarte']);
    expect(fehlendeNachweise(code('nein'))).toEqual([]);
    expect(fehlendeNachweise(vorgang({ area: 'schluessel-nach-code', payload: { sicherungskarte: 'unklar' } }))).toEqual(['sicherungskarte']);
  });

  it('„Weiß ich nicht“ ist geklärt, sobald der Kunde später eine Karte nachreicht', () => {
    expect(karteUnklar(code('unklar'))).toBe(true);
    // Eine Datei aus der Bestellung selbst klärt die Antwort nicht.
    expect(karteUnklar(code('unklar', { uploads: [datei('sicherungskarte')] }))).toBe(true);
    expect(karteUnklar(code('unklar', { uploads: [datei('sicherungskarte', { uploadedAt: '2026-12-23T08:00:00.000Z' })] }))).toBe(false);
    expect(karteUnklar(code('ja'))).toBe(false);
  });

  it('Telefontermin: Der Kunde bringt die Papiere mit, es fehlt nichts', () => {
    expect(fehlendeNachweise(vorgang({ kind: 'termin', payload: { telefonisch: true } }))).toEqual([]);
    expect(nachweisBeimAnlegen(vorgang({ kind: 'termin', payload: { telefonisch: true } }))).toBeUndefined();
  });
});

describe('Stand beim Anlegen', () => {
  it('„fehlt“, „liegt vor“ oder kein Stand, wenn der Vorgang keinen Nachweis braucht', () => {
    expect(nachweisBeimAnlegen(autoAnfrage())).toBe('fehlt');
    expect(nachweisBeimAnlegen(autoAnfrage({ uploads: [datei('fahrzeugschein', { steckplatz: 'fahrzeugschein' })] }))).toBe('liegt-vor');
    expect(nachweisBeimAnlegen(code('unklar'))).toBe('fehlt');
    expect(nachweisBeimAnlegen(code('nein'))).toBeUndefined();
    expect(nachweisBeimAnlegen(vorgang({ area: 'service-und-termin', payload: { quelle: 'kontakt' } }))).toBeUndefined();
  });
});

describe('Bereich „Nachweis“ für den Kunden', () => {
  it('nennt Fehlendes zuerst und lässt bei Fahrzeugen auch einen Berechtigungsnachweis zu', () => {
    expect(nachweisAnsicht(autoAnfrage({ nachweis: 'fehlt' }))).toEqual({ stand: 'fehlt', fehlt: ['fahrzeugschein'], arten: ['fahrzeugschein', 'berechtigung'] });
    expect(nachweisAnsicht(code('unklar', { nachweis: 'fehlt' }))).toEqual({ stand: 'fehlt', fehlt: ['sicherungskarte'], arten: ['sicherungskarte', 'berechtigung'] });
  });

  it('gilt auch für Vorgänge von vor dem Feld, aber nur, wenn etwas fehlt', () => {
    expect(nachweisAnsicht(autoAnfrage())?.stand).toBe('fehlt');
    expect(nachweisAnsicht(code('nein'))).toBeNull();
  });

  it('bleibt offen, wenn das Team etwas anfordert, das die Regeln nicht kennen', () => {
    expect(nachweisAnsicht(code('nein', { nachweis: 'fehlt' }))).toEqual({ stand: 'fehlt', fehlt: [], arten: ['sicherungskarte', 'berechtigung'] });
  });

  it('endet mit „geprüft“ und mit dem Vorgang', () => {
    expect(nachweisAnsicht(autoAnfrage({ nachweis: 'geprueft' }))).toBeNull();
    for (const status of ['nicht-moeglich', 'versendet', 'abgeschlossen', 'storniert'] as const) {
      expect(nachweisAnsicht(autoAnfrage({ nachweis: 'fehlt', status })), status).toBeNull();
    }
    expect(nachweisAnsicht(autoAnfrage({ nachweis: 'fehlt', status: 'wartet-auf-kunde' }))).not.toBeNull();
  });
});

describe('Zusammenfassung nach dem Hochladen', () => {
  it('ersetzt nur „fehlt noch“ an der Zulassungsbescheinigung', () => {
    const summary = [{ title: 'Unterlagen', rows: [{ label: 'Zulassungsbescheinigung Teil I', value: 'fehlt noch, wird nachgereicht' }, { label: 'Fotos', value: 'fehlt noch' }] }];
    const [zeile, fotos] = summaryNachgereicht(summary, '2026-12-22T09:15:00.000Z')[0].rows;
    expect(zeile.value).toMatch(/^nachgereicht am 22\.12\.2026/);
    expect(fotos.value).toBe('fehlt noch');
    expect(summary[0].rows[0].value).toBe('fehlt noch, wird nachgereicht');
  });
});
