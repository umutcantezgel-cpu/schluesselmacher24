import { describe, expect, it } from 'vitest';

import { ABUS_MODELLE, type AbusModellId } from '@/lib/abus/systeme';
import { defaults } from '@/lib/data/defaults';
import { schliessplanBlatt } from '@/lib/pdf/schliessplan';
import { SCHLIESSANLAGE_EINGABE as EINGABE, SCHLIESSANLAGE_KONTAKT as contact } from '@/test/projektanfrage-eingaben';
import type { UploadRef } from '@/lib/types';

import {
  AUSSENRUNDZYLINDER,
  HAUPTSCHLUESSEL,
  HEBELZYLINDER,
  INITIAL,
  SCHLIESSANLAGE_QUELLE,
  abusMasse,
  aussenmassWechsel,
  bauformWechsel,
  bauformenAusKatalog,
  bauformenFuer,
  buildPayloadBase,
  gesperrtHinweis,
  istAnderesMass,
  massEingabe,
  massFehler,
  neueTuer,
  ohneTuer,
  planAusFormular,
  planTabelle,
  projektAusPayload,
  projektSchnappschuss,
  recommend,
  schliessanlageMailZeilen,
  schliessanlageVorgang,
  schluesselGesamt,
  systemWechsel,
  tuerAngaben,
  validateStep,
  type DoorEntry,
  type ProjectData,
  type SystemWahl,
} from './schliessanlage';

/*
 * ABUS in der Schließanlage (A-202, Vorgabe des Inhabers vom 30.12.2026, Seiten 3 bis 10, 20 und 24): Modell, Maße,
 * Vorhängeschlösser, Sonderformen und das Beispiel von Seite 20. Reine Funktionen und der Weg durch die Prüfung des
 * Servers, erfundene Kontaktdaten (G4).
 */

const KATALOG = bauformenAusKatalog(defaults.cylinderCatalog());
const abus = (abusModell: '' | AbusModellId): SystemWahl => ({ desiredSystem: 'abus', abusModell });
const BKS: SystemWahl = { desiredSystem: 'bks', abusModell: '' };
const tuer = (label: string, type: string, measureA = '', measureB = '', teil: Partial<DoorEntry> = {}): DoorEntry => ({
  ...neueTuer(label.toLowerCase(), label),
  type,
  measureA,
  measureB,
  ...teil,
});

/** Beispiel von Seite 20: Hauptschlüsselanlage mit ABUS Bravus 2000, fünf Positionen und sieben Schlüssel. */
const BEISPIEL: ProjectData = {
  ...EINGABE,
  customerType: 'unternehmen',
  objektart: 'buero',
  objektartAnders: '',
  crossPropertyKeys: '',
  buildings: 1,
  properties: 1,
  hasExisting: 'nein',
  desiredSystem: 'abus',
  abusModell: 'bravus-2000',
  expansionNote: 'Zweites Büro im Testjahr',
  doors: [
    tuer('Eingang', 'doppelzylinder', '35', '40'),
    tuer('Flur', 'knaufzylinder', '35', '30'),
    tuer('Büro', 'doppelzylinder', '30', '35'),
    tuer('Keller', 'halbzylinder', '40', '', { note: 'Halbzylinder am Schalter' }),
    tuer('Hoftor', 'schloss-86ti45'),
  ],
  groups: [
    { uid: HAUPTSCHLUESSEL, name: 'Leitung', schluessel: 1 },
    { uid: 'bueroteam', name: 'Büroteam', schluessel: 3 },
    { uid: 'reinigung', name: 'Reinigung', schluessel: 2 },
    { uid: 'aussendienst', name: 'Außendienst', schluessel: 1 },
  ],
  access: {
    [HAUPTSCHLUESSEL]: ['eingang', 'flur', 'büro', 'keller', 'hoftor'],
    bueroteam: ['eingang', 'flur', 'büro'],
    reinigung: ['flur', 'keller'],
    aussendienst: ['eingang', 'hoftor'],
  },
};

