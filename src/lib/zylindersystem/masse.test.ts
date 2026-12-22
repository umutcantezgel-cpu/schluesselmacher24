import { describe, expect, it } from 'vitest';

import magtecRoh from '../../../content/abus-magtec.json';
import pz88Roh from '../../../content/bks-pz88.json';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';

import { SYSTEM_ANFRAGE_QUELLE, systemAnfrageVorgang } from './anfrage';
import { systemBestellungSchema } from './bestellung-schema';
import {
  anfrageNoetig,
  aussenMasse,
  ausfuehrungVon,
  bestellDetails,
  bestellungProblem,
  innenMasseZu,
  istSondermass,
  laengstesMass,
  mitAusfuehrung,
  mitAussenmass,
  postenText,
  preisAufstellung,
  stueckpreisCents,
  summeText,
  zylinderProblem,
} from './kern';
import { masseGeaendertText } from './masse';
import type { SystemBestellung, SystemZylinder, ZylinderSystemDaten } from './typen';

/*
 * Verkürzte Zylinder und Sondermaße (REQ-24, REQ-25): ABUS Magtec 28/32 bis 28/47 nur mit Not- und Gefahrenfunktion
 * und nur mit Preis auf Anfrage, längere Maße als Sondermaß. Tippfehler wie 28/30 oder 30/32 gibt es nicht.
 */

const magtec: ZylinderSystemDaten = ladeAbusMagtec(magtecRoh);
const pz88: ZylinderSystemDaten = ladeBksPz88(pz88Roh);

const zylinder = (ausfuehrung: string, aussenMm: number, innenMm?: number, teil: Partial<SystemZylinder> = {}): SystemZylinder => ({
  uid: 'z1',
  ausfuehrung,
  aussenMm,
  ...(innenMm === undefined ? {} : { innenMm }),
  menge: 1,
  ...teil,
});
const einzel = (...z: SystemZylinder[]): SystemBestellung => ({ weg: 'einzel', zylinder: z.map((x, i) => ({ ...x, uid: `z${i}`, schluessel: 3 })) });
const text = (wert: string) => wert.replace(/\s/g, ' ');

