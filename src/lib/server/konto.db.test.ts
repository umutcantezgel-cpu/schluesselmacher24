import { sql } from '@payloadcms/db-postgres';
import { getPayload, type CollectionSlug, type Payload } from 'payload';
import { beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import { vorgangAnlegen, type NeuerVorgang } from '@/lib/data';
import { LINK_GUELTIG_MS, SITZUNG_MS, emailSchluessel } from '@/lib/konto/regeln';
import { migrations } from '@/migrations';

import { alleSitzungenBeenden, kontoEntfernen, linkAnlegen, linkEinloesen, linkEmpfaenger, sitzungBeenden, sitzungLesen, type KontoSitzung } from './konto';
import { vorgaengeImKonto, vorgangImKonto } from './konto-vorgaenge';
import { sqlDatenbank } from './sql-datenbank';

/* Kundenkonto gegen die Testdatenbank (E-14, Konzept Abschnitt 10): Einmal-Link, Anmeldung, Zugriff, Migration.
 * Erfundene Adressen; je Testlauf eigene, damit kein anderer Test dazwischenfunkt. */

const LAUF = `konto${process.pid}`;
const adresse = (name: string) => `${name}.${LAUF}@example.com`;
const INHABER = { id: 1, collection: 'benutzer', rollen: ['inhaber'], email: 'inhaber@example.org' };
const MITARBEITER = { id: 2, collection: 'benutzer', rollen: ['mitarbeiter'], email: 'team@example.org' };

let payload: Payload;
beforeAll(async () => {
  payload = await getPayload({ config });
});

async function vorgang(email: string) {
  const jetzt = new Date().toISOString();
  return vorgangAnlegen({
    art: 'anfrage',
    jahr: 2085,
    aufbauen: (): NeuerVorgang => ({
      area: 'schluessel-nach-vorlage',
      process: 'gefuehrte-anfrage',
      status: 'neu',
      createdAt: jetzt,
      updatedAt: jetzt,
      contact: { firstName: 'Erika', lastName: 'Muster', email, phone: '0301234567', country: 'Deutschland' },
      payload: {},
      summary: [{ title: 'Anliegen', rows: [{ label: 'Thema', value: 'Test' }] }],
      uploads: [],
      internalNotes: [{ at: jetzt, actor: 'team', message: 'Geheime Notiz' }],
      timeline: [],
    }),
  });
}

async function anmelden(email: string): Promise<{ cookie: string; sitzung: KontoSitzung }> {
  const { token } = await linkAnlegen(emailSchluessel(email), 'uebersicht');
  const ergebnis = await linkEinloesen(token);
  const sitzung = await sitzungLesen(ergebnis?.sitzung);
  return { cookie: ergebnis!.sitzung, sitzung: sitzung! };
}

const zahl = async (abfrage: ReturnType<typeof sql>) => Number((await (await sqlDatenbank()).execute(abfrage)).rows[0].n);
const sitzungenZu = (email: string) =>
  zahl(sql`SELECT count(*) AS n FROM "kundensitzungen" s JOIN "kunden" k ON k."id" = s."kunde_id" WHERE k."email_schluessel" = ${email}`);

describe('Einmal-Link', () => {
  it('gilt genau einmal, legt das Konto erst beim Einlösen an und speichert nur den Hash', async () => {
    const email = adresse('einmal');
    await vorgang(`Einmal.${LAUF}@Example.com`);
    const { id, token } = await linkAnlegen(email, 'loeschen');
    expect(await zahl(sql`SELECT count(*) AS n FROM "kunden" WHERE "email_schluessel" = ${email}`)).toBe(0);
    const { rows } = await (await sqlDatenbank()).execute(sql`SELECT * FROM "kundenlinks" WHERE "id" = ${id}`);
    expect(JSON.stringify(rows)).not.toContain(token);

    const erstes = await linkEinloesen(token);
    expect(erstes).toMatchObject({ ziel: '/konto/loeschen' });
    expect(await linkEinloesen(token)).toBeNull();
    // Die Schreibweise des Vorgangs bleibt für den Versand erhalten.
    expect(await sitzungLesen(erstes!.sitzung)).toMatchObject({ email: `Einmal.${LAUF}@Example.com`, emailSchluessel: email });
    expect(await sitzungenZu(email)).toBe(1);
  });

  it('lehnt abgelaufen, ersetzt, verändert und unbekannt gleich ab', async () => {
    const email = adresse('ungueltig');
    const jetzt = new Date();
    const alt = await linkAnlegen(email, 'uebersicht', new Date(jetzt.getTime() - LINK_GUELTIG_MS));
    expect(await linkEinloesen(alt.token, jetzt)).toBeNull();
    const ersetzt = await linkAnlegen(email, 'uebersicht', jetzt);
    const neu = await linkAnlegen(email, 'uebersicht', jetzt);
    expect(await linkEinloesen(ersetzt.token, jetzt)).toBeNull();
    const veraendert = `${neu.token.startsWith('A') ? 'B' : 'A'}${neu.token.slice(1)}`;
    for (const falsch of [veraendert, `${neu.token}x`, '', "' OR 1=1 --", null, undefined, 7]) {
      expect(await linkEinloesen(falsch, jetzt)).toBeNull();
    }
    expect(await sitzungenZu(email)).toBe(0);
    // Die Fehlversuche haben den gültigen Link nicht berührt; er gilt bis kurz vor Ablauf.
    expect(await linkEinloesen(neu.token, new Date(jetzt.getTime() + LINK_GUELTIG_MS - 1000))).not.toBeNull();
  });

  it('ergibt bei zwei gleichzeitigen Versuchen genau eine Anmeldung', async () => {
    for (let runde = 0; runde < 5; runde += 1) {
      const email = adresse(`gleichzeitig${runde}`);
      const { token } = await linkAnlegen(email, 'uebersicht');
      const versuche = await Promise.all([linkEinloesen(token), linkEinloesen(token), linkEinloesen(token)]);
      expect(versuche.filter(Boolean)).toHaveLength(1);
      expect(await sitzungenZu(email)).toBe(1);
    }
  });

  it('geht nur an Adressen mit Vorgang oder Konto, in der gespeicherten Schreibweise, nie an gesperrte', async () => {
    expect(await linkEmpfaenger(adresse('niemand'))).toBeNull();
    await vorgang(`Empfaenger.${LAUF}@Example.com`);
    const email = adresse('empfaenger');
    expect(await linkEmpfaenger(email)).toBe(`Empfaenger.${LAUF}@Example.com`);
    const { sitzung } = await anmelden(adresse('nurkonto'));
    expect(await linkEmpfaenger(adresse('nurkonto'))).toBe(adresse('nurkonto'));
    await payload.update({ collection: 'kunden', id: sitzung.kundeId, data: { gesperrt: true } });
    expect(await linkEmpfaenger(adresse('nurkonto'))).toBeNull();
  });
});

describe('Anmeldung', () => {
  it('endet nach 14 Tagen, beim Abmelden und überall sofort', async () => {
    const email = adresse('sitzung');
    const [a, b, c] = [await anmelden(email), await anmelden(email), await anmelden(email)];
    expect(new Set([a.sitzung.kundeId, b.sitzung.kundeId, c.sitzung.kundeId]).size).toBe(1);
    expect(await sitzungLesen(a.cookie, new Date(Date.now() + SITZUNG_MS - 60_000))).not.toBeNull();
    expect(await sitzungLesen(a.cookie, new Date(Date.now() + SITZUNG_MS))).toBeNull();
    await sitzungBeenden(a.cookie);
    expect(await sitzungLesen(a.cookie)).toBeNull();
    expect(await sitzungLesen(b.cookie)).not.toBeNull();
    await alleSitzungenBeenden(b.sitzung.kundeId);
    expect(await sitzungLesen(b.cookie)).toBeNull();
    expect(await sitzungLesen(c.cookie)).toBeNull();
  });

  it('endet mit der Sperre durch das Team, auch für offene Links, und lebt danach nicht wieder auf', async () => {
    const email = adresse('sperre');
    const { cookie, sitzung } = await anmelden(email);
    const offen = await linkAnlegen(email, 'uebersicht');
    const sperren = (gesperrt: boolean) =>
      payload.update({ collection: 'kunden', id: sitzung.kundeId, data: { gesperrt }, user: MITARBEITER as never, overrideAccess: false });
    await sperren(true);
    expect(await sitzungLesen(cookie)).toBeNull();
    expect(await linkEinloesen(offen.token)).toBeNull();
    await sperren(false);
    expect(await sitzungLesen(cookie)).toBeNull();
  });

  it('endet mit der Löschung des Kontos; Links gehen mit, Vorgänge bleiben', async () => {
    const email = adresse('loeschung');
    const { reference } = await vorgang(email);
    const { cookie, sitzung } = await anmelden(email);
    const offen = await linkAnlegen(email, 'uebersicht');
    await kontoEntfernen(sitzung.kundeId);
    expect(await sitzungLesen(cookie)).toBeNull();
    expect(await linkEinloesen(offen.token)).toBeNull();
    expect(await zahl(sql`SELECT count(*) AS n FROM "kundenlinks" WHERE "email_schluessel" = ${email}`)).toBe(0);
    expect(await zahl(sql`SELECT count(*) AS n FROM "vorgaenge" WHERE "nummer" = ${reference}`)).toBe(1);
  });
});

describe('Zugriff auf Vorgänge', () => {
  it('zeigt nur eigene; fremd und nicht vorhanden sind nicht zu unterscheiden', async () => {
    const vonA = await vorgang(`A_B.${LAUF}@Example.com`);
    const auchVonA = await vorgang(`  a_b.${LAUF}@example.com `.trim());
    // `_` ist in einer LIKE-Suche ein Platzhalter; die Suche geht nur auf Gleichheit.
    const vonB = await vorgang(adresse('axb'));
    const a = await anmelden(adresse('a_b'));
    const b = await anmelden(adresse('axb'));

    const listeA = await vorgaengeImKonto(a.sitzung);
    expect(listeA.vorgaenge.map((v) => v.reference).sort()).toEqual([vonA.reference, auchVonA.reference].sort());
    expect((await vorgaengeImKonto(b.sitzung)).vorgaenge.map((v) => v.reference)).toEqual([vonB.reference]);
    expect((await vorgangImKonto(b.sitzung, vonB.reference))?.reference).toBe(vonB.reference);
    expect(await vorgangImKonto(a.sitzung, vonB.reference)).toBeNull();
    expect(await vorgangImKonto(a.sitzung, 'SM24-A-2085-999999')).toBeNull();
    expect(await vorgangImKonto(a.sitzung, 'x'.repeat(200))).toBeNull();
    expect(JSON.stringify(listeA)).not.toContain('Geheime Notiz');
  });

  it('wechselt das Konto, wenn das Team die Adresse am Vorgang berichtigt', async () => {
    const falsch = await vorgang(adresse('vertippt'));
    const kontakt = { ...(await payload.findByID({ collection: 'vorgaenge', id: falsch.id })).kontakt, email: `Richtig.${LAUF}@Example.com` };
    await payload.update({ collection: 'vorgaenge', id: falsch.id, data: { kontakt } });
    const richtig = await anmelden(adresse('richtig'));
    expect((await vorgaengeImKonto(richtig.sitzung)).vorgaenge.map((v) => v.reference)).toEqual([falsch.reference]);
    expect((await vorgaengeImKonto((await anmelden(adresse('vertippt'))).sitzung)).gesamt).toBe(0);
  });
});

describe('Schnittstelle von Payload', () => {
  const sammlungen: CollectionSlug[] = ['kunden', 'kundenlinks', 'kundensitzungen'];

  it('ist ohne Team-Konto gesperrt, auch mit einer Kundenkennung als Nutzer', async () => {
    const { sitzung } = await anmelden(adresse('schnittstelle'));
    for (const user of [null, { id: sitzung.kundeId, collection: 'kunden', email: sitzung.email }]) {
      for (const collection of [...sammlungen, 'vorgaenge'] as CollectionSlug[]) {
        await expect(payload.find({ collection, user: user as never, overrideAccess: false }), collection).rejects.toThrow();
      }
      await expect(
        payload.update({ collection: 'kunden', id: sitzung.kundeId, data: { gesperrt: false }, user: user as never, overrideAccess: false }),
      ).rejects.toThrow();
    }
  });

  it('zeigt dem Team nie einen Hash, lässt nichts anlegen und nur den Inhaber Konten löschen', async () => {
    const { sitzung } = await anmelden(adresse('team'));
    for (const user of [MITARBEITER, INHABER]) {
      for (const collection of sammlungen) {
        const { docs } = await payload.find({ collection, user: user as never, overrideAccess: false, limit: 100 });
        expect(docs.length, collection).toBeGreaterThan(0);
        expect(JSON.stringify(docs), collection).not.toMatch(/tokenHash|[0-9a-f]{64}/);
        await expect(payload.create({ collection, data: {} as never, user: user as never, overrideAccess: false })).rejects.toThrow();
      }
    }
    // Die Adresse eines Kontos kann das Team nicht umschreiben, sonst käme jemand an fremde Vorgänge.
    const daten = { email: adresse('fremd'), emailSchluessel: adresse('fremd') };
    await payload.update({ collection: 'kunden', id: sitzung.kundeId, data: daten, user: INHABER as never, overrideAccess: false });
    expect((await payload.findByID({ collection: 'kunden', id: sitzung.kundeId })).emailSchluessel).toBe(adresse('team'));

    const loeschen = (user: unknown) => payload.delete({ collection: 'kunden', id: sitzung.kundeId, user: user as never, overrideAccess: false });
    await expect(loeschen(MITARBEITER)).rejects.toThrow();
    await loeschen(INHABER);
  });
});

describe('Migration', () => {
  it('füllt den Vergleichswert aus dem Bestand wie emailSchluessel(), wiederholbar und ohne updated_at', async () => {
    const db = await sqlDatenbank();
    const schreibweisen = [`Bestand.ÄÖ.${LAUF}@Example.COM`, ` bestand.k.${LAUF}@example.com `, `BESTAND.\u212A.${LAUF}@example.com`];
    const angelegt = [];
    for (const email of schreibweisen) {
      const { id } = await vorgang(adresse('platzhalter'));
      await db.execute(sql`UPDATE "vorgaenge" SET "kontakt_email" = ${email}, "kontakt_email_schluessel" = NULL WHERE "id" = ${Number(id)}`);
      angelegt.push({ id: Number(id), email });
    }
    const lesen = async (id: number) =>
      (await db.execute(sql`SELECT "kontakt_email_schluessel" AS s, "updated_at"::text AS u FROM "vorgaenge" WHERE "id" = ${id}`)).rows[0];
    const vorher = await Promise.all(angelegt.map(({ id }) => lesen(id)));

    const migration = migrations.find((m) => m.up.toString().includes('kunden_email_schluessel_idx'));
    const args = { db, payload, req: {} } as never;
    await migration!.up(args);
    await migration!.up(args);
    for (const [i, { id, email }] of angelegt.entries()) {
      expect(await lesen(id)).toEqual({ s: emailSchluessel(email), u: vorher[i].u });
    }
  });
});
