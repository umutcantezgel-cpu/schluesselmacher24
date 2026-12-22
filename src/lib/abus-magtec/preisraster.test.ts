import { describe, expect, it } from 'vitest';

import roh from '../../../content/abus-magtec.json';
import { formatCents } from '@/lib/format';
import { istAngeboten, preisAufstellung, stueckpreisCents, variantenKennung } from '@/lib/zylindersystem/kern';

import fixture from './preisraster-2026-11-28.fixture.json';
import { ladeAbusMagtec } from './laden';

/*
 * Preisraster ABUS Magtec.1500 aus dem Briefing der Inhaberin vom 28.11.2026 (Paket B28-MAGTEC-01): Der
 * gemeinsame Fachkern rechnet aus den Regeln in content/abus-magtec.json jede Zelle der drei 9×9-Tabellen
 * (Doppelzylinder Standard, mit Not- und Gefahrenfunktion, Knaufzylinder) und der Halbzylinder-Zeile exakt
 * nach. Umgekehrt bietet der Kern keine weitere Variante mit Preis an; dazu kommen nur die vier verkürzten Paare
 * 28/32 bis 28/47 ohne Preis (REQ-24).
 */

interface Prueflinie {
  tabelle: string;
  ausfuehrung: string;
  aussenMm: number;
  innenMm: number;
  preis: string;
  preisCents: number;
}

const daten = ladeAbusMagtec(roh);
const varianten = (fixture as { varianten: Prueflinie[] }).varianten;

/** Beim Halbzylinder ist das zweite Maß fest (30/10): gewählt wird nur die Schlüsselseite. */
function wahl(v: Prueflinie) {
  const a = daten.ausfuehrungen.find((x) => x.id === v.ausfuehrung)!;
  return { a, innenMm: a.innenMm ? v.innenMm : undefined };
}

describe('Preisraster ABUS Magtec.1500: alle Zellen des Briefings', () => {
  it('liest drei Tabellen mit je 81 Zellen und die Halbzylinder-Zeile mit 9 Werten', () => {
    expect(varianten).toHaveLength(3 * 81 + 9);
    const jeTabelle = new Map<string, number>();
    for (const v of varianten) jeTabelle.set(v.tabelle, (jeTabelle.get(v.tabelle) ?? 0) + 1);
    expect([...jeTabelle.values()]).toEqual([81, 81, 81, 9]);
  });

  it.each(varianten.map((v) => [`${v.tabelle} ${v.aussenMm}/${v.innenMm}`, v] as const))('%s', (_name, v) => {
    const { a, innenMm } = wahl(v);
    expect(istAngeboten(a, v.aussenMm, innenMm)).toBe(true);
    expect(stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm: v.aussenMm, innenMm })).toBe(v.preisCents);
    // Der Wert im Briefing und der angezeigte Betrag sind dieselbe Zahl.
    expect(formatCents(v.preisCents).replace(/\s/g, ' ')).toBe(`${v.preis} €`);
  });

  it('bietet genau die Varianten des Rasters an, keine darüber hinaus', () => {
    const angeboten = daten.ausfuehrungen.flatMap((a) =>
      a.aussenMm.flatMap((aussen) => (a.innenMm ? a.innenMm.map((innen) => variantenKennung(daten, a, aussen, innen)) : [variantenKennung(daten, a, aussen)])),
    );
    const erwartet = varianten.map((v) => {
      const { a, innenMm } = wahl(v);
      return variantenKennung(daten, a, v.aussenMm, innenMm);
    });
    expect(angeboten).toHaveLength(252);
    expect(new Set(angeboten)).toEqual(new Set(erwartet));
  });

  it('dazu genau vier verkürzte Paare, nur mit Not- und Gefahrenfunktion und ohne erfundenen Preis (REQ-24)', () => {
    const paare = daten.ausfuehrungen.flatMap((a) => (a.kurzmasse ?? []).map((k) => ({ a, k })));
    expect(paare.map(({ a, k }) => `${a.id} ${k.aussenMm}/${k.innenMm}`)).toEqual(['doppel-ng 28/32', 'doppel-ng 28/37', 'doppel-ng 28/42', 'doppel-ng 28/47']);
    for (const { a, k } of paare) {
      expect(istAngeboten(a, k.aussenMm, k.innenMm)).toBe(true);
      expect(stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm: k.aussenMm, innenMm: k.innenMm })).toBeNull();
    }
  });

  it('Prüfwerte des Paketauftrags: 70/70 und 70/10', () => {
    const preis = (ausfuehrung: string, aussenMm: number, innenMm?: number) => stueckpreisCents(daten, { ausfuehrung, aussenMm, innenMm });
    expect(preis('doppel-standard', 30, 30)).toBe(4990);
    expect(preis('doppel-standard', 70, 70)).toBe(11390);
    expect(preis('doppel-ng', 30, 30)).toBe(5490);
    expect(preis('doppel-ng', 70, 70)).toBe(11890);
    expect(preis('knauf', 30, 30)).toBe(5490);
    expect(preis('knauf', 70, 70)).toBe(11890);
    expect(preis('halb', 30)).toBe(3990);
    expect(preis('halb', 70)).toBe(7190);
  });

  it('Rechenbeispiel des Briefings: 30/45 Standard = 49,90 € + 3 × 4,00 € = 61,90 €', () => {
    for (const b of fixture.beispiele) {
      expect(stueckpreisCents(daten, { ausfuehrung: b.ausfuehrung, aussenMm: b.aussenMm, innenMm: b.innenMm })).toBe(b.preisCents);
    }
    expect(stueckpreisCents(daten, { ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 45 })).toBe(
      daten.regeln.doppelzylinderCents + 3 * daten.regeln.verlaengerungJeStufeUndSeiteCents,
    );
  });

  it('Beispiel gleiche Schließung: zwei Doppelzylinder 30/30 = 99,80 € mit 6 gleichen Schlüsseln, 2 weitere = 19,80 €', () => {
    const g = fixture.gleicheSchliessung;
    const gruppe = (schluessel: number) =>
      preisAufstellung(daten, {
        weg: 'sperr',
        gruppen: [{ uid: 'g', name: '', schluessel, zylinder: [{ uid: 'z', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, menge: 2 }] }],
      });
    const ohne = gruppe(6);
    expect(ohne.summeCents).toBe(g.zylinderCents);
    expect(ohne.schluesselEnthalten).toBe(g.schluesselEnthalten);
    expect(ohne.schluesselZusaetzlich).toBe(0);
    const mit = gruppe(6 + g.zusaetzlicheSchluessel);
    expect(mit.schluesselZusaetzlich).toBe(g.zusaetzlicheSchluessel);
    expect(mit.schluesselCents).toBe(g.zusaetzlichCents);
    expect(mit.summeCents).toBe(g.zylinderCents + g.zusaetzlichCents);
  });
});
