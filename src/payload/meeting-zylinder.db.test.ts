import { getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import config from '@payload-config';
import type { CollectionName, Collections } from '@/lib/data/adapter';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { PayloadAdapter } from '@/lib/data/payload-adapter';
import { inhalteUebernehmen, type InhaltsQuelle } from './seed';

/*
 * Entscheidungen nach dem Meeting vom 21.12.2026 gegen die Testdatenbank: Eine bestehende Datenbank trägt noch die
 * Höchstzahl 30 (E-02) und das Wort „Sperrschließung“ für Zylinder ohne Karte (E-04). Der Seed zieht nach, was das
 * Team nicht geändert hat. Die Schlüsselregel (E-01) steht nicht in der Datenbank.
 */

let payload: Payload;
const dateien = new JsonFileAdapter();
const context = { disableRevalidate: true };
const seed = (quelle?: InhaltsQuelle) =>
  inhalteUebernehmen(payload, { ortsstamm: 'aus', startwerte: [], ...(quelle ? { quelle } : {}) });

beforeAll(async () => {
  payload = await getPayload({ config });
});

describe('Höchstzahl im allgemeinen Konfigurator (E-02)', () => {
  const VERMERK = 'sm24:seed-einmal:zylinderkatalog.maxZylinder';
  const lesen = async () => (await payload.findGlobal({ slug: 'zylinderkatalog', depth: 0 })).maxZylinder;
  const setzen = (maxZylinder: number) => payload.updateGlobal({ slug: 'zylinderkatalog', data: { maxZylinder }, context });

  afterAll(async () => {
    await setzen(20);
    await payload.kv.set(VERMERK, { abgeglichen: true });
  });

  it('frische Datenbank: 20, die Seite liest denselben Wert', async () => {
    expect(await lesen()).toBe(20);
    expect((await new PayloadAdapter().read('cylinderCatalog')).maxCylinders).toBe(20);
    expect(await payload.kv.has(VERMERK)).toBe(true);
  });

  it('bestehende Datenbank mit 30: folgt einmal; danach bleibt eine bewusste 30', async () => {
    await payload.kv.delete(VERMERK);
    const vorher = await payload.findGlobal({ slug: 'zylinderkatalog', depth: 0 });
    await setzen(30);
    await seed();
    expect(await lesen()).toBe(20);
    // Alles andere im Zylinderkatalog bleibt, wie es war (G9: kein Preis ändert sich).
    const nachher = await payload.findGlobal({ slug: 'zylinderkatalog', depth: 0 });
    expect({ ...nachher, updatedAt: null }).toEqual({ ...vorher, updatedAt: null });

    await setzen(30);
    await seed();
    expect(await lesen()).toBe(30);
  });

  it('eine andere gepflegte Zahl bleibt', async () => {
    await payload.kv.delete(VERMERK);
    await setzen(25);
    await seed();
    expect(await lesen()).toBe(25);
  });

  it('scheitert das Schreiben, fehlt der Vermerk und der nächste Lauf holt es nach', async () => {
    await payload.kv.delete(VERMERK);
    await setzen(30);
    const warnung = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const schreiben = vi.spyOn(payload, 'updateGlobal').mockRejectedValue(new Error('gesperrt'));
    await seed();
    schreiben.mockRestore();
    expect(warnung.mock.calls.flat().join(' ')).toContain('Höchstzahl nicht abgeglichen');
    warnung.mockRestore();
    expect(await payload.kv.has(VERMERK)).toBe(false);
    await seed();
    expect(await lesen()).toBe(20);
  });
});

describe('„Sperrschließung“ nur noch mit Sicherungskarte (E-04)', () => {
  const NEU = 'Gleichschließende Zylinder';
  const ALT = {
    rubrik: 'Sperrschließungen und gleichschließende Zylinder',
    kategorie: 'Gleichschließende Zylinder und Sperrschließungen',
    seite: 'Gleichschließende Zylinder (Sperrschließung)',
  };

  /** Inhalte vor den Entscheidungen, wie sie in der Produktionsdatenbank stehen. */
  const vorher: InhaltsQuelle = {
    async read<K extends CollectionName>(name: K): Promise<Collections[K]> {
      const inhalt = await dateien.read(name);
      const mit = <T>(liste: unknown, treffer: (e: T) => boolean, aenderung: Partial<T>) =>
        (liste as T[]).map((e) => (treffer(e) ? { ...e, ...aenderung } : e)) as unknown as Collections[K];
      if (name === 'rubriken') return mit<{ id: string; name: string }>(inhalt, (r) => r.id === 'sperrschliessung', { name: ALT.rubrik });
      if (name === 'kategorien') return mit<{ id: string; name: string }>(inhalt, (k) => k.name === NEU, { name: ALT.kategorie });
      if (name === 'pages') return mit<{ route: string; headline: string }>(inhalt, (p) => p.route === 'gleichschliessende-zylinder', { headline: ALT.seite });
      return inhalt;
    },
  };

  async function eintrag(collection: 'rubriken' | 'kategorien' | 'seiten', feld: string, wert: string) {
    const { docs } = await payload.find({ collection, where: { [feld]: { equals: wert } }, limit: 1, depth: 0 });
    return docs[0] as unknown as { id: number; name?: string; headline?: string; kennung?: string; slug?: string; ziel?: string };
  }
  const staende = async () => {
    const kategorie = (await dateien.read('kategorien')).find((k) => k.name === NEU)!;
    return {
      rubrik: await eintrag('rubriken', 'kennung', 'sperrschliessung'),
      kategorie: await eintrag('kategorien', 'kennung', kategorie.id),
      seite: await eintrag('seiten', 'route', 'gleichschliessende-zylinder'),
    };
  };

  it('zieht Rubrik, Kategorie und Seitenkopf einer bestehenden Datenbank nach', async () => {
    const frisch = await staende();
    expect([frisch.rubrik.name, frisch.kategorie.name, frisch.seite.headline]).toEqual([NEU, NEU, NEU]);

    await seed(vorher);
    const alt = await staende();
    expect([alt.rubrik.name, alt.kategorie.name, alt.seite.headline]).toEqual([ALT.rubrik, ALT.kategorie, ALT.seite]);

    await seed();
    const neu = await staende();
    expect([neu.rubrik.name, neu.kategorie.name, neu.seite.headline]).toEqual([NEU, NEU, NEU]);
    // Kennungen und Adressen bleiben (nur Beschriftungen ändern sich).
    expect([neu.rubrik.kennung, neu.rubrik.ziel]).toEqual([alt.rubrik.kennung, alt.rubrik.ziel]);
    expect([neu.kategorie.kennung, neu.kategorie.slug, neu.kategorie.ziel]).toEqual([alt.kategorie.kennung, alt.kategorie.slug, alt.kategorie.ziel]);
  });

  it('lässt einen vom Team geänderten Namen stehen', async () => {
    await seed(vorher);
    const { rubrik } = await staende();
    try {
      await payload.update({ collection: 'rubriken', id: rubrik.id, data: { name: 'Eigener Name' }, context });
      await seed();
      const nachher = await staende();
      expect(nachher.rubrik.name).toBe('Eigener Name');
      expect(nachher.kategorie.name).toBe(NEU);
    } finally {
      await payload.update({ collection: 'rubriken', id: rubrik.id, data: { name: NEU }, context });
      await seed();
    }
  });
});
