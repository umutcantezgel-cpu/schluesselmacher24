import { describe, expect, it } from 'vitest';

import magtecRoh from '../../../content/abus-magtec.json';
import pz88Roh from '../../../content/bks-pz88.json';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';

import { SYSTEM_ANFRAGE_QUELLE, systemAnfrageVorgang } from './anfrage';
import { systemBestellungSchema } from './bestellung-schema';
import {
  anfrageNoetig,
  ausfuehrungVon,
  bestellDetails,
  bestellungProblem,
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
 * Maße der Zylindersysteme (REQ-23 bis REQ-25, A-202): Listenmaße mit Preis, alles andere als Sondermaß mit Preis auf
 * Anfrage. Bei ABUS Magtec geht jedes ganze Maß ab 20 mm, auch 28 oder 32; bei BKS PZ 88 nur länger als die Liste.
 * Kein Maß wird gerundet oder getauscht: 30/55 ist etwas anderes als 55/30.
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

describe('Außen und innen bleiben, wie sie sind', () => {
  it('30/55 und 55/30 kosten gleich viel, sind aber zwei verschiedene Zylinder', () => {
    const [a, b] = preisAufstellung(magtec, einzel(zylinder('knauf', 30, 55), zylinder('knauf', 55, 30))).bloecke.map((x) => x.posten[0]);
    expect(a.stueckCents).toBe(b.stueckCents);
    expect([a.kennung, b.kennung]).toEqual(['MAGTEC-KZ-30-55', 'MAGTEC-KZ-55-30']);
    expect(postenText(a)).toContain('außen 30 mm / innen 55 mm (Knaufseite)');
    expect(postenText(b)).toContain('außen 55 mm / innen 30 mm (Knaufseite)');
  });
});

describe('Sondermaße (REQ-25, A-202)', () => {
  it.each([
    [magtec, 'doppel-ng', 28, 32],
    [magtec, 'doppel-standard', 28, 30],
    [magtec, 'doppel-freilauf', 33, 47],
    [magtec, 'doppel-ng', 75, 30],
    [magtec, 'doppel-standard', 72, 140],
    [magtec, 'knauf', 30, 200],
    [magtec, 'halb', 85, undefined],
    [magtec, 'halb', 28, undefined],
    [pz88, 'doppel-gf-beidseitig', 85, 90],
    [pz88, 'doppel-gf-einseitig', 27, 85],
  ] as const)('%#: angenommen, nur auf Anfrage und ohne Betrag', (daten, id, aussenMm, innenMm) => {
    const b = einzel(zylinder(id, aussenMm, innenMm));
    expect(bestellungProblem(daten, b)).toBeNull();
    expect(stueckpreisCents(daten, b.weg === 'einzel' ? b.zylinder[0] : zylinder(id, 0))).toBeNull();
    expect(anfrageNoetig(daten, b)).toContain('Für Sondermaße (');
    const aufstellung = preisAufstellung(daten, b);
    expect(aufstellung.bloecke[0].posten[0]).toMatchObject({ aussenMm, angeboten: true, preisAufAnfrage: true });
    expect(postenText(aufstellung.bloecke[0].posten[0])).toContain('Sondermaß, Preis auf Anfrage');
    expect(postenText(aufstellung.bloecke[0].posten[0])).not.toContain('0,00');
    expect(summeText(aufstellung)).toBe('Preis auf Anfrage');
  });

  it.each([
    [magtec, 'doppel-ng', 19, 30],
    [magtec, 'doppel-ng', 201, 30],
    [magtec, 'knauf', 30, 201],
    [magtec, 'doppel-standard', 30.5, 40],
    [pz88, 'doppel-gf-beidseitig', 27, 85],
    [pz88, 'doppel-gf-beidseitig', 85, 27],
    [pz88, 'doppel-gf-beidseitig', 33, 40],
    [pz88, 'doppel-gf-einseitig', 85, 31],
    [pz88, 'doppel-gf-einseitig', 31, 85],
  ] as const)('%#: abgelehnt', (daten, id, aussenMm, innenMm) => {
    expect(zylinderProblem(daten, zylinder(id, aussenMm, innenMm))).not.toBeNull();
    expect(istSondermass(ausfuehrungVon(daten, id)!, aussenMm, innenMm)).toBe(false);
  });

  it('nennt bei einem falschen Maß, was es gibt', () => {
    expect(text(zylinderProblem(magtec, zylinder('doppel-ng', 15, 30))!)).toBe(
      'Das Außenmaß 15 mm gibt es bei „Doppelzylinder, Mit Not- und Gefahrenfunktion“ nicht. Möglich: 30 bis 70 mm, andere Maße von 20 bis 200 mm auf Anfrage.',
    );
    expect(text(zylinderProblem(magtec, zylinder('doppel-ng', 30, 12))!)).toBe(
      'Das Innenmaß 12 mm gibt es bei „Doppelzylinder, Mit Not- und Gefahrenfunktion“ nicht. Möglich: 30 bis 70 mm, andere Maße von 20 bis 200 mm auf Anfrage.',
    );
  });

  it('endet bei 200 mm; bei BKS PZ 88 beginnt es über dem längsten Maß der Liste', () => {
    expect(laengstesMass(ausfuehrungVon(magtec, 'doppel-ng')!)).toBe(70);
    expect(laengstesMass(ausfuehrungVon(pz88, 'doppel-gf-einseitig')!)).toBe(80);
    expect(zylinderProblem(magtec, zylinder('doppel-ng', 201, 30))).toBe('Maße über 200 mm je Seite gibt es nicht. Bitte prüfen Sie Ihre Eingabe.');
  });

  it('ein Wechsel der Ausführung behält jedes Maß, das dort geht, und rundet nie', () => {
    expect(mitAusfuehrung(magtec, zylinder('doppel-ng', 28, 47), 'doppel-freilauf')).toMatchObject({ aussenMm: 28, innenMm: 47 });
    expect(mitAusfuehrung(magtec, zylinder('doppel-ng', 75, 30), 'knauf')).toMatchObject({ aussenMm: 75, innenMm: 30 });
    // Vom Halbzylinder kommt kein Innenmaß mit: Es bleibt leer, bis der Kunde es wählt.
    expect(mitAusfuehrung(magtec, zylinder('halb', 75), 'doppel-ng')).toMatchObject({ aussenMm: 75, innenMm: 0 });
    expect(mitAussenmass(magtec, zylinder('doppel-ng', 30, 45), 28)).toMatchObject({ aussenMm: 28, innenMm: 45 });
    // 27 mm außen bleibt bei der einseitigen Gefahrenfunktion fest; zurück ist A neu zu wählen, B bleibt.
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
    // 44,90 € und 2 × 8,90 €; zwei Zylinder 28/32 ohne Preis.
    expect(a).toMatchObject({ summeCents: 4490 + 2 * 890, preisOffen: 2, zylinderAnzahl: 3 });
    expect(text(summeText(a))).toBe('Zwischensumme 62,70 €, ohne 2 Zylinder mit Preis auf Anfrage');
    expect(summeText({ summeCents: 0, preisOffen: 1 })).toBe('Preis auf Anfrage');
    expect(text(summeText({ summeCents: 4990 }))).toBe('49,90 €');
    expect(bestellDetails(magtec, b)).toContain(
      'Ihre Schließung · Haustür: 2 × Doppelzylinder, Mit Not- und Gefahrenfunktion · außen 28 mm / innen 32 mm · Sondermaß, Preis auf Anfrage',
    );
  });

  it('die Anfrage nimmt sie an, für Magtec wie für BKS PZ 88', () => {
    const vorgang = systemAnfrageVorgang({ bestellung: b, consent: true }, magtec);
    if (!vorgang.ok) throw new Error('Anfrage erwartet');
    expect(vorgang.payload).toMatchObject({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', richtwertCents: 6270, preisAufAnfrage: 2, preiseBestaetigt: false });
    const preis = vorgang.summary.find((s) => s.title === 'Preis')!.rows.map((z) => text(`${z.label}: ${z.value}`));
    expect(preis.slice(0, 2)).toEqual(['Preis auf Anfrage: 2 Zylinder', 'Zwischensumme der übrigen Zylinder und Schlüssel laut Preisraster: 62,70 €']);
    const pz = systemAnfrageVorgang({ bestellung: einzel(zylinder('doppel-gf-einseitig', 27, 95)), consent: true }, pz88);
    expect(pz.ok && pz.payload).toMatchObject({ system: 'bks-pz88', productId: 'bks-pz88-einzel', preisAufAnfrage: 1 });
  });
});

describe('Geleerte und feste Maße werden genannt (REQ-24)', () => {
  /** Hinweis beim Wechsel der Ausführung, mit gewöhnlichen Leerzeichen. */
  const wechsel = (daten: ZylinderSystemDaten, z: SystemZylinder, id: string) => {
    const hinweis = masseGeaendertText(z, mitAusfuehrung(daten, z, id));
    return hinweis === null ? null : text(hinweis);
  };

  it('nennt das Maß, das nicht mehr passt, und das feste Maß der neuen Ausführung', () => {
    expect(wechsel(pz88, zylinder('knauf', 27, 60), 'doppel-gf-beidseitig')).toBe('Bitte wählen Sie Außenmaß A neu: 27 mm passt nicht zu dieser Auswahl.');
    expect(wechsel(pz88, zylinder('doppel-gf-beidseitig', 45, 60), 'doppel-gf-einseitig')).toBe('Außenmaß A ist bei dieser Ausführung immer 27 mm, nicht 45 mm.');
  });

  it('beim Halbzylinder zählt nur Maß A; das Innenmaß kommt oder geht mit der Bauform', () => {
    expect(wechsel(magtec, zylinder('doppel-ng', 45, 60), 'halb')).toBeNull();
    expect(wechsel(magtec, zylinder('halb', 45), 'doppel-standard')).toBeNull();
    expect(wechsel(pz88, zylinder('halb', 27), 'doppel-gf-beidseitig')).toBe('Bitte wählen Sie Außenmaß A neu: 27 mm passt nicht zu dieser Auswahl.');
  });

  it('nach dem festen 27 mm der einseitigen Ausführung ist A neu zu wählen', () => {
    expect(wechsel(pz88, zylinder('doppel-gf-einseitig', 27, 45), 'halb')).toBe('Bitte wählen Sie Maß A neu: 27 mm passt nicht zu dieser Auswahl.');
    for (const id of ['doppel-gf-beidseitig', 'knauf']) {
      expect(wechsel(pz88, zylinder('doppel-gf-einseitig', 27, 45), id), id).toBe('Bitte wählen Sie Außenmaß A neu: 27 mm passt nicht zu dieser Auswahl.');
    }
  });

  it('schweigt, wenn nichts gerückt ist oder das Maß schon leer war', () => {
    expect(wechsel(magtec, zylinder('doppel-ng', 30, 45), 'doppel-standard')).toBeNull();
    expect(wechsel(magtec, zylinder('doppel-ng', 28, 47), 'knauf')).toBeNull();
    expect(masseGeaendertText({ aussenMm: 0, innenMm: 0 }, { aussenMm: 27, innenMm: 0 })).toBeNull();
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
    expect(text(postenText(preisAufstellung(magtec, einzel(zylinder('knauf', 0, 35))).bloecke[0].posten[0]))).toContain('außen fehlt / innen 35 mm (Knaufseite)');
  });

  it('der Server lehnt sie ab: Schema der Bestellung und Anfrage', () => {
    for (const z of [zylinder('doppel-gf-beidseitig', 0, 31), zylinder('doppel-gf-beidseitig', 31, 0), zylinder('halb', 0)]) {
      expect(systemBestellungSchema.safeParse(einzel(z)).success).toBe(false);
      expect(systemAnfrageVorgang({ bestellung: einzel(z), consent: true }, pz88).ok).toBe(false);
      expect(bestellungProblem(pz88, einzel(z))).toContain('Bitte geben Sie');
    }
    expect(systemBestellungSchema.safeParse(einzel(zylinder('doppel-gf-beidseitig', 31, 31))).success).toBe(true);
  });
});