describe('Verkürzte Zylinder ABUS Magtec (REQ-24)', () => {
  it.each([32, 37, 42, 47])('28/%i mit Not- und Gefahrenfunktion: wählbar, Preis auf Anfrage', (innenMm) => {
    const z = zylinder('doppel-ng', 28, innenMm);
    expect(zylinderProblem(magtec, z)).toBeNull();
    expect(stueckpreisCents(magtec, z)).toBeNull();
    const a = preisAufstellung(magtec, einzel(z));
    expect(a.bloecke[0].posten[0]).toMatchObject({ angeboten: true, preisAufAnfrage: true, stueckCents: 0, kennung: `MAGTEC-DZNG-28-${innenMm}` });
    expect(postenText(a.bloecke[0].posten[0])).toBe(`1 × Doppelzylinder, Mit Not- und Gefahrenfunktion · außen 28 mm / innen ${innenMm} mm · Preis auf Anfrage`);
    expect(anfrageNoetig(magtec, einzel(z))).toBe(
      `Für verkürzte Zylinder (28/${innenMm}) nennen wir den Preis auf Anfrage. Bitte schicken Sie Ihre Zusammenstellung im Konfigurator als kostenlose Anfrage.`,
    );
  });

  it.each([
    [27, 30],
    [28, 30],
    [28, 35],
    [30, 32],
    [32, 28],
    [28, 28],
    [28, 75],
  ])('%i/%i gibt es nicht', (aussenMm, innenMm) => {
    for (const id of ['doppel-ng', 'doppel-standard', 'knauf']) {
      expect(zylinderProblem(magtec, zylinder(id, aussenMm, innenMm)), id).not.toBeNull();
      expect(preisAufstellung(magtec, einzel(zylinder(id, aussenMm, innenMm))).bloecke[0].posten[0]).toMatchObject({ angeboten: false, kennung: '' });
    }
  });

  it('28/32 gibt es nur mit Not- und Gefahrenfunktion', () => {
    for (const id of ['doppel-standard', 'knauf']) expect(zylinderProblem(magtec, zylinder(id, 28, 32)), id).toContain('Das Außenmaß 28 mm');
    expect(zylinderProblem(magtec, zylinder('halb', 28))).toContain('Das Maß 28 mm');
  });

  it('nennt bei einem falschen Maß, was es gibt', () => {
    expect(zylinderProblem(magtec, zylinder('doppel-ng', 27, 30))).toBe(
      'Das Außenmaß 27 mm gibt es bei „Doppelzylinder, Mit Not- und Gefahrenfunktion“ nicht. Möglich: 30 bis 70 mm, dazu 28/32, 28/37, 28/42 und 28/47 mm.',
    );
    expect(zylinderProblem(magtec, zylinder('doppel-ng', 28, 30))).toBe(
      'Das Innenmaß 30 mm gibt es bei „Doppelzylinder, Mit Not- und Gefahrenfunktion“ mit 28 mm außen nicht. Möglich: 32, 37, 42 und 47 mm.',
    );
  });

  it('die Auswahl zeigt zu 28 mm nur die festen Innenmaße, sonst die Liste', () => {
    const ng = ausfuehrungVon(magtec, 'doppel-ng')!;
    const standard = ausfuehrungVon(magtec, 'doppel-standard')!;
    expect(aussenMasse(ng)).toEqual([28, 30, 35, 40, 45, 50, 55, 60, 65, 70]);
    expect(innenMasseZu(ng, 28)).toEqual([32, 37, 42, 47]);
    expect(innenMasseZu(ng, 30)).toEqual(ng.innenMm);
    expect(aussenMasse(standard)).toEqual(standard.aussenMm);
    expect(innenMasseZu(ausfuehrungVon(magtec, 'halb')!, 30)).toEqual([]);
  });

  it('Wechsel von Außenmaß und Ausführung bleibt immer bei wählbaren Maßen', () => {
    expect(mitAussenmass(magtec, zylinder('doppel-ng', 30, 45), 28)).toMatchObject({ aussenMm: 28, innenMm: 47 });
    expect(mitAussenmass(magtec, zylinder('doppel-ng', 28, 37), 30)).toMatchObject({ aussenMm: 30, innenMm: 35 });
    expect(mitAussenmass(magtec, zylinder('doppel-ng', 30, 60), 28)).toMatchObject({ aussenMm: 28, innenMm: 47 });
    expect(mitAusfuehrung(magtec, zylinder('doppel-ng', 28, 37), 'doppel-standard')).toMatchObject({ aussenMm: 30, innenMm: 35 });
    const halb = mitAusfuehrung(magtec, zylinder('doppel-ng', 28, 37), 'halb');
    expect(halb).toMatchObject({ aussenMm: 30 });
    expect(halb).not.toHaveProperty('innenMm');
  });

  it('nennt der Inhaber einen Preis, ist das Paar sofort bestellbar', () => {
    const mitPreis = ladeAbusMagtec({
      ...magtecRoh,
      ausfuehrungen: magtecRoh.ausfuehrungen.map((a) => (a.id === 'doppel-ng' ? { ...a, kurzmasse: [{ aussenMm: 28, innenMm: 32, preisCents: 12_345 }] } : a)),
    });
    const b = einzel(zylinder('doppel-ng', 28, 32, { menge: 2 }));
    expect(anfrageNoetig(mitPreis, b)).toBeNull();
    expect(preisAufstellung(mitPreis, b).summeCents).toBe(24_690);
    expect(preisAufstellung(mitPreis, b)).not.toHaveProperty('preisOffen');
  });
});