const senden = (d: ProjectData, uploads: Array<Pick<UploadRef, 'fileName' | 'category'>> = []) =>
  schliessanlageVorgang({ quelle: SCHLIESSANLAGE_QUELLE, ...buildPayloadBase(d) }, { contact, doorTypes: KATALOG, uploads });
const mitTuer = (abusModell: AbusModellId, door: DoorEntry): ProjectData => ({
  ...BEISPIEL,
  abusModell,
  doors: [door],
  access: { [HAUPTSCHLUESSEL]: [door.uid] },
  groups: [BEISPIEL.groups[0]],
});
const tuerZeile = (d: ProjectData, uploads?: Parameters<typeof senden>[1]) => {
  const vorgang = senden(d, uploads);
  if (!vorgang.ok) throw new Error('abgelehnt');
  return vorgang.summary.find((s) => s.title === '5. Türen')!.rows[0].value;
};

describe('Beispielanlage Bravus 2000 (Vorgabe Seite 20)', () => {
  const POSITIONEN = [
    ['1', 'Eingang', 'Doppelzylinder, ABUS Bravus 2000', 'außen 35 / innen 40 mm', '–'],
    ['2', 'Flur', 'Knaufzylinder, ABUS Bravus 2000', 'außen 35 / innen 30 mm', 'Knauf innen'],
    ['3', 'Büro', 'Doppelzylinder, ABUS Bravus 2000', 'außen 30 / innen 35 mm', '–'],
    ['4', 'Keller', 'Halbzylinder, ABUS Bravus 2000', 'außen 40 / innen 10 mm', '–'],
    ['5', 'Hoftor', 'Vorhängeschloss 86TI/45 als Set, ABUS Bravus 2000', '30/10 mm im Set', '–'],
  ];
  const RECHTE = [
    ['1', 'Leitung', '1 Stück', 'alle Türen'],
    ['2', 'Büroteam', '3 Stück', 'Türen 1, 2, 3'],
    ['3', 'Reinigung', '2 Stück', 'Türen 2, 4'],
    ['4', 'Außendienst', '1 Stück', 'Türen 1, 5'],
  ];

  it('ergibt fünf Schließpositionen und sieben Schlüssel, allein aus dem Plan', () => {
    const d = buildPayloadBase(BEISPIEL);
    expect(d.doors).toHaveLength(5);
    expect(schluesselGesamt(d)).toBe(7);
    expect(planTabelle(d).schluessel.map((s) => s.tueren)).toEqual([[1, 2, 3, 4, 5], [1, 2, 3], [2, 4], [1, 5]]);
    expect(recommend(d).system).toBe('Hauptschlüsselanlage (HS)');
  });

  it('steht im Kunden-PDF mit denselben Positionen, Rechten und Mengen wie in Vorgang und Mails', () => {
    const vorgang = senden(BEISPIEL);
    expect(vorgang.ok).toBe(true);
    if (!vorgang.ok) return;
    const zeilen = Object.fromEntries(vorgang.summary.map((s) => [s.title, s.rows]));

    // PDF vor dem Absenden (Formularfeld) und Kopie an der Eingangsbestätigung (gespeicherter Vorgang) sind gleich.
    const { desiredSystem, abusModell, doors, groups, access } = buildPayloadBase(BEISPIEL);
    const vorher = planAusFormular(JSON.stringify({ desiredSystem, abusModell, doors, groups, access }), KATALOG)!;
    const gelesen = projektAusPayload(vorgang.payload)!;
    const kopie = projektSchnappschuss(gelesen.d, Object.entries(gelesen.bauformen).map(([id, label]) => ({ id, label })));
    for (const plan of [vorher, kopie]) {
      const blatt = schliessplanBlatt(plan);
      const tabelle = (titel: string) => blatt.abschnitte.find((a) => a.titel === titel)!.tabelle!.zeilen;
      expect(plan.system).toBe('ABUS Bravus 2000');
      expect(tabelle('Schließplan: Türen')).toEqual(POSITIONEN);
      expect(tabelle('Schließplan: Schlüssel')).toEqual(RECHTE);
      expect(blatt.kopf.slice(0, 2).map((z) => z.wert)).toEqual(['5', '7 Stück']);
    }

    // Zusammenfassung (Bestätigung, Vorgangsblatt) und Mail nennen dieselben Angaben.
    const mail = Object.fromEntries(schliessanlageMailZeilen(vorgang.payload, [])!);
    POSITIONEN.forEach(([nr, name, bauform, masse], i) => {
      const angaben = `${bauform.replace(', ABUS', ' · ABUS')} · ${masse}`;
      expect(zeilen['5. Türen'][i].value).toContain(`${name} · ${angaben}`);
      expect(mail[`Tür ${nr}`]).toContain(angaben);
    });
    expect(zeilen['5. Türen'][3].value).toContain('Halbzylinder am Schalter');
    expect(zeilen['6. Schlüssel'].at(-1)).toEqual({ label: 'Schlüssel gesamt', value: '7' });
    expect(zeilen['Schließmatrix: Türen und Schlüssel'].map((r) => [r.label, r.value])).toEqual([
      ['Eingang', 'Leitung, Büroteam, Außendienst'],
      ['Flur', 'Leitung, Büroteam, Reinigung'],
      ['Büro', 'Leitung, Büroteam'],
      ['Keller', 'Leitung, Reinigung'],
      ['Hoftor', 'Leitung, Außendienst'],
    ]);
    expect(zeilen['4. Erweiterung']).toContainEqual({ label: 'Hinweise zur Erweiterung', value: 'Zweites Büro im Testjahr' });
    expect(zeilen['1. Kundentyp']).toContainEqual({ label: 'Modell', value: 'ABUS Bravus 2000' });
    expect([mail.Modell, mail['Ausführung']]).toEqual(['ABUS Bravus 2000', 'Modulare Zylinder, Aufpreis nennen wir im Angebot']);
    expect(vorgang.payload.gewuenschtesSystem).toBe('ABUS Bravus 2000');
  });

  it('eine gelöschte Tür nimmt nur ihre eigenen Zuordnungen mit', () => {
    const ohneFlur = { ...BEISPIEL, ...ohneTuer(BEISPIEL, 'flur') };
    expect(ohneFlur.access).toEqual({
      [HAUPTSCHLUESSEL]: ['eingang', 'büro', 'keller', 'hoftor'],
      bueroteam: ['eingang', 'büro'],
      reinigung: ['keller'],
      aussendienst: ['eingang', 'hoftor'],
    });
    expect(schluesselGesamt(ohneFlur)).toBe(7);
  });
});

