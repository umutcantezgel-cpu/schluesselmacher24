import { describe, expect, it } from 'vitest';

import roh from '../../../content/bks-pz88.json';
import { positionArt, produktionslisteHtml, produktionsPositionen, vorgangsblattHtml } from '@/lib/druckansichten';
import { formatCents } from '@/lib/format';
import { escapeHtml } from '@/lib/mail/html';
import { vertragsbestaetigung } from '@/lib/mail/vorlagen';
import { erzeugePdf } from '@/lib/pdf/erzeuge-pdf';
import { vorgangsblattInhalt } from '@/lib/pdf/vorgangsblatt';
import { echteEinstellungen } from '@/lib/rechtliches/test-hilfen';
import type { BusinessRecord, OrderLine } from '@/lib/types';

import { PZ88_POSITION, bestellDetails, preisAufstellung } from './kern';
import { ladeBksPz88 } from './laden';
import type { Pz88Bestellung } from './typen';

/*
 * Mail, PDF, Druckansicht und Produktionsliste zeigen eine Position BKS PZ 88 über die vorhandene
 * Darstellung von Positionen (Paket B28-PZ88-01): Bezeichnung, Betrag und die vollständigen Angaben,
 * auch bei der größten erlaubten Zusammenstellung, ohne dass etwas abgeschnitten wird.
 */

const daten = ladeBksPz88(roh);
const JETZT = new Date('2026-11-28T10:00:00.000Z');

/** Größte Gleichschließung: 20 Zylinder in 20 Zeilen, jeder mit eigener Schraube (erfundene Testdaten). */
const GROSS: Pz88Bestellung = {
  weg: 'sperr',
  gruppen: [
    {
      uid: 'g1',
      name: 'Verwaltungsgebäude Nord',
      schluessel: 50,
      zylinder: Array.from({ length: 20 }, (_, i) => ({
        uid: `z${i}`,
        ...(i % 2 ? { ausfuehrung: 'knauf', aussenMm: 27, innenMm: 80 } : { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 80, innenMm: 75 }),
        tuer: `Eingang ${i + 1} mit langer Bezeichnung im Erdgeschoss`,
        menge: 1,
        stulpschraube: { laengeMm: i % 3 ? 60 : null },
      })),
    },
  ],
};

function vorgang(): BusinessRecord {
  const summe = preisAufstellung(daten, GROSS).summeCents;
  const zeile: OrderLine = {
    kind: 'zylinder-schliessung',
    productId: PZ88_POSITION.sperr.productId,
    label: PZ88_POSITION.sperr.label,
    details: bestellDetails(daten, GROSS),
    qty: 1,
    unitPriceCents: summe,
    totalCents: summe,
    vatPercent: 19,
  };
  return {
    id: '9',
    reference: 'SM24-B-2026-0009',
    kind: 'bestellung',
    area: 'gleichschliessende-zylinder',
    process: 'direktkauf',
    status: 'neu',
    createdAt: '2026-11-28T09:00:00.000Z',
    updatedAt: '2026-11-28T09:00:00.000Z',
    contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
    payload: { items: [] },
    summary: [],
    uploads: [],
    internalNotes: [],
    timeline: [],
    lines: [zeile],
    totals: { itemsCents: summe, shippingCents: 690, totalCents: summe + 690, vatCents: 0, shippingLabel: 'Paket' },
    payment: { scope: 'gesamt', amountCents: summe + 690, status: 'bezahlt', paidAt: '2026-11-28T09:05:00.000Z' },
    consents: { terms: true, withdrawalNotice: true, customMade: true, at: '2026-11-28T09:00:00.000Z', version: '2026-10-24' },
  };
}

