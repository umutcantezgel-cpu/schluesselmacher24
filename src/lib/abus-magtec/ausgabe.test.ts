import { describe, expect, it } from 'vitest';

import roh from '../../../content/abus-magtec.json';
import { positionArt, produktionsPositionen, vorgangsblattHtml } from '@/lib/druckansichten';
import { escapeHtml } from '@/lib/mail/html';
import { vorgangsblattInhalt } from '@/lib/pdf/vorgangsblatt';
import { echteEinstellungen } from '@/lib/rechtliches/test-hilfen';
import type { BusinessRecord, OrderLine } from '@/lib/types';
import { anfrageZusammenfassung } from '@/lib/zylindersystem/anfrage';
import { bestellDetails, preisAufstellung } from '@/lib/zylindersystem/kern';
import type { SystemBestellung } from '@/lib/zylindersystem/typen';

import { MAGTEC_POSITION } from './kern';
import { ladeAbusMagtec } from './laden';

/*
 * ABUS Magtec in Druckansicht, Produktionsliste und PDF (Paket B28-MAGTEC-01): Eine festgeschriebene
 * Position (nach der Freigabe) trägt ihren eigenen Namen und alle Angaben in einem eigenen Abschnitt; eine
 * Anfrage (vor der Freigabe) steht mit der Zusammenstellung des Servers im Vorgangsblatt. Erfundene Testdaten.
 */

const daten = { ...ladeAbusMagtec(roh), preiseBestaetigt: true };
const JETZT = new Date('2026-11-28T10:00:00.000Z');

/** Größte Zusammenstellung: 20 Zylinder in 20 Zeilen, dazu ein Vorhängeschloss 86TI/45 fürs Hoftor. */
const GROSS: SystemBestellung = {
  weg: 'sperr',
  gruppen: [
    {
      uid: 'g1',
      name: 'Verwaltungsgebäude Nord',
      schluessel: 120,
      zylinder: Array.from({ length: 20 }, (_, i) => ({
        uid: `z${i}`,
        ...(i === 19 ? { ausfuehrung: 'halb', aussenMm: 30 } : { ausfuehrung: 'doppel-ng', aussenMm: 70, innenMm: 65 }),
        tuer: `Eingang ${i + 1}`,
        menge: 1,
      })),
      schloesser: [{ uid: 's1', artikel: '86ti45', tuer: 'Hoftor', menge: 1 }],
    },
  ],
};

function vorgang(teil: Partial<BusinessRecord>): BusinessRecord {
  return {
    id: '7',
    reference: 'SM24-B-2026-0007',
    kind: 'bestellung',
    area: 'gleichschliessende-zylinder',
    process: 'direktkauf',
    status: 'neu',
    createdAt: '2026-11-28T09:00:00.000Z',
    updatedAt: '2026-11-28T09:00:00.000Z',
    contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
    payload: {},
    summary: [],
    uploads: [],
    internalNotes: [],
    timeline: [],
    ...teil,
  };
}

describe('ABUS Magtec in Druckansicht und PDF', () => {
  const summe = preisAufstellung(daten, GROSS).summeCents;
  const zeile: OrderLine = {
    kind: 'zylinder-schliessung',
    productId: MAGTEC_POSITION.sperr.productId,
    label: MAGTEC_POSITION.sperr.label,
    details: bestellDetails(daten, GROSS),
    qty: 1,
    unitPriceCents: summe,
    totalCents: summe,
    vatPercent: 19,
  };
  const v = vorgang({
    lines: [zeile],
    totals: { itemsCents: summe, shippingCents: 690, totalCents: summe + 690, vatCents: 0, shippingLabel: 'Paket' },
    payment: { scope: 'gesamt', amountCents: summe + 690, status: 'bezahlt', paidAt: '2026-11-28T09:05:00.000Z' },
    consents: { terms: true, withdrawalNotice: true, customMade: true, at: '2026-11-28T09:00:00.000Z', version: '2026-10-24' },
  });
  const zeilen = zeile.details.split('\n');

  it('eigene Art statt „Gleichschließende Zylinder“, jede Zeile der Angaben in der Druckansicht', () => {
    expect(positionArt(zeile)).toBe('Schließzylinder ABUS Magtec nach Maß');
    expect(positionArt({ kind: 'zylinder-schliessung', productId: 'abus-magtec-einzel' })).toBe('Schließzylinder ABUS Magtec nach Maß');
    const html = vorgangsblattHtml({ vorgang: v, firma: echteEinstellungen().company, nonce: 'n', jetzt: JETZT });
    for (const z of zeilen) expect(html).toContain(escapeHtml(z));
    const [p] = produktionsPositionen([v]);
    expect(p).toMatchObject({ artikel: 'ABUS Magtec Sperrschließung', angaben: zeile.details });
  });

  it('PDF: alle Angaben Zeile für Zeile in einem eigenen Abschnitt', () => {
    expect(zeilen.filter((z) => z.includes('· Schlüssel:'))).toHaveLength(1);
    expect(zeilen).toContain(
      'Verwaltungsgebäude Nord · Hoftor: 1 × Vorhängeschloss 86TI/45 als Set · Vorhängeschloss mit passendem Halbzylinder 30/10 mm. Der Halbzylinder gehört zum Set. · Preis auf Anfrage',
    );
    const blatt = vorgangsblattInhalt({ vorgang: v, firma: echteEinstellungen().company, jetzt: JETZT });
    const positionen = blatt.abschnitte.find((a) => a.titel === 'Positionen');
    expect(positionen?.tabelle?.zeilen[0][2]).toBe('Vollständig unter „Angaben zu Position 1“');
    const angaben = blatt.abschnitte.find((a) => a.titel === 'Angaben zu Position 1: ABUS Magtec Sperrschließung');
    expect(angaben?.zeilen?.map((z) => (z.name ? `${z.name}: ${z.wert}` : z.wert))).toEqual(zeilen);
  });

  it('Anfrage: die Zusammenstellung des Servers steht im Vorgangsblatt', () => {
    const anfrage = vorgang({
      kind: 'anfrage',
      process: 'gefuehrte-anfrage',
      reference: 'SM24-A-2026-0008',
      summary: anfrageZusammenfassung({ ...daten, preiseBestaetigt: false }, GROSS, 'Bitte Angebot bis Freitag'),
    });
    const html = vorgangsblattHtml({ vorgang: anfrage, firma: echteEinstellungen().company, nonce: 'n', jetzt: JETZT });
    expect(html).toContain('Verwaltungsgebäude Nord');
    expect(html).toContain('Eingang 19');
    expect(html).toContain('1 × Vorhängeschloss 86TI/45 als Set');
    expect(html).toContain(escapeHtml('1 × Doppelzylinder, Mit Not- und Gefahrenfunktion · außen 70 mm / innen 65 mm'));
    expect(html).toContain('Preise in Abstimmung');
    expect(html).toContain('Bitte Angebot bis Freitag');
  });
});
