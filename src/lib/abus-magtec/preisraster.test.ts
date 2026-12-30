import { describe, expect, it } from 'vitest';

import roh from '../../../content/abus-magtec.json';
import { formatCents } from '@/lib/format';
import { fuerModell, istAngeboten, preisAufstellung, stueckpreisCents, summeText, variantenKennung } from '@/lib/zylindersystem/kern';
import type { SystemBestellung, SystemSchloss, SystemZylinder } from '@/lib/zylindersystem/typen';

import { ladeAbusMagtec } from './laden';
import fixture from './preisraster-2026-12-30.fixture.json';

/*
 * Preise ABUS Magtec 1500 und 2500 aus der Vorgabe vom 30.12.2026 (A-202): Der Fachkern rechnet aus den Regeln in
 * content/abus-magtec.json alle 342 Zeilen der Exceltabelle auf den Cent nach, in jeder Funktion, die es zur Bauform
 * gibt. Dazu die beiden Beispielbestellungen von Seite 21 und die Schlüsselzahlen von Seite 11.
 */

type Zeile = [modell: string, bauform: string, aussenMm: number, innenMm: number, standard: number | null, gefahr: number | null, freilauf: number | null];

const daten = ladeAbusMagtec(roh);
const zeilen = fixture.zeilen as Zeile[];
const MODELLE = ['magtec-1500', 'magtec-2500'] as const;

/** Ausführungen einer Zeile mit ihrem Preis; Spalten ohne Preis gibt es bei der Bauform nicht. */
function varianten([, bauform, aussenMm, innenMm, standard, gefahr, freilauf]: Zeile) {
  const ids = bauform === 'doppelzylinder' ? ['doppel-standard', 'doppel-ng', 'doppel-freilauf'] : [bauform === 'knaufzylinder' ? 'knauf' : 'halb'];
  return ids.map((id, i) => ({
    a: daten.ausfuehrungen.find((x) => x.id === id)!,
    aussenMm,
    innenMm: bauform === 'halbzylinder' ? undefined : innenMm,
    preisCents: [standard, gefahr, freilauf][i],
  }));
}

describe('Preisraster ABUS Magtec: alle Zeilen der Exceltabelle', () => {
  it('liest je Modell 81 Doppelzylinder, 81 Knaufzylinder und 9 Halbzylinder', () => {
    expect(zeilen).toHaveLength(342);
    for (const modell of MODELLE) {
      const anzahl = (bauform: string) => zeilen.filter((z) => z[0] === modell && z[1] === bauform).length;
      expect([anzahl('doppelzylinder'), anzahl('knaufzylinder'), anzahl('halbzylinder')]).toEqual([81, 81, 9]);
    }
    expect(zeilen.filter((z) => z[1] !== 'doppelzylinder').every((z) => z[5] === null && z[6] === null)).toBe(true);
  });

  it.each(zeilen.map((z) => [`${z[0]} ${z[1]} ${z[2]}/${z[3]}`, z] as const))('%s', (_name, zeile) => {
    const modell = fuerModell(daten, zeile[0]);
    for (const { a, aussenMm, innenMm, preisCents } of varianten(zeile)) {
      expect(istAngeboten(a, aussenMm, innenMm)).toBe(true);
      expect(stueckpreisCents(modell, { ausfuehrung: a.id, aussenMm, innenMm })).toBe(preisCents);
    }
  });

  it('bietet genau diese Varianten mit Preis an und gibt jeder eine eigene Kennung', () => {
    const angeboten = MODELLE.flatMap((id) => {
      const modell = fuerModell(daten, id);
      return modell.ausfuehrungen.flatMap((a) => a.aussenMm.flatMap((aussen) => (a.innenMm ?? [undefined]).map((innen) => variantenKennung(modell, a, aussen, innen))));
    });
    expect(angeboten).toHaveLength(zeilen.flatMap(varianten).length);
    expect(new Set(angeboten).size).toBe(2 * (4 * 81 + 9));
    expect(angeboten).toContain('MAGTEC-KZ-55-30');
    expect(angeboten).toContain('MAGTEC2500-DZFL-30-55');
  });
});

/* ---------- Seite 21: zwei Bestellungen zum Nachrechnen --------------------- */

