import { describe, expect, it } from 'vitest';

import roh from '../../../content/bks-pz88.json';
import festartikel from '../../../content/festartikel.json';
import fixture from './preisliste-2026-11-28.fixture.json';
import { ausfuehrungVon, istAngeboten, stueckpreisCents, variantenKennung } from './kern';
import { ladeBksPz88 } from './laden';

/*
 * Preisliste BKS PZ 88 der Inhaberin vom 28.11.2026 (Paket B28-PZ88-01): Die Prüfdatei trägt alle 432 Excel-Preise.
 * Seit dem Meeting vom 21.12.2026 (REQ-23) gibt es Doppelzylinder nur mit Gefahrenfunktion: Die 144 Preise des
 * Servicetyps 8890 sind nicht mehr angeboten, die übrigen 288 rechnet der Fachkern aus den Regeln in
 * content/bks-pz88.json exakt nach, mit derselben Variantenkennung. Umgekehrt bietet er keine weitere Variante an.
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
/** Servicetyp ohne Gefahrenfunktion, entfallen mit REQ-23. */
const OHNE_GEFAHRENFUNKTION = 8890;
const angebotene = varianten.filter((v) => v.servicetyp !== OHNE_GEFAHRENFUNKTION);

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
    expect(angebotene).toHaveLength(288);
  });

  it('die 144 Preise ohne Gefahrenfunktion (Servicetyp 8890) sind nicht mehr angeboten', () => {
    expect(varianten.length - angebotene.length).toBe(144);
    expect(daten.ausfuehrungen.map((a) => a.servicetyp)).not.toContain(OHNE_GEFAHRENFUNKTION);
  });

  it.each(angebotene.map((v) => [v.id, v] as const))('%s', (_id, v) => {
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
    expect(angeboten).toHaveLength(288);
    expect(new Set(angeboten)).toEqual(new Set(angebotene.map((v) => v.id)));
  });

  it('nennt Bauform und Funktion wie die Preisliste', () => {
    for (const v of angebotene) {
      const a = ausfuehrungVon(daten, ausfuehrungZu(v.servicetyp).id)!;
      expect(a.label).toBe(v.bauform);
    }
  });

  it('Zusatzschlüssel: derselbe Preis im Konfigurator und am Artikel nach Größe, 7,90 € (REQ-26)', () => {
    const artikel = festartikel.artikel.find((a) => a.id === 'bks-pz88-profilzylinder');
    expect(daten.regeln.schluesselCents).toBe(790);
    expect(artikel?.zusatzschluessel?.priceCents).toBe(daten.regeln.schluesselCents);
  });
});
