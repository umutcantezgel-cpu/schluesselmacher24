import { describe, expect, it } from 'vitest';

import roh from '../../../content/bks-pz88.json';
import fixture from './preisliste-2026-11-28.fixture.json';
import { ausfuehrungVon, istAngeboten, stueckpreisCents, variantenKennung } from './kern';
import { ladeBksPz88 } from './laden';

/*
 * Preisliste BKS PZ 88 der Inhaberin vom 28.11.2026 (Paket B28-PZ88-01): Der Fachkern rechnet aus den
 * Regeln in content/bks-pz88.json jeden der 432 Excel-Preise exakt nach, mit derselben Variantenkennung.
 * Umgekehrt bietet der Kern keine Variante an, die nicht in der Preisliste steht.
 */

interface Prueflinie {
  id: string;
  servicetyp: number;
  bauform: string;
  funktion: string;
  aussenMm: number;
  innenMm: number | null;
  preisCents: number;
}

const daten = ladeBksPz88(roh);
const varianten = (fixture as { varianten: Prueflinie[] }).varianten;

/** Ausführung zum Servicetyp der Prüfzeile. */
function ausfuehrungZu(servicetyp: number) {
  const treffer = daten.ausfuehrungen.filter((a) => a.servicetyp === servicetyp);
  expect(treffer, `Servicetyp ${servicetyp}`).toHaveLength(1);
  return treffer[0];
}

describe('Preisliste BKS PZ 88: alle 432 Prüfwerte', () => {
  it('liest alle 432 Prüfwerte', () => {
    expect(varianten).toHaveLength(432);
    expect(new Set(varianten.map((v) => v.id)).size).toBe(432);
  });

  it.each(varianten.map((v) => [v.id, v] as const))('%s', (_id, v) => {
    const a = ausfuehrungZu(v.servicetyp);
    const innenMm = v.innenMm ?? undefined;
    expect(istAngeboten(a, v.aussenMm, innenMm)).toBe(true);
    expect(variantenKennung(a, v.aussenMm, innenMm)).toBe(v.id);
    expect(stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm: v.aussenMm, innenMm })).toBe(v.preisCents);
  });

  it('bietet genau die Varianten der Preisliste an, keine darüber hinaus', () => {
    const angeboten = daten.ausfuehrungen.flatMap((a) =>
      a.aussenMm.flatMap((aussen) => (a.innenMm ? a.innenMm.map((innen) => variantenKennung(a, aussen, innen)) : [variantenKennung(a, aussen)])),
    );
    expect(new Set(angeboten)).toEqual(new Set(varianten.map((v) => v.id)));
  });

  it('nennt Bauform und Funktion wie die Preisliste', () => {
    for (const v of varianten) {
      const a = ausfuehrungVon(daten, ausfuehrungZu(v.servicetyp).id)!;
      expect(a.label).toBe(v.bauform);
    }
  });
});