const zylinder = (uid: string, ausfuehrung: string, aussenMm: number, innenMm?: number): SystemZylinder => ({ uid, ausfuehrung, aussenMm, ...(innenMm ? { innenMm } : {}), menge: 1 });
const FALL_1 = [zylinder('z1', 'doppel-ng', 30, 35), zylinder('z2', 'doppel-ng', 40, 40), zylinder('z3', 'doppel-ng', 55, 30)];
const FALL_2 = [zylinder('z1', 'doppel-standard', 30, 35), zylinder('z2', 'knauf', 40, 30), zylinder('z3', 'halb', 45)];
const bestellung = (modell: string, liste: SystemZylinder[], schluessel = 9, schloesser?: SystemSchloss[]): SystemBestellung => ({
  modell,
  weg: 'sperr',
  gruppen: [{ uid: 'g', name: '', schluessel, zylinder: liste, ...(schloesser ? { schloesser } : {}) }],
});
const preise = (b: SystemBestellung) => preisAufstellung(daten, b).bloecke[0].posten.map((p) => p.summeCents);

describe('Beispielbestellungen der Vorgabe', () => {
  it.each([
    ['magtec-1500', [5370, 6540, 6930], 18_840, 19_730],
    ['magtec-2500', [5870, 7040, 7430], 20_340, 21_230],
  ] as const)('Fall 1, drei Doppelzylinder mit Gefahrenfunktion: %s', (modell, einzeln, summe, mitExtra) => {
    expect(preise(bestellung(modell, FALL_1))).toEqual(einzeln);
    expect(preisAufstellung(daten, bestellung(modell, FALL_1))).toMatchObject({ summeCents: summe, schluesselGesamt: 9, schluesselEnthalten: 9 });
    expect(preisAufstellung(daten, bestellung(modell, FALL_1, 10))).toMatchObject({ summeCents: mitExtra, schluesselGesamt: 10, schluesselZusaetzlich: 1 });
  });

  it.each([
    ['magtec-1500', [4880, 5770, 4660], 15_310],
    ['magtec-2500', [5380, 6270, 5160], 16_810],
  ] as const)('Fall 2, Haus, Nebentür und Garage: %s', (modell, einzeln, summe) => {
    expect(preise(bestellung(modell, FALL_2))).toEqual(einzeln);
    expect(preisAufstellung(daten, bestellung(modell, FALL_2))).toMatchObject({ summeCents: summe, schluesselGesamt: 9 });
  });

  it('Hoftor mit 86TI/45: Die drei Preise werden zur Zwischensumme, kein Schlüssel und kein Zylinderpreis kommt dazu', () => {
    const mit = preisAufstellung(daten, bestellung('magtec-1500', FALL_2, 9, [{ uid: 's1', artikel: '86ti45', tuer: 'Hoftor', menge: 1 }]));
    expect(mit).toMatchObject({ summeCents: 15_310, zylinderAnzahl: 3, schluesselGesamt: 9, schloesserOffen: 1 });
    expect(mit.bloecke[0].schloesser).toEqual([
      { uid: 's1', name: 'Hoftor', menge: 1, text: '1 × Vorhängeschloss 86TI/45 als Set · Vorhängeschloss mit passendem Halbzylinder 30/10 mm. Der Halbzylinder gehört zum Set. · Preis auf Anfrage' },
    ]);
    expect(summeText(mit)).toBe(`Zwischensumme ${formatCents(15_310)}, ohne 1 Vorhängeschloss mit Preis auf Anfrage`);
    // Nimmt der Kunde das Schloss heraus, gilt wieder die Summe der drei Zylinder.
    const ohne = preisAufstellung(daten, bestellung('magtec-1500', FALL_2, 9, []));
    expect(ohne).not.toHaveProperty('schloesserOffen');
    expect(summeText(ohne)).toBe(formatCents(15_310));
  });

  it('Schlüssel: 1 Zylinder 3, 3 Zylinder 9 und einer mehr, 10 Zylinder 30 und zwei mehr', () => {
    const rechne = (menge: number, schluessel: number) => preisAufstellung(daten, bestellung('magtec-1500', [{ ...zylinder('z', 'doppel-standard', 30, 30), menge }], schluessel));
    expect(rechne(1, 3)).toMatchObject({ schluesselEnthalten: 3, schluesselZusaetzlich: 0, schluesselCents: 0 });
    expect(rechne(3, 10)).toMatchObject({ schluesselEnthalten: 9, schluesselZusaetzlich: 1, schluesselCents: 890 });
    expect(rechne(10, 32)).toMatchObject({ schluesselEnthalten: 30, schluesselZusaetzlich: 2, schluesselCents: 1780 });
  });
});