describe('Modell', () => {
  it('gehört zu ABUS: ohne Modell geht es nicht weiter, BKS braucht keines', () => {
    const ohne = { ...BEISPIEL, abusModell: '' as const };
    expect(validateStep(ohne, 'kundentyp')).toBe(false);
    expect(gesperrtHinweis(ohne, 'kundentyp')).toBe('Bitte wählen Sie das ABUS-Modell.');
    // Ein älterer Zwischenstand steht vielleicht schon im letzten Schritt.
    expect(validateStep(ohne, 'abschluss')).toBe(false);
    expect(gesperrtHinweis(ohne, 'abschluss')).toBe('Bitte wählen Sie im ersten Schritt Marke und Modell.');
    expect(validateStep({ ...BEISPIEL, ...BKS }, 'kundentyp')).toBe(true);
  });

  it('verschwindet beim Wechsel zu BKS samt ABUS-Bauformen, Türnamen und passende Maße bleiben', () => {
    const { patch, hinweise } = systemWechsel(BEISPIEL, BKS, KATALOG);
    expect([patch.desiredSystem, patch.abusModell]).toEqual(['bks', '']);
    expect(patch.doors.map((door) => [door.label, door.type, door.measureA, door.measureB])).toEqual([
      ['Eingang', 'doppelzylinder', '35', '40'],
      ['Flur', 'knaufzylinder', '35', '30'],
      ['Büro', 'doppelzylinder', '30', '35'],
      ['Keller', 'halbzylinder', '40', ''],
      ['Hoftor', '', '', ''],
    ]);
    expect(hinweise).toEqual(['Hoftor: Bitte wählen Sie die Bauform neu. „Vorhängeschloss 86TI/45 als Set“ gibt es in dieser Auswahl nicht.']);
    // Auch ein Modell, das der Browser mitschickt, bleibt bei BKS nicht stehen.
    const vorgang = senden({ ...BEISPIEL, ...patch, abusModell: 'bravus-2000' });
    expect(vorgang.ok && vorgang.payload.abusModell).toBe('');
    expect(JSON.stringify(vorgang)).not.toContain('Bravus');
  });

  it('setzt beim Wechsel kein Maß auf das nächste: 27 mm bleibt bei ABUS eine Anfrage, 28/32 fällt bei BKS weg', () => {
    const vonBks = { ...BKS, doors: [tuer('Haustür', 'doppelzylinder', '27', '35')] };
    const zuAbus = systemWechsel(vonBks, abus('magtec-1500'), KATALOG);
    expect(zuAbus.patch.doors[0]).toMatchObject({ measureA: '27', measureB: '35' });
    expect(zuAbus.hinweise).toEqual(['Haustür: außen 27 / innen 35 mm ist kein Regelmaß bei ABUS Magtec 1500. Das Maß bleibt als Anfrage stehen.']);
    const vonVitess = { ...abus('vitess-1000'), doors: [tuer('Haustür', 'doppelzylinder', '28', '32')] };
    expect(systemWechsel(vonVitess, BKS, KATALOG).patch.doors[0]).toMatchObject({ measureA: '', measureB: '' });
    expect(systemWechsel(vonVitess, abus('magtec-2500'), KATALOG).patch.doors[0]).toMatchObject({ measureA: '28', measureB: '32' });
    // Innerhalb von Vitess und Bravus ist nichts neu zu prüfen.
    expect(systemWechsel(vonVitess, abus('bravus-3000'), KATALOG).hinweise).toEqual([]);
  });

  it('ältere Anfragen ohne Modell, Teile und Zusatzangaben bleiben lesbar', () => {
    const vorgang = senden({ ...mitTuer('bravus-2000', BEISPIEL.doors[0]), ...BKS });
    if (!vorgang.ok) throw new Error('abgelehnt');
    const alt = { ...vorgang.payload, desiredSystem: 'abus', doors: [{ ...BEISPIEL.doors[0], measureA: '27', type: 'vorhangschloss' }] } as Record<string, unknown>;
    for (const feld of ['abusModell', 'bauart', 'teile', 'teileHinweis']) delete alt[feld];
    const gelesen = projektAusPayload(alt)!;
    expect(gelesen.d).toMatchObject({ desiredSystem: 'abus', abusModell: '', teile: [] });
    expect(projektSchnappschuss(gelesen.d, []).system).toBe('ABUS');
    const mail = Object.fromEntries(schliessanlageMailZeilen(alt, [])!);
    expect(mail['Gewünschte Marke']).toBe('ABUS');
    expect(mail).not.toHaveProperty('Modell');
  });
});

