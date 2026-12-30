import { describe, expect, it } from 'vitest';

import magtecRoh from '../../../content/abus-magtec.json';
import pz88Roh from '../../../content/bks-pz88.json';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';

import { systemAnfrageVorgang } from './anfrage';
import { systemBestellungSchema } from './bestellung-schema';
import { aufstellungZeilen, bereinigteBestellung, bestellDetails, bestellungProblem, mitAusfuehrung, mitAussenmass, preisAufstellung, zylinderProblem } from './kern';
import type { SystemBestellung, SystemZylinder } from './typen';

/*
 * Zubehör zum Zylinder (REQ-31 Stulpschraube, REQ-32 Vorhängeschloss): prüfbar in Browser und Server, sichtbar in jeder
 * Aufstellung und ohne Preis ein unverbindlicher Wunsch, der die Summe nicht ändert.
 */

/** Zubehör am Halbzylinder aus den Daten; ABUS Magtec führt seine Schlösser seit A-202 als eigene Positionen (schloesser.ts). */
const magtec = ladeAbusMagtec({ ...magtecRoh, zubehoer: { ...magtecRoh.zubehoer, vorhaengeschloss: { halbzylinderAussenMm: 30 } } });
const pz88 = ladeBksPz88(pz88Roh);

const bks = (teil: Partial<SystemZylinder> = {}): SystemZylinder => ({ uid: 'z1', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31, menge: 2, tuer: 'Haustür', ...teil });
const halb = (aussenMm: number, teil: Partial<SystemZylinder> = {}): SystemZylinder => ({ uid: 'h1', ausfuehrung: 'halb', aussenMm, menge: 1, ...teil });
const sperr = (...zylinder: SystemZylinder[]): SystemBestellung => ({ weg: 'sperr', gruppen: [{ uid: 'g', name: 'Haus', schluessel: 3, zylinder }] });

describe('Stulpschraube (REQ-31)', () => {
  it('steht als eigene Zeile in Aufstellung und Angaben, die Summe bleibt gleich', () => {
    const ohne = preisAufstellung(pz88, sperr(bks()));
    const mit = sperr(bks({ stulpschraube: { laengeMm: 60 } }));
    const zeilen = aufstellungZeilen(preisAufstellung(pz88, mit));
    expect(zeilen).toContainEqual({
      label: 'Haus · Haustür · Stulpschraube',
      value: '2 × neu · Länge wie die alte Schraube, 60 mm · unverbindlicher Wunsch, Preis auf Anfrage, nicht in der Summe',
    });
    expect(preisAufstellung(pz88, mit).summeCents).toBe(ohne.summeCents);
    expect(bestellDetails(pz88, mit)).toContain('Haus · Haustür · Stulpschraube: 2 × neu');
    expect(bestellDetails(pz88, sperr(bks({ stulpschraube: { laengeMm: null } })))).toContain('Länge 40 mm (Empfehlung)');
    // Kein Betrag und kein interner Preis in der Zeile.
    expect(zeilen.find((z) => z.label.endsWith('Stulpschraube'))!.value).not.toMatch(/€|Einkauf/);
  });

  it('liegt bei ABUS Magtec bei; dort steht nur die Länge der alten Schraube', () => {
    const b = sperr({ ...halb(30), stulpschraube: { laengeMm: 70 } });
    expect(bestellDetails(magtec, b)).toContain('Stulpschraube: liegt bei · Länge der alten Schraube 70 mm');
  });

  it('prüft die Länge: 20 bis 150 mm, ganze Zahl oder unbekannt', () => {
    for (const laengeMm of [20, 40, 150, null]) expect(zylinderProblem(pz88, bks({ stulpschraube: { laengeMm } })), String(laengeMm)).toBeNull();
    for (const laengeMm of [5, 19, 151, 40.5]) expect(zylinderProblem(pz88, bks({ stulpschraube: { laengeMm } })), String(laengeMm)).toContain('von 20 bis 150');
    expect(zylinderProblem({ ...pz88, zubehoer: undefined }, bks({ stulpschraube: { laengeMm: 40 } }))).toContain('nicht an');
  });

  it('nennt der Inhaber einen Preis, zählt er je Stück in die Summe', () => {
    const daten = ladeBksPz88({ ...pz88Roh, zubehoer: { ...pz88Roh.zubehoer, stulpschraube: { ...pz88Roh.zubehoer.stulpschraube, preisCents: 123 } } });
    const mit = preisAufstellung(daten, sperr(bks({ stulpschraube: { laengeMm: 60 } })));
    expect(mit.summeCents).toBe(2 * 3490 + 2 * 123);
    expect(aufstellungZeilen(mit).find((z) => z.label.endsWith('Stulpschraube'))!.value.replace(/\s/g, ' ')).toBe('2 × neu · Länge wie die alte Schraube, 60 mm · je 1,23 €');
  });
});

