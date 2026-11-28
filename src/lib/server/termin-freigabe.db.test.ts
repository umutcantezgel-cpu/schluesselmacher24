import { getPayload, type Payload } from 'payload';
import { beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import { getRecord, getSettings } from '@/lib/data';
import { formatCents } from '@/lib/format';
import { RECHTSTEXTE_FASSUNG } from '@/lib/rechtliches/texte';
import type { Vorgaenge } from '@/payload-types';

import { createRecord } from './create-record';

/* Gegen die Testdatenbank (B28-AUTO-01): Terminfreigabe einer kostenlosen Autoschlüssel-Anfrage im Backend.
 * Ohne Gesamtpreis keine Freigabe; mit Preis stehen Anzahlung, Datum, Zahlarten und Hinweis in der neuen
 * Gruppe (Migration 20261128_182710), ohne dass eine Zahlung entsteht. Ohne Mail- und Zahlungsanbindung. */

let payload: Payload;
let user: Record<string, unknown> & { collection: 'benutzer' };

beforeAll(async () => {
  payload = await getPayload({ config });
  const team = await payload.create({
    collection: 'benutzer',
    data: { email: `team-b28-${Date.now()}@example.org`, password: 'nur-fuer-tests-123456', rollen: ['mitarbeiter'] },
    overrideAccess: true,
  });
  user = { ...team, collection: 'benutzer' as const };
});

const kontakt = { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', postalCode: '35576', city: 'Wetzlar', country: 'Deutschland' };

/** Speichern wie im Backend: ganzes Formular mit den Rechten des Teams. */
async function imBackendSpeichern(id: string, aenderung: Record<string, unknown>) {
  const formular = (await payload.findByID({ collection: 'vorgaenge', id: Number(id), depth: 0, overrideAccess: false, user })) as Vorgaenge;
  const daten: Record<string, unknown> = { ...formular, ...aenderung };
  for (const feld of ['id', 'createdAt', 'updatedAt']) delete daten[feld];
  await payload.update({ collection: 'vorgaenge', id: Number(id), data: daten as never, depth: 0, overrideAccess: false, user });
}

describe('Terminfreigabe der kostenlosen Autoschlüssel-Anfrage', () => {
  it('gibt nur mit Gesamtpreis frei, trägt die Anzahlung aus den Einstellungen ein und legt keine Zahlung an', async () => {
    const angelegt = await createRecord({
      kind: 'anfrage',
      area: 'autoschluessel',
      process: 'gefuehrte-anfrage',
      contact: kontakt,
      payload: { quelle: 'autoschluessel-anfrage', year: '2018', makeSlug: 'volkswagen', modelSlug: 'golf', serviceId: 'zweitschluessel' },
      summary: [],
      uploads: [],
      consents: { authorization: true, at: new Date().toISOString(), version: RECHTSTEXTE_FASSUNG },
    });
    expect(angelegt.ok).toBe(true);
    const id = angelegt.recordId!;

    await imBackendSpeichern(id, { status: 'in-pruefung' });
    await expect(imBackendSpeichern(id, { status: 'freigegeben' })).rejects.toThrow(/Gesamtpreis/);
    expect((await getRecord(id))!.status).toBe('in-pruefung');

    await imBackendSpeichern(id, {
      status: 'freigegeben',
      terminfreigabe: {
        gesamtpreisCent: 34_900,
        // Im Backend gewählter Tag (Mitternacht deutscher Zeit).
        fruehestensAb: '2026-12-02T23:00:00.000Z',
        restZahlarten: ['bar', 'karte'],
        hinweis: 'Bitte das Fahrzeug mitbringen.',
      },
    });
    const freigegeben = (await getRecord(id))!;
    expect(freigegeben.status).toBe('freigegeben');
    expect(freigegeben.terminFreigabe).toMatchObject({
      totalCents: 34_900,
      depositCents: (await getSettings()).booking.depositCents,
      earliestDate: '2026-12-03',
      restMethods: ['bar', 'karte'],
      note: 'Bitte das Fahrzeug mitbringen.',
      approvedAt: expect.any(String),
    });
    expect(freigegeben.terminFreigabe?.depositCents).toBe(4_990);
    // Erst die Buchung über den Link legt Termin und Zahlung an.
    expect(freigegeben.payment).toBeUndefined();
    expect(freigegeben.appointment).toBeUndefined();
    expect(freigegeben.internalNotes.map((n) => n.message)).toContain(
      `Terminbuchung freigegeben: Gesamtpreis ${formatCents(34_900)}, Anzahlung ${formatCents(4_990)} (${String(user.email)}).`,
    );
    expect(freigegeben.timeline.at(-1)?.message).toContain('Link zur Terminbuchung');

    // Die Nummer des gebuchten Termins setzt nur der Server, nicht das Formular.
    await imBackendSpeichern(id, {
      terminfreigabe: { gesamtpreisCent: 34_900, anzahlungCent: 4_990, terminNummer: 'SM24-T-2026-9999' },
    });
    expect((await getRecord(id))!.terminFreigabe?.bookedReference).toBeUndefined();
  });
});