describe('Sondermaße über der Liste (REQ-25)', () => {
  it.each([
    [magtec, 'doppel-ng', 75, 30],
    [magtec, 'doppel-standard', 72, 140],
    [magtec, 'knauf', 30, 200],
    [magtec, 'halb', 85, undefined],
    [pz88, 'doppel-gf-beidseitig', 85, 90],
    [pz88, 'doppel-gf-einseitig', 27, 85],
  ] as const)('%#: angenommen, nur auf Anfrage', (daten, id, aussenMm, innenMm) => {
    const b = einzel(zylinder(id, aussenMm, innenMm));
    expect(bestellungProblem(daten, b)).toBeNull();
    expect(anfrageNoetig(daten, b)).toContain('Für Sondermaße (');
    expect(postenText(preisAufstellung(daten, b).bloecke[0].posten[0])).toContain('Sondermaß, Preis auf Anfrage');
  });

  it.each([
    [magtec, 'doppel-ng', 30, 32],
    [magtec, 'doppel-ng', 33, 40],
    [magtec, 'doppel-ng', 33, 90],
    [magtec, 'doppel-ng', 201, 30],
    [magtec, 'knauf', 30, 201],
    [pz88, 'doppel-gf-beidseitig', 27, 85],
    [pz88, 'doppel-gf-beidseitig', 85, 27],
    [pz88, 'doppel-gf-einseitig', 85, 31],
    [pz88, 'doppel-gf-einseitig', 31, 85],
  ] as const)('%#: abgelehnt', (daten, id, aussenMm, innenMm) => {
    expect(zylinderProblem(daten, zylinder(id, aussenMm, innenMm))).not.toBeNull();
    expect(istSondermass(ausfuehrungVon(daten, id)!, aussenMm, innenMm)).toBe(false);
  });

  it('beginnt über dem längsten Maß der Liste und endet bei 200 mm', () => {
    expect(laengstesMass(ausfuehrungVon(magtec, 'doppel-ng')!)).toBe(70);
    expect(laengstesMass(ausfuehrungVon(pz88, 'doppel-gf-einseitig')!)).toBe(80);
    expect(zylinderProblem(magtec, zylinder('doppel-ng', 201, 30))).toBe('Maße über 200 mm je Seite gibt es nicht. Bitte prüfen Sie Ihre Eingabe.');
  });

  it('ein Wechsel der Bauform behält ein Sondermaß, macht aber keines daraus', () => {
    expect(mitAusfuehrung(magtec, zylinder('doppel-ng', 75, 30), 'knauf')).toMatchObject({ aussenMm: 75, innenMm: 30 });
    // Vom Halbzylinder kommt kein Innenmaß mit: Es bleibt leer, bis der Kunde es wählt.
    expect(mitAusfuehrung(magtec, zylinder('halb', 75), 'doppel-ng')).toMatchObject({ aussenMm: 75, innenMm: 0 });
    // 27 mm außen bleibt bei der einseitigen Gefahrenfunktion fest.
    expect(mitAusfuehrung(pz88, zylinder('doppel-gf-beidseitig', 85, 40), 'doppel-gf-einseitig')).toMatchObject({ aussenMm: 27, innenMm: 40 });
  });
});