describe('Vorhängeschloss (REQ-32)', () => {
  const MELDUNG = 'Das Vorhängeschloss passt nur zum Halbzylinder mit 30 mm Schlüsselseite. Längere Halbzylinder stehen über und blockieren.';

  it('nur zum Halbzylinder mit 30 mm Schlüsselseite', () => {
    const b = sperr(halb(30, { vorhaengeschloss: true }));
    expect(bestellungProblem(magtec, b)).toBeNull();
    expect(bestellDetails(magtec, b)).toContain('Vorhängeschloss: 1 × passend zum Halbzylinder mit 30 mm Schlüsselseite · unverbindlicher Wunsch, Preis auf Anfrage, nicht in der Summe');
    expect(preisAufstellung(magtec, b).summeCents).toBe(3490);
    for (const mm of [35, 40, 70, 75]) expect(zylinderProblem(magtec, halb(mm, { vorhaengeschloss: true })), `${mm} mm`).toBe(MELDUNG);
    for (const id of ['doppel-standard', 'doppel-ng', 'knauf']) {
      expect(zylinderProblem(magtec, { uid: 'z', ausfuehrung: id, aussenMm: 30, innenMm: 30, menge: 1, vorhaengeschloss: true }), id).toBe(MELDUNG);
    }
  });

  it('bei BKS PZ 88 gibt es kein 30-mm-Maß, also auch kein passendes Vorhängeschloss', () => {
    for (const mm of [27, 31, 35]) expect(zylinderProblem(pz88, halb(mm, { vorhaengeschloss: true })), `${mm} mm`).toBe(MELDUNG);
  });

  it('fällt weg, wenn Maß oder Bauform wechselt', () => {
    const z = halb(30, { vorhaengeschloss: true, stulpschraube: { laengeMm: 60 } });
    expect(mitAussenmass(magtec, z, 30)).toHaveProperty('vorhaengeschloss', true);
    expect(mitAussenmass(magtec, z, 35)).not.toHaveProperty('vorhaengeschloss');
    const doppel = mitAusfuehrung(magtec, z, 'doppel-ng');
    expect(doppel).not.toHaveProperty('vorhaengeschloss');
    expect(doppel).toHaveProperty('stulpschraube', { laengeMm: 60 });
  });

  it('ABUS Magtec bietet es in den Daten nicht mehr an der Zylinderzeile an (A-202)', () => {
    expect(zylinderProblem(ladeAbusMagtec(magtecRoh), halb(30, { vorhaengeschloss: true }))).toBe('Ein Vorhängeschloss bieten wir bei ABUS Magtec nicht an.');
  });

  it('nennt keinen Hersteller', () => {
    expect(aufstellungZeilen(preisAufstellung(magtec, sperr(halb(30, { vorhaengeschloss: true })))).map((z) => z.value).join(' ')).not.toMatch(/basi/i);
  });
});

describe('Weg durch Schema und Anfrage', () => {
  it('das Schema lässt beide Felder durch, die Bereinigung entfernt ein abgewähltes Vorhängeschloss', () => {
    const b = sperr(halb(30, { vorhaengeschloss: true, stulpschraube: { laengeMm: null } }));
    expect(systemBestellungSchema.parse(b)).toEqual(b);
    const ab = bereinigteBestellung(sperr(halb(30, { vorhaengeschloss: false })));
    expect(ab.weg === 'sperr' && ab.gruppen[0].zylinder[0]).not.toHaveProperty('vorhaengeschloss');
  });

  it('die Anfrage trägt das Zubehör in Zusammenfassung und Angaben', () => {
    const vorgang = systemAnfrageVorgang({ bestellung: sperr(bks({ stulpschraube: { laengeMm: 60 } })), consent: true }, pz88);
    if (!vorgang.ok) throw new Error('Anfrage erwartet');
    expect(vorgang.summary.find((s) => s.title === 'Haus')!.rows.map((z) => z.label)).toContain('Haustür · Stulpschraube');
    expect(String(vorgang.payload.details)).toContain('Stulpschraube: 2 × neu');
  });
});