describe('BKS PZ 88 in Mail, PDF und Druckansichten', () => {
  const v = vorgang();
  const zeile = v.lines![0];
  const zeilen = zeile.details.split('\n');

  it('die Angaben sind vollständig: 20 Zylinder, je eine Stulpschraube, eine Zeile Schlüssel', () => {
    expect(zeilen.filter((z) => z.includes('· Schlüssel:'))).toHaveLength(1);
    expect(zeilen.filter((z) => z.includes('BKS-Servicetyp'))).toHaveLength(20);
    expect(zeilen.filter((z) => z.includes('· Stulpschraube: 1 × neu ·'))).toHaveLength(20);
    expect(zeile.details).toContain('Zylinder gesamt: 20 Stück');
  });

  it('Druckansicht: jede Zeile der Angaben, eigene Art statt „Gleichschließende Zylinder“', () => {
    const html = vorgangsblattHtml({ vorgang: v, firma: echteEinstellungen().company, nonce: 'n', jetzt: JETZT });
    for (const z of zeilen) expect(html).toContain(escapeHtml(z));
    expect(positionArt(zeile)).toBe('Schließzylinder BKS PZ 88 nach Maß');
    expect(html).toContain('Schließzylinder BKS PZ 88 nach Maß');
    expect(positionArt({ kind: 'zylinder-schliessung', productId: 'zylinder-schliessung' })).toBe('Gleichschließende Zylinder');
  });

  it('Produktionsliste: Position mit vollständigen Angaben', () => {
    const [p] = produktionsPositionen([v]);
    expect(p).toMatchObject({ artikel: 'BKS PZ 88 gleichschließend', angaben: zeile.details, artLabel: 'Schließzylinder BKS PZ 88 nach Maß' });
    const html = produktionslisteHtml({ vorgaenge: [v], nonce: 'n', jetzt: JETZT });
    for (const z of zeilen) expect(html).toContain(escapeHtml(z));
  });

  it('PDF: alle Angaben Zeile für Zeile in einem eigenen Abschnitt, auch bei der größten Zusammenstellung', async () => {
    const blatt = vorgangsblattInhalt({ vorgang: v, firma: echteEinstellungen().company, jetzt: JETZT });
    const positionen = blatt.abschnitte.find((a) => a.titel === 'Positionen');
    expect(positionen?.tabelle?.zeilen[0][1]).toBe('BKS PZ 88 gleichschließend\nSchließzylinder BKS PZ 88 nach Maß');
    expect(positionen?.tabelle?.zeilen[0][2]).toBe('Vollständig unter „Angaben zu Position 1“');
    const angaben = blatt.abschnitte.find((a) => a.titel === 'Angaben zu Position 1: BKS PZ 88 gleichschließend');
    expect(angaben?.zeilen?.map((z) => (z.name ? `${z.name}: ${z.wert}` : z.wert))).toEqual(zeilen);
    const pdf = await erzeugePdf(blatt, { komprimieren: false });
    expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    // Mehr Seiten als ohne die Position: Die Angaben laufen über, statt abgeschnitten zu werden.
    const seiten = (b: Buffer) => (b.toString('latin1').match(/\/Type \/Page\b/g) ?? []).length;
    const ohne = await erzeugePdf(vorgangsblattInhalt({ vorgang: { ...v, lines: [] }, jetzt: JETZT }), { komprimieren: false });
    expect(seiten(pdf)).toBeGreaterThan(seiten(ohne));
  });

  it('Vertragsbestätigung: Bezeichnung und Betrag, Hinweis auf die Anfertigung nach Kundenangaben', () => {
    const settings = echteEinstellungen();
    const mail = vertragsbestaetigung({ vorgang: v, kontext: { site: 'https://schluesselmacher24.de', firma: settings.company }, settings, zahlarten: null });
    expect(mail.text).toContain(`1 × BKS PZ 88 gleichschließend: ${formatCents(zeile.totalCents)}`);
    expect(mail.text).toContain('Diese Positionen fertigen wir eigens nach Ihren Angaben: BKS PZ 88 gleichschließend.');
  });
});