describe('Summen und Anfrage mit offenem Preis', () => {
  const b: SystemBestellung = {
    weg: 'sperr',
    gruppen: [{ uid: 'g', name: '', schluessel: 11, zylinder: [zylinder('doppel-ng', 28, 32, { menge: 2, tuer: 'Haustür' }), zylinder('doppel-standard', 30, 30, { uid: 'z2' })] }],
  };

  it('zählt Zylinder ohne Preis nicht mit und sagt es dazu', () => {
    const a = preisAufstellung(magtec, b);
    // 49,90 € und 2 × 9,90 €; zwei Zylinder 28/32 ohne Preis.
    expect(a).toMatchObject({ summeCents: 4990 + 2 * 990, preisOffen: 2, zylinderAnzahl: 3 });
    expect(text(summeText(a))).toBe('69,70 € ohne 2 Zylinder mit Preis auf Anfrage');
    expect(summeText({ summeCents: 0, preisOffen: 1 })).toBe('Preis auf Anfrage');
    expect(text(summeText({ summeCents: 4990 }))).toBe('49,90 €');
    expect(bestellDetails(magtec, b)).toContain('Ihre Schließung · Haustür: 2 × Doppelzylinder, Mit Not- und Gefahrenfunktion · außen 28 mm / innen 32 mm · Preis auf Anfrage');
  });

  it('die Anfrage nimmt sie an, für Magtec wie für BKS PZ 88', () => {
    const vorgang = systemAnfrageVorgang({ bestellung: b, consent: true }, magtec, 9999);
    if (!vorgang.ok) throw new Error('Anfrage erwartet');
    expect(vorgang.payload).toMatchObject({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', richtwertCents: 6970, preisAufAnfrage: 2, preiseBestaetigt: true });
    const preis = vorgang.summary.find((s) => s.title === 'Preis')!.rows.map((z) => text(`${z.label}: ${z.value}`));
    expect(preis.slice(0, 2)).toEqual(['Zylinder mit Preis auf Anfrage: 2 Stück', 'Summe der übrigen Zylinder und Schlüssel laut Preisraster: 69,70 €']);
    const pz = systemAnfrageVorgang({ bestellung: einzel(zylinder('doppel-gf-einseitig', 27, 95)), consent: true }, pz88);
    expect(pz.ok && pz.payload).toMatchObject({ system: 'bks-pz88', productId: 'bks-pz88-einzel', preisAufAnfrage: 1 });
  });
});

describe('Geänderte Maße werden genannt (REQ-24)', () => {
  /** Hinweis beim Wechsel der Ausführung, mit gewöhnlichen Leerzeichen. */
  const wechsel = (daten: ZylinderSystemDaten, z: SystemZylinder, id: string) => {
    const hinweis = masseGeaendertText(z, mitAusfuehrung(daten, z, id));
    return hinweis === null ? null : text(hinweis);
  };

  it('nennt altes und neues Paar, wenn die neue Ausführung das alte nicht führt', () => {
    expect(wechsel(magtec, zylinder('doppel-ng', 28, 47), 'doppel-standard')).toBe(
      'Wir haben Ihre Maße auf 30/45 mm geändert, weil es 28/47 mm in dieser Ausführung nicht gibt.',
    );
    expect(wechsel(pz88, zylinder('doppel-gf-beidseitig', 45, 60), 'doppel-gf-einseitig')).toBe(
      'Wir haben Ihre Maße auf 27/60 mm geändert, weil es 45/60 mm in dieser Ausführung nicht gibt.',
    );
  });

  it('beim Halbzylinder zählt nur Maß A; das Innenmaß kommt oder geht mit der Bauform', () => {
    expect(wechsel(magtec, zylinder('doppel-ng', 28, 47), 'halb')).toBe('Wir haben Maß A auf 30 mm geändert, weil es 28 mm in dieser Ausführung nicht gibt.');
    expect(wechsel(magtec, zylinder('doppel-ng', 45, 60), 'halb')).toBeNull();
    expect(wechsel(magtec, zylinder('halb', 45), 'doppel-standard')).toBeNull();
    expect(wechsel(pz88, zylinder('halb', 27), 'doppel-gf-beidseitig')).toBe('Wir haben Maß A auf 31 mm geändert, weil es 27 mm in dieser Ausführung nicht gibt.');
  });

  it('nach dem festen 27 mm der einseitigen Ausführung bittet der Satz um eine neue Wahl', () => {
    const satz = 'Bitte wählen Sie Maß A neu: 27 mm waren in der bisherigen Ausführung fest.';
    for (const id of ['doppel-gf-beidseitig', 'knauf', 'halb']) expect(wechsel(pz88, zylinder('doppel-gf-einseitig', 27, 45), id), id).toBe(satz);
  });

  it('schweigt, wenn nichts gerückt ist, und erfindet bei leerem Feld kein altes Maß', () => {
    expect(wechsel(magtec, zylinder('doppel-ng', 30, 45), 'doppel-standard')).toBeNull();
    expect(wechsel(magtec, zylinder('doppel-ng', 75, 30), 'knauf')).toBeNull();
    expect(text(masseGeaendertText({ aussenMm: 0, innenMm: 45 }, { aussenMm: 30, innenMm: 45 })!)).toBe('Wir haben Ihre Maße auf 30/45 mm geändert.');
  });
});

describe('Leere Maße (0) sind keine Vorbelegung und nie bestellbar (Wettbewerbs-Check, Prinzip 1)', () => {
  it('bleiben beim Wechsel von Ausführung und Außenmaß leer, außer es gibt nur eines', () => {
    expect(mitAusfuehrung(magtec, zylinder('doppel-standard', 0, 0), 'doppel-ng')).toMatchObject({ aussenMm: 0, innenMm: 0 });
    expect(mitAusfuehrung(magtec, zylinder('doppel-standard', 0, 45), 'knauf')).toMatchObject({ aussenMm: 0, innenMm: 45 });
    expect(mitAussenmass(magtec, zylinder('doppel-ng', 0, 0), 28)).toMatchObject({ aussenMm: 28, innenMm: 0 });
    expect(mitAusfuehrung(pz88, zylinder('doppel-gf-beidseitig', 0, 0), 'doppel-gf-einseitig')).toMatchObject({ aussenMm: 27, innenMm: 0 });
  });

  it('das feste 27 mm der einseitigen Ausführung hat niemand gewählt: Nach dem Wechsel ist A zu wählen, B bleibt', () => {
    expect(mitAusfuehrung(pz88, zylinder('doppel-gf-einseitig', 27, 0), 'doppel-gf-beidseitig')).toMatchObject({ aussenMm: 0, innenMm: 0 });
    for (const id of ['doppel-gf-beidseitig', 'knauf']) {
      expect(mitAusfuehrung(pz88, zylinder('doppel-gf-einseitig', 27, 45), id), id).toMatchObject({ aussenMm: 0, innenMm: 45 });
    }
    expect(mitAusfuehrung(pz88, zylinder('doppel-gf-einseitig', 27, 45), 'halb')).toMatchObject({ aussenMm: 0 });
    // Ohne Wechsel bleibt es stehen, ein selbst gewähltes 27 mm der anderen Bauformen ebenso.
    expect(mitAusfuehrung(pz88, zylinder('doppel-gf-einseitig', 27, 45), 'doppel-gf-einseitig')).toMatchObject({ aussenMm: 27, innenMm: 45 });
    expect(mitAusfuehrung(pz88, zylinder('halb', 27), 'knauf')).toMatchObject({ aussenMm: 27, innenMm: 0 });
  });

  it('nennen, was fehlt, je Bauform', () => {
    expect(zylinderProblem(magtec, zylinder('doppel-ng', 0, 0))).toBe('Bitte geben Sie Außenmaß A und Innenmaß B an.');
    expect(zylinderProblem(magtec, zylinder('doppel-ng', 30, 0))).toBe('Bitte geben Sie Innenmaß B an.');
    expect(zylinderProblem(magtec, zylinder('halb', 0))).toBe('Bitte geben Sie Maß A an.');
    expect(preisAufstellung(magtec, einzel(zylinder('doppel-ng', 28, 0))).bloecke[0].posten[0]).toMatchObject({ angeboten: false, kennung: '' });
    expect(postenText(preisAufstellung(magtec, einzel(zylinder('knauf', 0, 35))).bloecke[0].posten[0]).replace(/\s/g, ' ')).toContain('außen fehlt / innen 35 mm (Knaufseite)');
  });

  it('der Hinweis auf geänderte Maße schweigt, solange Maß A leer war oder wird', () => {
    expect(masseGeaendertText({ aussenMm: 0, innenMm: 0 }, { aussenMm: 27, innenMm: 0 })).toBeNull();
    expect(masseGeaendertText({ aussenMm: 27, innenMm: 0 }, { aussenMm: 0, innenMm: 0 })).toBeNull();
    expect(text(masseGeaendertText({ aussenMm: 28, innenMm: 0 }, { aussenMm: 30, innenMm: 0 })!)).toBe('Wir haben Maß A auf 30 mm geändert, weil es 28 mm in dieser Ausführung nicht gibt.');
  });

  it('der Server lehnt sie ab: Schema der Bestellung und Anfrage', () => {
    for (const z of [zylinder('doppel-gf-beidseitig', 0, 31), zylinder('doppel-gf-beidseitig', 31, 0), zylinder('halb', 0)]) {
      expect(systemBestellungSchema().safeParse(einzel(z)).success).toBe(false);
      expect(systemAnfrageVorgang({ bestellung: einzel(z), consent: true }, pz88).ok).toBe(false);
      expect(bestellungProblem(pz88, einzel(z))).toContain('Bitte geben Sie');
    }
    expect(systemBestellungSchema().safeParse(einzel(zylinder('doppel-gf-beidseitig', 31, 31))).success).toBe(true);
  });
});