describe('Maße bei ABUS', () => {
  const regel = [30, 35, 40, 45, 50, 55, 60, 65, 70];

  it.each(ABUS_MODELLE.map((m) => m.id))('%s: Raster 30 bis 70 je Seite, Halbzylinder nur außen, verkürzte Paare nur bei Vitess und Bravus', (modell) => {
    const kurz = !modell.startsWith('magtec');
    for (const type of ['doppelzylinder', 'knaufzylinder']) {
      expect(abusMasse({ type, measureA: '30' }, modell)).toEqual({ aussen: kurz ? [28, ...regel] : regel, innen: regel });
      expect(abusMasse({ type, measureA: '28' }, modell).innen).toEqual(kurz ? [32, 37, 42, 47] : regel);
      // Alle Paare des Rasters gehen als Regelmaß durch, 81 je Bauform.
      for (const a of regel) for (const b of regel) expect(istAnderesMass(tuer('T', type, `${a}`, `${b}`), abus(modell))).toBe(false);
      expect(istAnderesMass(tuer('T', type, '28', '32'), abus(modell))).toBe(!kurz);
      // Die kurze Seite liegt außen; umgekehrt gemessen bleibt es umgekehrt und ist ein anderes Maß.
      expect(istAnderesMass(tuer('T', type, '32', '28'), abus(modell))).toBe(true);
    }
    expect(abusMasse({ type: 'halbzylinder', measureA: '' }, modell)).toEqual({ aussen: regel, innen: [10] });
  });

  it('30/55 und 55/30 bleiben zwei verschiedene Maße, bis in Vorgang und Mail', () => {
    for (const [a, b] of [['30', '55'], ['55', '30']]) {
      const d = mitTuer('magtec-1500', tuer('Haustür', 'knaufzylinder', a, b));
      expect(tuerZeile(d)).toContain(`Knaufzylinder · ABUS Magtec 1500 · außen ${a} / innen ${b} mm · Knauf innen · 1 Stück`);
    }
  });

  it('28 und 75 mm bei Magtec gehen mit beiden Maßen als Anfrage durch, ohne Rundung', () => {
    for (const [a, b] of [['28', '32'], ['75', '40'], ['32,5', '30']]) {
      const zeile = tuerZeile(mitTuer('magtec-2500', tuer('Haustür', 'doppelzylinder', a, b)));
      expect(zeile).toContain(`außen ${a} / innen ${b} mm · anderes Maß, Preis auf Anfrage`);
    }
    expect(tuerZeile(mitTuer('magtec-2500', tuer('Tor', 'halbzylinder', '75')))).toContain('außen 75 / innen 10 mm · anderes Maß, Preis auf Anfrage');
    expect(tuerZeile(mitTuer('vitess-4000', tuer('Tor', 'doppelzylinder', '28', '47')))).toContain('außen 28 / innen 47 mm · verkürztes Maß');
  });

  it('verlangt bei einem anderen Maß beide Seiten und plausible Millimeter', () => {
    const fehler = (a: string, b: string, type = 'doppelzylinder') => massFehler(tuer('T', type, a, b), abus('magtec-1500'));
    expect(fehler('75', '')).toBe('Tragen Sie auch das Maß innen ein.');
    expect(fehler('', '28')).toBe('Tragen Sie auch das Maß außen ein.');
    for (const falsch of ['5', '201', '32,']) expect(fehler(falsch, '40')).toContain('zwischen 10 und 200 mm');
    expect(fehler('75', '40')).toBe('');
    // Halb gemessen im Raster bleibt erlaubt.
    expect(fehler('30', '')).toBe('');
    expect(fehler('75', '', 'halbzylinder')).toBe('');
    for (const [a, b] of [['75', ''], ['5', '40'], ['abc', '40'], ['040', '40'], ['250', '40']]) {
      expect(senden(mitTuer('magtec-1500', tuer('T', 'doppelzylinder', a, b))).ok, `${a}/${b}`).toBe(false);
    }
    expect(senden(mitTuer('magtec-1500', tuer('T', 'halbzylinder', '45', '30'))).ok).toBe(false);
    expect(['075', '32.5', '7a5', '1234', '32,55'].map(massEingabe)).toEqual(['75', '32,5', '75', '123', '32,5']);
  });

  it('öffnet das Innenmaß neu, wenn es nicht mehr zum Außenmaß passt', () => {
    const d = tuer('T', 'doppelzylinder', '30', '35');
    expect(aussenmassWechsel(d, '40', 'vitess-1000')).toEqual({ measureA: '40', measureB: '35' });
    expect(aussenmassWechsel(d, '28', 'vitess-1000')).toEqual({ measureA: '28', measureB: '' });
    expect(aussenmassWechsel({ ...d, measureA: '28', measureB: '32' }, '30', 'vitess-1000')).toEqual({ measureA: '30', measureB: '' });
  });

  it('beim Wechsel der Bauform bleibt, was noch gilt', () => {
    const d = tuer('T', 'doppelzylinder', '75', '40', { gefahrenfunktion: true });
    expect(bauformWechsel(d, 'knaufzylinder', KATALOG, 'abus')).toMatchObject({ measureA: '75', measureB: '40', gefahrenfunktion: false });
    expect(bauformWechsel(d, 'halbzylinder', KATALOG, 'abus')).toMatchObject({ measureA: '75', measureB: '' });
    expect(bauformWechsel(d, 'schloss-86ti45', KATALOG, 'abus')).toMatchObject({ measureA: '', measureB: '' });
  });
});

