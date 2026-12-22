import { describe, expect, it } from 'vitest';

import magtecRoh from '../../../content/abus-magtec.json';
import pz88Roh from '../../../content/bks-pz88.json';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';

import { abBestellung, aussenAufpreisCents, innenAufpreisCents, mitKleinstenMassen } from './ab-preis';
import { abPreisCents, aussenMasse, ausfuehrungVon, innenMasseZu, neuerZylinder, preisAufstellung, stueckpreisCents } from './kern';
import { NACHRICHT_ZEILEN, auswahlZeilen } from './mengen-nachricht';
import type { SystemZylinder, ZylinderSystemDaten } from './typen';

/* Preise vor und an der Maßwahl und die Auswahl in der Nachricht (Wettbewerbs-Check, Prinzipien 1, 2 und 5). */

const magtec: ZylinderSystemDaten = ladeAbusMagtec(magtecRoh);
const pz88: ZylinderSystemDaten = ladeBksPz88(pz88Roh);
const SYSTEME = [['BKS PZ 88', pz88], ['ABUS Magtec', magtec]] as const;
const zylinder = (ausfuehrung: string, aussenMm: number, innenMm?: number, menge = 1): SystemZylinder => ({
  uid: `${ausfuehrung}-${aussenMm}-${innenMm}`,
  ausfuehrung,
  aussenMm,
  ...(innenMm === undefined ? {} : { innenMm }),
  menge,
});

describe('Summe „ab …“ vor der Maßwahl', () => {
  it.each(SYSTEME)('%s: ein neuer Zylinder kostet „ab“ dem kleinsten Preis seiner Ausführung', (_name, daten) => {
    const neu = neuerZylinder(daten, 'z1');
    const a = ausfuehrungVon(daten, neu.ausfuehrung)!;
    const ab = preisAufstellung(daten, abBestellung(daten, { weg: 'einzel', zylinder: [{ ...neu, menge: 2, schluessel: 4 }] }));
    expect(ab.zylinderCents).toBe(2 * abPreisCents(daten, a));
    expect(ab.bloecke[0].posten[0].angeboten).toBe(true);
  });

  it('füllt nur die leeren Stellen und lässt vollständige Zylinder, wie sie sind', () => {
    expect(mitKleinstenMassen(pz88, zylinder('knauf', 0, 45))).toMatchObject({ aussenMm: 27, innenMm: 45 });
    expect(mitKleinstenMassen(magtec, zylinder('doppel-ng', 28, 0))).toMatchObject({ aussenMm: 28, innenMm: 32 });
    expect(mitKleinstenMassen(magtec, zylinder('halb', 0))).toEqual({ ...zylinder('halb', 0), aussenMm: 30 });
    const fertig = zylinder('doppel-ng', 35, 40);
    expect(mitKleinstenMassen(magtec, fertig)).toBe(fertig);
    const b = abBestellung(magtec, { weg: 'sperr', gruppen: [{ uid: 'g', name: '', schluessel: 6, zylinder: [fertig, zylinder('halb', 0)] }] });
    expect(b.weg === 'sperr' && b.gruppen[0].zylinder.map((z) => z.aussenMm)).toEqual([35, 30]);
  });
});

describe('Aufpreis je Maß', () => {
  it.each(SYSTEME)('%s: kleinster Preis plus Aufpreis außen und innen ist genau der Stückpreis, für jedes Paar', (_name, daten) => {
    for (const a of daten.ausfuehrungen) {
      for (const aussenMm of a.aussenMm) {
        for (const innenMm of a.innenMm ?? [undefined]) {
          const aufpreis = aussenAufpreisCents(daten, a, aussenMm)! + (innenMm === undefined ? 0 : innenAufpreisCents(daten, a, aussenMm, innenMm)!);
          expect(abPreisCents(daten, a) + aufpreis, `${a.id} ${aussenMm}/${innenMm}`).toBe(stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm, innenMm }));
        }
      }
      // Das kleinste Maß der Liste kostet nichts extra.
      expect(aussenAufpreisCents(daten, a, Math.min(...a.aussenMm))).toBe(0);
    }
  });

  it('verkürzte Paare ohne Preis: außen und innen „Preis auf Anfrage“, mit Preis eine Zahl', () => {
    const ng = ausfuehrungVon(magtec, 'doppel-ng')!;
    expect(aussenMasse(ng)[0]).toBe(28);
    expect(aussenAufpreisCents(magtec, ng, 28)).toBeNull();
    for (const innenMm of innenMasseZu(ng, 28)) expect(innenAufpreisCents(magtec, ng, 28, innenMm)).toBeNull();
    // Solange außen noch leer ist, rechnet innen mit dem kleinsten Listenmaß.
    expect(innenAufpreisCents(magtec, ng, 0, 40)).toBe(800);

    const mitPreis = { ...magtec, ausfuehrungen: magtec.ausfuehrungen.map((a) => (a.id === 'doppel-ng' ? { ...a, kurzmasse: [{ aussenMm: 28, innenMm: 32, preisCents: 7000 }, { aussenMm: 28, innenMm: 37, preisCents: 7500 }] } : a)) };
    const a = ausfuehrungVon(mitPreis, 'doppel-ng')!;
    expect(abPreisCents(mitPreis, a) + aussenAufpreisCents(mitPreis, a, 28)! + innenAufpreisCents(mitPreis, a, 28, 37)!).toBe(7500);
  });
});

describe('Auswahl für die Nachricht über 20 Stück', () => {
  const text = (zeilen: string[]) => zeilen.map((z) => z.replace(/\s/g, ' '));

  it('nennt Stückzahl, Bauform und Maße, Gleiches zusammen, ohne Türnamen und ohne Preis', () => {
    const zeilen = text(auswahlZeilen(pz88, [
      { ...zylinder('doppel-gf-beidseitig', 31, 35, 12), tuer: 'Praxis Dr. Beispiel' },
      zylinder('doppel-gf-beidseitig', 31, 35, 3),
      zylinder('halb', 40, undefined, 4),
      zylinder('knauf', 0, 0),
    ]));
    expect(zeilen).toEqual([
      '15 × Doppelzylinder, Beidseitige Gefahrenfunktion, außen 31 mm, innen 35 mm',
      '4 × Halbzylinder, Standard, Schlüsselseite 40 mm',
      '1 × Knaufzylinder, Einseitige Gefahrenfunktion inklusive, außen noch offen, innen noch offen',
    ]);
    expect(zeilen.join()).not.toMatch(/Beispiel|€/);
  });

  it('kürzt viele verschiedene Zylinder, damit der Link in jedes Mailprogramm passt', () => {
    const viele = pz88.ausfuehrungen[0].aussenMm.map((mm) => zylinder('doppel-gf-beidseitig', mm, 80, 2));
    const zeilen = auswahlZeilen(pz88, viele);
    expect(zeilen).toHaveLength(NACHRICHT_ZEILEN + 1);
    expect(zeilen.at(-1)).toBe(`dazu ${2 * (viele.length - NACHRICHT_ZEILEN)} weitere Zylinder mit anderen Maßen`);
  });
});
