import { getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import {
  GEPRUEFTE_GLOBALS,
  GEPRUEFTE_SAMMLUNGEN,
  NICHT_GEPRUEFT,
  gueltigeKontakte,
  inhaltsTexte,
  kontaktFunde,
  telefonZiffern,
  type Fund,
} from './livegang-pruefung';

/* Kontaktdaten in den Inhalten (FA-27-17) gegen die Testdatenbank (src/test/db-global-setup.ts): Ein
 * Testkontakt in einem Seitentext wird gefunden, mit Sammlung, Eintrag, Feld und Pfad im Admin. Alle
 * Kontaktangaben sind erfunden (Rufnummern aus dem für Film und Fernsehen freigehaltenen Bereich 030 23125 …,
 * Mailadressen auf der Prüfdomain .test). Die angelegten Seiten werden am Ende wieder gelöscht. */

let payload: Payload;
const context = { disableRevalidate: true };
const angelegt: Array<number | string> = [];

beforeAll(async () => {
  payload = await getPayload({ config });
});

afterAll(async () => {
  for (const id of angelegt) await payload.delete({ collection: 'seiten', id, context, overrideAccess: true });
});

async function aktuelleFunde(): Promise<Fund[]> {
  const einstellungen = await payload.findGlobal({ slug: 'einstellungen', depth: 0, overrideAccess: true });
  return kontaktFunde(await inhaltsTexte(payload), gueltigeKontakte(einstellungen));
}

const vonSeite = (funde: Fund[], id: number | string) => funde.filter((fund) => fund.ort.includes(`(ID ${id})`));

describe('Kontaktdaten in den Inhalten der Datenbank', () => {
  it('ordnet jede Sammlung und jedes Global der Konfiguration genau einer Liste zu', () => {
    const sammlungen: string[] = payload.config.collections.map((c) => c.slug).filter((slug) => !slug.startsWith('payload-'));
    const globals: string[] = payload.config.globals.map((g) => g.slug);
    const geprueft = new Set<string>([...GEPRUEFTE_SAMMLUNGEN, ...GEPRUEFTE_GLOBALS]);
    for (const slug of [...sammlungen, ...globals]) {
      expect(Number(geprueft.has(slug)) + Number(slug in NICHT_GEPRUEFT), `${slug}: genau eine Liste`).toBe(1);
    }
    // Keine Liste nennt eine Sammlung, die es nicht gibt.
    expect([...geprueft, ...Object.keys(NICHT_GEPRUEFT)].filter((slug) => ![...sammlungen, ...globals].includes(slug))).toEqual([]);
  });

  it('findet einen Testkontakt in einem veröffentlichten Seitentext, mit Feld und Pfad im Admin', async () => {
    const seite = await payload.create({
      collection: 'seiten',
      data: {
        route: 'test/livegang-kontakt',
        headline: 'Prüfseite Kontakt',
        intro: 'Rufen Sie uns an: 030 23125 123.',
        faq: [{ frage: 'Wie erreiche ich Sie?', antwort: 'Per Mail an team@beispiel.test.' }],
        _status: 'published',
      },
      context,
      overrideAccess: true,
    });
    angelegt.push(seite.id);

    const funde = vonSeite(await aktuelleFunde(), seite.id);
    const ort = `Seitentexte › „Prüfseite Kontakt“ (ID ${seite.id})`;
    expect(funde).toHaveLength(2);
    expect(funde).toEqual(expect.arrayContaining([
      { ort: `${ort} › Einleitung`, hinweis: expect.stringContaining('Telefonnummer, die nicht in den Einstellungen steht: „030 23125 123“') },
      { ort: `${ort} › Häufige Fragen › Nr. 1 › Antwort`, hinweis: expect.stringContaining('Mailadresse außerhalb der eigenen Domain: „team@beispiel.test“') },
    ]));
    for (const fund of funde) expect(fund.hinweis).toContain(`im Admin: /admin/collections/seiten/${seite.id}`);
  });

  it('liest einen Entwurf erst, wenn er veröffentlicht ist', async () => {
    const entwurf = await payload.create({
      collection: 'seiten',
      data: { route: 'test/livegang-entwurf', headline: 'Prüfseite Entwurf', intro: 'Notdienst: 030 23125 456', _status: 'draft' },
      draft: true,
      context,
      overrideAccess: true,
    });
    angelegt.push(entwurf.id);
    expect(vonSeite(await aktuelleFunde(), entwurf.id)).toEqual([]);

    await payload.update({ collection: 'seiten', id: entwurf.id, data: { _status: 'published' }, context, overrideAccess: true });
    const funde = vonSeite(await aktuelleFunde(), entwurf.id);
    expect(funde).toHaveLength(1);
    expect(funde[0].hinweis).toContain('„030 23125 456“');
  });

  it('meldet die eigene Nummer aus den Einstellungen nicht', async () => {
    const einstellungen = await payload.findGlobal({ slug: 'einstellungen', depth: 0, overrideAccess: true });
    const nummer = String(einstellungen.firma?.telefon ?? '');
    expect(telefonZiffern(nummer).length).toBeGreaterThanOrEqual(10);
    const seite = await payload.create({
      collection: 'seiten',
      data: { route: 'test/livegang-eigene', headline: 'Prüfseite eigene Nummer', intro: `Rufen Sie uns an: ${nummer}.`, _status: 'published' },
      context,
      overrideAccess: true,
    });
    angelegt.push(seite.id);
    expect(vonSeite(await aktuelleFunde(), seite.id)).toEqual([]);
  });
});