describe('Vorhängeschlösser im Schließplan', () => {
  const schloesser = (modell: AbusModellId) =>
    bauformenFuer(abus(modell), KATALOG).map((form) => form.id).filter((id) => id.includes('schloss'));

  it('zeigt je Modell nur passende Schlösser, bei BKS nur das allgemeine Vorhangschloss', () => {
    expect(schloesser('vitess-1000')).toEqual(['schloss-86ti45', 'schloss-480ti45', 'schloss-v83']);
    for (const modell of ['vitess-2000', 'vitess-4000', 'bravus-2000', 'bravus-3000'] as const) {
      expect(schloesser(modell), modell).toEqual(['schloss-86ti45', 'schloss-v83']);
    }
    expect(schloesser('magtec-1500')).toEqual(['schloss-86ti45', 'schloss-480ti45']);
    expect(schloesser('magtec-2500')).toEqual(['schloss-86ti45']);
    expect(bauformenFuer(BKS, KATALOG)).toBe(KATALOG);
  });

  it('der Server lehnt ein unpassendes Schloss ab', () => {
    for (const modell of ABUS_MODELLE.map((m) => m.id)) {
      for (const id of ['schloss-86ti45', 'schloss-480ti45', 'schloss-v83']) {
        const door = tuer('Hoftor', id, '', '', id === 'schloss-v83' ? { details: { vorhanden: 'nein', koerper: 'Breite 50 mm' } } : {});
        expect(senden(mitTuer(modell, door)).ok, `${id} an ${modell}`).toBe(schloesser(modell).includes(id));
      }
    }
    expect(senden({ ...mitTuer('magtec-1500', tuer('Hoftor', 'schloss-86ti45')), ...BKS }).ok).toBe(false);
  });

  it('480-TI45 mit Wechsel auf Magtec 2500: nichts tauscht sich still aus, der Schritt bleibt offen', () => {
    const d = mitTuer('magtec-1500', tuer('Hoftor', 'schloss-480ti45'));
    expect(tuerZeile(d)).toBe('Hoftor · Vorhängeschloss TITALIUM 480-TI45 · ABUS Magtec 1500 · Baugröße 45 · 1 Stück');
    const { patch } = systemWechsel(d, abus('magtec-2500'), KATALOG);
    expect(patch.doors[0].type).toBe('schloss-480ti45');
    const danach = { ...d, ...patch };
    expect(validateStep(danach, 'tueren')).toBe(false);
    expect(gesperrtHinweis(danach, 'tueren')).toBe('Tür 1: ABUS TITALIUM 480-TI45 gibt es nicht für ABUS Magtec 2500. Bitte wählen Sie neu.');
  });

  it('fragt beim Schließeinsatz V83 nach dem vorhandenen Schloss und nimmt dann auch ein Foto an', () => {
    const v83 = (details?: Record<string, string>) => mitTuer('bravus-3000', tuer('Lager', 'schloss-v83', '', '', { details }));
    expect(gesperrtHinweis(v83(), 'tueren')).toBe('Tür 1: Bitte beantworten Sie: Ist schon ein Schloss der Serie 83 vorhanden?');
    expect(senden(v83({ vorhanden: 'vielleicht' })).ok).toBe(false);
    const foto = [{ fileName: 'schloss-test.jpg', category: 'objektfoto' as const }];
    const ja = v83({ vorhanden: 'ja', bezeichnung: 'Testschloss 83/55', koerper: 'alte Angabe' });
    expect(tuerZeile(ja, foto)).toBe(
      'Lager · Schließeinsatz V83 für die Serie 83 · ABUS Bravus 3000 · Passung prüfen'
        + ' · Ist schon ein Schloss der Serie 83 vorhanden? Ja · 1 Stück · Genaue Bezeichnung des Schlosses: Testschloss 83/55',
    );
    expect(tuerZeile(v83({ vorhanden: 'nein', koerper: 'Breite 50 mm' }))).toContain('Gewünschter Schlosskörper: Breite 50 mm');
    // Ohne vorhandenes Schloss gibt es nichts zu fotografieren.
    expect(senden(v83({ vorhanden: 'nein' }), foto).ok).toBe(false);
    // Freitext steht im Vorgang, in der Mail nur als „übermittelt“.
    const vorgang = senden(ja, foto);
    const mail = Object.fromEntries(schliessanlageMailZeilen(vorgang.ok ? vorgang.payload : {}, foto)!);
    expect(mail['Tür 1']).not.toContain('Testschloss');
    expect(mail['Außerdem übermittelt']).toContain('Angaben zu Schlössern und Sonderformen');
    expect(mail.Unterlagen).toBe('Fotos zu Schlössern und Sonderformen (1)');
  });
});

