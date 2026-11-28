import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BusinessRecord } from '@/lib/types';

import { AnlageAbgelehntFehler } from './anlage-abgelehnt';
import type { AusgangsBindung, NeuerVorgang } from './index';

/*
 * Bindung einer Anlage an einen Ausgangsvorgang im Dateimodus (B28-AUTO-01B): höchstens ein laufender Termin je
 * Freigabe, auch bei fast gleichzeitigen Buchungen. Geprüft an der echten Datenschicht mit `SM24_DATA=json`; die
 * Dateien ersetzt ein Speicher, dessen Schreiben wie auf der Festplatte etwas dauert. Ohne die Warteschlange des
 * Dateimodus läsen beide Buchungen die Anfrage ohne Verweis und legten zwei Termine an. Die Wege mit Datenbank
 * prüft vorgaenge.db.test.ts.
 */

const speicher = vi.hoisted(() => ({ records: [] as unknown[], schreibvorgaenge: 0 }));

vi.stubEnv('SM24_DATA', 'json');
vi.mock('./json-adapter', () => ({
  JsonFileAdapter: class {
    readonly name = 'test-speicher';
    readonly writable = true;
    async read(name: string) {
      return name === 'records' ? speicher.records : [];
    }
    async write(name: string, value: unknown) {
      // Wie das Dateisystem: Das Schreiben dauert, der neue Stand gilt erst danach.
      await new Promise((fertig) => setTimeout(fertig, 5));
      if (name === 'records') speicher.records = value as unknown[];
      speicher.schreibvorgaenge += 1;
    }
  },
}));
// Der Datenbank-Adapter bleibt im Dateimodus ungenutzt; ohne ihn lädt die Datenschicht keine Payload-Konfiguration.
vi.mock('./payload-adapter', () => ({
  PayloadAdapter: class {},
  payloadInstanz: async () => {
    throw new Error('Keine Datenbank in diesem Test.');
  },
}));

const daten = await import('./index');

const jetzt = new Date().toISOString();

const ANFRAGE: BusinessRecord = {
  id: 'sm24-a-2026-0001',
  reference: 'SM24-A-2026-0001',
  kind: 'anfrage',
  area: 'autoschluessel',
  process: 'gefuehrte-anfrage',
  status: 'freigegeben',
  createdAt: jetzt,
  updatedAt: jetzt,
  contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.invalid', phone: '0301234567', country: 'Deutschland' },
  payload: { quelle: 'autoschluessel-anfrage' },
  summary: [],
  uploads: [],
  internalNotes: [],
  timeline: [],
  terminFreigabe: { totalCents: 34_900 },
};

/** Wie die Buchung über den Link: abgelehnt, solange der zuletzt gebuchte Termin nicht storniert ist. */
const bindung: AusgangsBindung = {
  vorgangId: ANFRAGE.id,
  pruefen: async (ausgang, nachNummer) => {
    if (!ausgang) throw new AnlageAbgelehntFehler('Anfrage fehlt.');
    const nummer = ausgang.terminFreigabe?.bookedReference;
    const gebucht = nummer ? await nachNummer(nummer) : null;
    if (gebucht && gebucht.status !== 'storniert') throw new AnlageAbgelehntFehler(`Schon gebucht: ${gebucht.reference}.`);
  },
  verknuepfen: (ausgang, neu) => ({
    terminFreigabe: { ...ausgang.terminFreigabe, bookedReference: neu.reference, bookedAt: jetzt },
    timeline: [...ausgang.timeline, { at: jetzt, actor: 'kunde', message: `Termin gebucht: ${neu.reference}.` }],
  }),
};

function termin(): NeuerVorgang {
  return {
    area: 'autoschluessel',
    process: 'termin-mit-anzahlung',
    status: 'neu',
    createdAt: jetzt,
    updatedAt: jetzt,
    contact: ANFRAGE.contact,
    payload: { anfrageNummer: ANFRAGE.reference },
    summary: [],
    uploads: [],
    internalNotes: [],
    timeline: [],
  };
}

const anlegen = (ausgang: AusgangsBindung = bindung) =>
  daten.vorgangAnlegen({ art: 'termin', jahr: 2026, aufbauen: termin, ausgang });

const vorgaenge = () => speicher.records as BusinessRecord[];
const anfrage = () => vorgaenge().find((r) => r.id === ANFRAGE.id)!;
const termine = () => vorgaenge().filter((r) => r.kind === 'termin');

beforeEach(() => {
  speicher.records = [structuredClone(ANFRAGE)];
  speicher.schreibvorgaenge = 0;
});

describe('Bindung an einen Ausgangsvorgang im Dateimodus (B28-AUTO-01B)', () => {
  it('legt bei drei gleichzeitigen Anlagen zur selben Freigabe genau einen Termin an', async () => {
    const ergebnisse = await Promise.allSettled([anlegen(), anlegen(), anlegen()]);

    const angelegt = ergebnisse.filter((e) => e.status === 'fulfilled');
    expect(angelegt).toHaveLength(1);
    const abgelehnt = ergebnisse.filter((e): e is PromiseRejectedResult => e.status === 'rejected');
    expect(abgelehnt).toHaveLength(2);
    expect(abgelehnt.every((e) => e.reason instanceof AnlageAbgelehntFehler)).toBe(true);

    expect(termine()).toHaveLength(1);
    // Termin und Verweis in einem Schreibvorgang; die Ablehnungen schreiben nichts.
    expect(speicher.schreibvorgaenge).toBe(1);
    expect(anfrage().terminFreigabe).toMatchObject({ totalCents: 34_900, bookedReference: termine()[0].reference });
    expect(anfrage().timeline.map((e) => e.message)).toEqual([`Termin gebucht: ${termine()[0].reference}.`]);
  });

  it('gibt die Freigabe nach einem Storno wieder frei und verweist auf den neuen Termin', async () => {
    const erster = await anlegen();
    await expect(anlegen()).rejects.toThrow(`Schon gebucht: ${erster.reference}.`);

    await daten.updateRecord(erster.id, { status: 'storniert' });
    const zweiter = await anlegen();
    expect(zweiter.reference).not.toBe(erster.reference);
    expect(anfrage().terminFreigabe?.bookedReference).toBe(zweiter.reference);
    expect(termine()).toHaveLength(2);
  });

  it('schreibt nichts, wenn die Prüfung ablehnt, und hält die Warteschlange nicht auf', async () => {
    const ablehnend: AusgangsBindung = {
      ...bindung,
      pruefen: () => {
        throw new AnlageAbgelehntFehler('Nicht freigegeben.');
      },
    };
    await expect(anlegen(ablehnend)).rejects.toBeInstanceOf(AnlageAbgelehntFehler);
    expect(speicher.schreibvorgaenge).toBe(0);
    expect(vorgaenge()).toEqual([ANFRAGE]);
    // Eine fehlende Anfrage sieht die Prüfung als `null`.
    await expect(anlegen({ ...bindung, vorgangId: 'gibt-es-nicht' })).rejects.toThrow('Anfrage fehlt.');

    expect((await anlegen()).reference).toBe('SM24-T-2026-0001');
  });

  it('verliert bei gleichzeitigen Änderungen keinen Eintrag (vorgangAendern nacheinander)', async () => {
    await Promise.all(
      ['eins', 'zwei', 'drei'].map((text) =>
        daten.vorgangAendern(ANFRAGE.id, (v) => ({ timeline: [...v.timeline, { at: jetzt, actor: 'system', message: text }] })),
      ),
    );
    expect(anfrage().timeline.map((e) => e.message)).toEqual(['eins', 'zwei', 'drei']);
  });
});