describe('Sonderformen, Ausführung und Teile', () => {
  it('Hebel- und Außenrundzylinder haben eigene Angaben und kein Profilzylindermaß', () => {
    const hebel = tuer('Briefkasten', HEBELZYLINDER, '', '', { details: { einsatzort: 'Briefkasten', richtung: 'links', hebel: '35 mm, gekröpft', fremd: 'x' } });
    const zeile = tuerZeile(mitTuer('vitess-2000', hebel));
    expect(zeile).toContain('Hebelzylinder Ø 24 mm · ABUS Vitess 2000 · Einbaumaß prüfen wir · Öffnungsrichtung: Nach links · 1 Stück');
    expect(zeile).toContain('Einsatzort: Briefkasten · Vorhandener Hebel: 35 mm, gekröpft');
    expect(zeile).not.toContain('fremd');
    const rund = tuer('Zusatzschloss', AUSSENRUNDZYLINDER, '', '', { details: { hersteller: 'Testmarke', typ: 'T1' } });
    expect(tuerZeile(mitTuer('magtec-1500', rund))).toContain('Außenrundzylinder Typ A, Ø 28 mm · ABUS Magtec 1500');
    expect(senden(mitTuer('magtec-1500', { ...rund, measureA: '30' })).ok).toBe(false);
  });

  it('kompakt oder modular fragt nur Vitess; Teile gehen als Anfrage mit und fallen ohne ABUS weg', () => {
    const wahl = { ...BEISPIEL, bauart: 'modular' as const, teile: ['schraube', 'langer-hals', 'erfunden'], teileHinweis: 'Schraube 65 mm' };
    const vitess = senden({ ...wahl, abusModell: 'vitess-2000' });
    if (!vitess.ok) throw new Error('abgelehnt');
    expect(vitess.payload).toMatchObject({ bauart: 'modular', teile: ['schraube'], teileHinweis: 'Schraube 65 mm' });
    const zeilen = vitess.summary.flatMap((s) => s.rows);
    expect(zeilen).toContainEqual({ label: 'Ausführung', value: 'Modulare Zylinder' });
    expect(zeilen).toContainEqual({ label: 'Teile auf Anfrage', value: 'Befestigungsschraube in Wunschlänge' });
    expect(zeilen).toContainEqual({ label: 'Angaben dazu', value: 'Schraube 65 mm' });
    expect(buildPayloadBase(wahl)).toMatchObject({ bauart: '', teile: ['langer-hals', 'schraube'] });
    expect(buildPayloadBase({ ...wahl, ...BKS })).toMatchObject({ abusModell: '', bauart: '', teile: [], teileHinweis: '' });
  });

  it('ohne Marke steht kein System an der Tür', () => {
    expect(tuerAngaben(INITIAL.doors[0], { desiredSystem: 'offen', abusModell: '' }, KATALOG)).toBe('Bauform offen · Maß noch nicht gemessen · 1 Stück');
  });
});
