import { sql } from '@payloadcms/db-postgres';
import { getPayload, type Payload } from 'payload';
import { beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import type { CollectionName, Collections } from '@/lib/data/adapter';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { defaults } from '@/lib/data/defaults';
import type { CodeLine, FahrzeugReihe, PageContent, StandardArticle } from '@/lib/types';
import * as m from '@/lib/data/payload-mapping';
import { inhalteUebernehmen, type InhaltsQuelle, type Startwerte } from './seed';

/* Gegen die Testdatenbank (siehe src/test/db-global-setup.ts): Der Seed legt
 * neue Einträge an, überschreibt keine gepflegten, belebt keine gelöschten
 * wieder und gleicht unveränderte Startwerte ab. Geprüft wird an eigenen
 * Testseiten, damit die übrigen Inhalte für andere Tests unverändert bleiben. */

let payload: Payload;
const context = { disableRevalidate: true };
const dateien = new JsonFileAdapter();

beforeAll(async () => {
  payload = await getPayload({ config });
});

function seite(route: string, headline: string, subline = 'Unterzeile'): PageContent {
  return {
    route,
    headline,
    subline,
    intro: '',
    sections: [],
    faq: [{ question: 'Frage?', answer: 'Antwort.' }],
    seo: { title: `${headline} | Test`, description: 'Beschreibung', internalLinks: [] },
    updatedAt: '2026-10-25T00:00:00.000Z',
  };
}

/** Inhalte wie in `content/*.json`, mit zusätzlichen Testseiten. */
function quelleMit(seiten: PageContent[]): InhaltsQuelle {
  return {
    async read<K extends CollectionName>(name: K): Promise<Collections[K]> {
      const inhalt = await dateien.read(name);
      return (name === 'pages' ? [...(inhalt as PageContent[]), ...seiten] : inhalt) as Collections[K];
    },
  };
}

async function finde(route: string) {
  const { docs } = await payload.find({ collection: 'seiten', where: { route: { equals: route } }, depth: 0, draft: true });
  return docs[0];
}

describe('Seed je Eintrag', () => {
  it('legt einen fehlenden Eintrag an und überschreibt einen geänderten nicht', async () => {
    await inhalteUebernehmen(payload, { quelle: quelleMit([seite('test/seed-neu', 'Neue Seite')]), startwerte: [] });
    const neu = await finde('test/seed-neu');
    expect(neu?.headline).toBe('Neue Seite');

    // Der Betrieb ändert die Überschrift; ein späterer Inhaltsstand ändert sie auch.
    await payload.update({ collection: 'seiten', id: neu.id, data: { headline: 'Vom Betrieb' }, context });
    await inhalteUebernehmen(payload, { quelle: quelleMit([seite('test/seed-neu', 'Neuer Startwert')]), startwerte: [] });
    expect((await finde('test/seed-neu'))?.headline).toBe('Vom Betrieb');
  });

  it('legt einen gelöschten Eintrag nicht wieder an', async () => {
    const quelle = quelleMit([seite('test/seed-geloescht', 'Wird gelöscht')]);
    await inhalteUebernehmen(payload, { quelle, startwerte: [] });
    const doc = await finde('test/seed-geloescht');
    await payload.delete({ collection: 'seiten', id: doc.id, context });

    await inhalteUebernehmen(payload, { quelle, startwerte: [] });
    expect(await finde('test/seed-geloescht')).toBeUndefined();
  });

  it('übernimmt beim ersten Lauf die Schlüssel des Livegang-Stands — Gelöschtes bleibt weg, Neues kommt', async () => {
    // Datenbank wie vor dem Umbau: nur der alte Vermerk „je Sammlung einmal“.
    await payload.kv.delete('sm24:seed-schluessel:seiten');
    await payload.kv.set('sm24:seed:seiten', { anzahl: 24 });
    const livegang: Startwerte = { pages: [seite('test/livegang-geloescht', 'Im Livegang angelegt')] };

    await inhalteUebernehmen(payload, {
      quelle: quelleMit([seite('test/livegang-geloescht', 'Im Livegang angelegt'), seite('test/nach-livegang', 'Später ergänzt')]),
      startwerte: [livegang],
    });

    expect(await finde('test/livegang-geloescht')).toBeUndefined();
    expect((await finde('test/nach-livegang'))?.headline).toBe('Später ergänzt');
    const liste = await payload.kv.get<{ schluessel: string[] }>('sm24:seed-schluessel:seiten');
    expect(liste?.schluessel).toEqual(expect.arrayContaining(['', 'test/livegang-geloescht', 'test/nach-livegang', 'test/seed-neu']));
  });
});

describe('Startwert-Abgleich', () => {
  it('ersetzt nur Texte, die noch genau einem Startwert entsprechen', async () => {
    // Bestand aus der Zeit vor dem Seed-Vermerk: zwei Seiten mit dem alten Startwert.
    for (const route of ['test/abgleich-alt', 'test/abgleich-betrieb']) {
      await payload.create({
        collection: 'seiten',
        data: {
          route,
          headline: 'Alte Überschrift',
          subline: 'Alte Unterzeile',
          faq: [{ frage: 'Frage?', antwort: 'Antwort.' }],
          seo: { titel: 'Alte Überschrift | Test', beschreibung: 'Beschreibung' },
          _status: 'published',
        },
        context,
      });
    }
    const betrieb = await finde('test/abgleich-betrieb');
    await payload.update({ collection: 'seiten', id: betrieb.id, data: { headline: 'Eigene Überschrift' }, context });

    const startwerte: Startwerte[] = [
      { pages: [seite('test/abgleich-alt', 'Alte Überschrift', 'Alte Unterzeile'), seite('test/abgleich-betrieb', 'Alte Überschrift', 'Alte Unterzeile')] },
    ];
    const quelle = quelleMit([
      seite('test/abgleich-alt', 'Neue Überschrift', 'Neue Unterzeile'),
      seite('test/abgleich-betrieb', 'Neue Überschrift', 'Neue Unterzeile'),
    ]);
    await inhalteUebernehmen(payload, { quelle, startwerte });

    const alt = await finde('test/abgleich-alt');
    expect(alt.headline).toBe('Neue Überschrift');
    expect(alt.subline).toBe('Neue Unterzeile');
    expect(alt.seo?.titel).toBe('Neue Überschrift | Test');
    const eigen = await finde('test/abgleich-betrieb');
    expect(eigen.headline).toBe('Eigene Überschrift');
    // Felder, die der Betrieb nicht angefasst hat, gleicht der Seed trotzdem ab.
    expect(eigen.subline).toBe('Neue Unterzeile');

    // Was der Seed eingespielt hat, gilt beim nächsten Inhaltsstand wieder als Startwert.
    await inhalteUebernehmen(payload, { quelle: quelleMit([seite('test/abgleich-alt', 'Noch neuer', 'Neue Unterzeile')]), startwerte: [] });
    expect((await finde('test/abgleich-alt')).headline).toBe('Noch neuer');
  });

  it('füllt neue, leere Felder der Einstellungen und lässt gepflegte stehen', async () => {
    const db = payload.db.drizzle as unknown as { execute: (q: ReturnType<typeof sql>) => Promise<unknown> };
    await db.execute(sql`UPDATE einstellungen SET buchung_erinnerung_tage_vorher = NULL`);
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect((await payload.findGlobal({ slug: 'einstellungen', depth: 0 })).buchung.erinnerungTageVorher).toBe(1);

    await db.execute(sql`UPDATE einstellungen SET buchung_erinnerung_tage_vorher = 2`);
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect((await payload.findGlobal({ slug: 'einstellungen', depth: 0 })).buchung.erinnerungTageVorher).toBe(2);
    await db.execute(sql`UPDATE einstellungen SET buchung_erinnerung_tage_vorher = 1`);
  });

  it('ergänzt die WhatsApp-Nummer einmal in einer Datenbank, die vor dem Feld bestand (A-166)', async () => {
    const db = payload.db.drizzle as unknown as { execute: (q: ReturnType<typeof sql>) => Promise<unknown> };
    const startwert = (await dateien.read('settings')).company.whatsapp;
    expect(startwert).toBeTruthy();
    await db.execute(sql`UPDATE einstellungen SET firma_whatsapp = NULL`);
    await payload.kv.delete('sm24:seed-einmal:einstellungen.firma.whatsapp');
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect((await payload.findGlobal({ slug: 'einstellungen', depth: 0 })).firma.whatsapp).toBe(startwert);

    // Leert das Team das Feld danach (kein Knopf), bleibt es leer, auch nach dem nächsten Deploy.
    await db.execute(sql`UPDATE einstellungen SET firma_whatsapp = NULL`);
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect((await payload.findGlobal({ slug: 'einstellungen', depth: 0 })).firma.whatsapp ?? null).toBeNull();
    await db.execute(sql`UPDATE einstellungen SET firma_whatsapp = ${startwert}`);
  });

  it('gleicht die Steuerdaten an, solange noch der frühere Startwert darin steht (A-180)', async () => {
    const db = payload.db.drizzle as unknown as { execute: (q: ReturnType<typeof sql>) => Promise<unknown> };
    const firma = async () => (await payload.findGlobal({ slug: 'einstellungen', depth: 0 })).firma;
    await db.execute(sql`UPDATE einstellungen SET firma_ust_id = 'DE 282140471', firma_steuernummer = '03986300160'`);
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect(await firma()).toMatchObject({ ustId: 'DE282140471', steuernummer: '039/863/00160' });

    // Was das Team im Backend pflegt, bleibt.
    await db.execute(sql`UPDATE einstellungen SET firma_ust_id = 'DE 999999999', firma_steuernummer = '12/345/67890'`);
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect(await firma()).toMatchObject({ ustId: 'DE 999999999', steuernummer: '12/345/67890' });
    await db.execute(sql`UPDATE einstellungen SET firma_ust_id = 'DE282140471', firma_steuernummer = '039/863/00160'`);
  });

  it('hebt den Messhinweis der Zylinder von beiden früheren Fassungen auf die neue und lässt eigene Texte stehen (M-2112)', async () => {
    const db = payload.db.drizzle as unknown as { execute: (q: ReturnType<typeof sql>) => Promise<unknown> };
    const katalog = async () => payload.findGlobal({ slug: 'zylinderkatalog', depth: 0 });
    const ohneStand = ({ updatedAt, ...rest }: Awaited<ReturnType<typeof katalog>>) => (void updatedAt, rest);
    const neu = (await dateien.read('cylinderCatalog')).measuringInfo.body;
    expect(neu).toMatch(/möglichst nicht mehr als 3\smm überstehen/);
    const mitKomma = neu.slice(0, neu.indexOf(' Außen sollte der Zylinder'));
    const mitStrich = mitKomma.replace('Ende des Zylinders, einmal', 'Ende des Zylinders — einmal');
    expect(new Set([neu, mitKomma, mitStrich]).size).toBe(3);
    const vorher = ohneStand(await katalog());
    expect(vorher.messInfo.text).toBe(neu);

    for (const frueher of [mitStrich, mitKomma]) {
      await db.execute(sql`UPDATE zylinderkatalog SET mess_info_text = ${frueher}`);
      await inhalteUebernehmen(payload, { startwerte: [] });
      // Nur dieses Feld folgt: Titel, Bauformen, Preise und alles Weitere bleiben, wie sie waren.
      expect(ohneStand(await katalog())).toEqual(vorher);
    }

    const eigener = `${mitKomma} Fragen Sie uns gern.`;
    await db.execute(sql`UPDATE zylinderkatalog SET mess_info_text = ${eigener}`);
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect((await katalog()).messInfo.text).toBe(eigener);
    await db.execute(sql`UPDATE zylinderkatalog SET mess_info_text = ${neu}`);
  });
});

describe('Beispiel-Einträge (A-046)', () => {
  async function kennungen(): Promise<string[]> {
    const { docs } = await payload.find({ collection: 'produkte', pagination: false, trash: true, draft: true, depth: 0 });
    return docs.map((d) => d.kennung ?? '');
  }

  it('legt Beispiel-Codelinien und -Artikel nie an, auch mit SM24_BEISPIELE=1; echte schon', async () => {
    // Die Testkonfiguration macht Beispiele sichtbar; der Seed darf sich davon nicht leiten lassen.
    expect(process.env.SM24_BEISPIELE).toBe('1');
    const muster = (await dateien.read('codeLines'))[0];
    const artikel = defaults.standardArticles()[0];
    // Echte Linien brauchen Hersteller und Codebereich zum Veröffentlichen (FA-SHOP-05).
    const linie = (id: string, example: boolean): CodeLine => ({
      ...muster,
      id,
      slug: id,
      name: `Testlinie ${id}`,
      system: 'Testsystem',
      manufacturer: 'Testhersteller',
      codeRange: '0001 bis 9999',
      example,
    });
    const ware = (id: string, example: boolean): StandardArticle => ({ ...artikel, id, slug: id, name: `Testartikel ${id}`, example });
    const quelle: InhaltsQuelle = {
      async read<K extends CollectionName>(name: K): Promise<Collections[K]> {
        const inhalt = await dateien.read(name);
        if (name === 'codeLines') return [...(inhalt as CodeLine[]), linie('test-seed-beispiellinie', true), linie('test-seed-echte-linie', false)] as Collections[K];
        if (name === 'standardArticles') return [ware('test-seed-beispielartikel', true), ware('test-seed-echter-artikel', false)] as Collections[K];
        return inhalt;
      },
    };

    await inhalteUebernehmen(payload, { quelle, startwerte: [] });

    const vorhanden = await kennungen();
    expect(vorhanden).toContain('test-seed-echte-linie');
    expect(vorhanden).toContain('test-seed-echter-artikel');
    expect(vorhanden).not.toContain('test-seed-beispiellinie');
    expect(vorhanden).not.toContain('test-seed-beispielartikel');
    // Keine der 52 Muster-Codelinien und keiner der Beispielartikel aus content/ bzw. den Standardwerten.
    for (const beispiel of [...(await dateien.read('codeLines')), ...defaults.standardArticles()]) {
      expect(beispiel.example).toBe(true);
      expect(vorhanden).not.toContain(beispiel.id);
    }
    expect((await payload.count({ collection: 'produkte', where: { beispiel: { equals: true } }, trash: true })).totalDocs).toBe(0);

    await payload.delete({ collection: 'produkte', where: { kennung: { in: ['test-seed-echte-linie', 'test-seed-echter-artikel'] } }, trash: true, context });
  });

  it('lässt einen Beispiel-Eintrag einer bestehenden Datenbank unberührt (kein Löschen, kein Abgleich)', async () => {
    const muster = (await dateien.read('codeLines'))[1];
    const bestand = await payload.create({
      collection: 'produkte',
      data: { ...m.codeLineZuPayload(muster), kennung: 'test-seed-bestand', slug: 'test-seed-bestand', name: 'Bestand vor A-046' },
      context,
    });
    const quelle: InhaltsQuelle = {
      async read<K extends CollectionName>(name: K): Promise<Collections[K]> {
        const inhalt = await dateien.read(name);
        return (name === 'codeLines'
          ? [...(inhalt as CodeLine[]), { ...muster, id: 'test-seed-bestand', slug: 'test-seed-bestand', name: 'Neuer Name' }]
          : inhalt) as Collections[K];
      },
    };
    try {
      await inhalteUebernehmen(payload, { quelle, startwerte: [] });
      const nachher = await payload.findByID({ collection: 'produkte', id: bestand.id, depth: 0 });
      expect(nachher.name).toBe('Bestand vor A-046');
      expect(nachher.beispiel).toBe(true);
      expect(nachher.deletedAt ?? null).toBeNull();
    } finally {
      await payload.delete({ collection: 'produkte', id: bestand.id, trash: true, context });
    }
  });
});

describe('Fahrzeugreihen: Generationen (FA-FAHRZEUGDB)', () => {
  /* Erfundene Reihen (G4): eine aus dem Livegang-Stand ohne Generationen, eine mit vom Betrieb gepflegten. */
  const reihe = (id: string, generationen?: FahrzeugReihe['generationen']): FahrzeugReihe => ({
    id, klasse: 'pkw', marke: 'Testmarke', reihe: id, quelle: 'Test', klonbar: 'unbekannt', gehaeuse: 'unbekannt', leistungen: [], sichtbar: true,
    ...(generationen ? { generationen } : {}),
  });
  const g = (bezeichnung: string, baujahrVon?: number) => ({ bezeichnung, ...(baujahrVon ? { baujahrVon } : {}), quelle: 'Wikidata Q1, CC0 1.0' });
  const quelleMitReihen = (reihen: FahrzeugReihe[]): InhaltsQuelle => ({
    async read<K extends CollectionName>(name: K): Promise<Collections[K]> {
      const inhalt = await dateien.read(name);
      return (name === 'fahrzeugkatalog' ? [...(inhalt as FahrzeugReihe[]), ...reihen] : inhalt) as Collections[K];
    },
  });
  const finde = async (kennung: string) => (await payload.find({ collection: 'fahrzeugreihen', where: { kennung: { equals: kennung } }, depth: 0 })).docs[0];
  const namen = async (kennung: string) => ((await finde(kennung))?.generationen ?? []).map((x) => x.bezeichnung);

  it('füllt leere Generationen einer schon angelegten Reihe und lässt gepflegte stehen', async () => {
    const leer = await payload.create({ collection: 'fahrzeugreihen', data: m.fahrzeugreiheZuPayload(reihe('test-seed-gen-leer')), context });
    const gepflegt = await payload.create({
      collection: 'fahrzeugreihen',
      data: m.fahrzeugreiheZuPayload(reihe('test-seed-gen-betrieb', [{ bezeichnung: 'Vom Betrieb', quelle: 'Betrieb' }])),
      context,
    });
    try {
      const neu = [g('Testwagen I', 1990), g('Testwagen II')];
      await inhalteUebernehmen(payload, { quelle: quelleMitReihen([reihe('test-seed-gen-leer', neu), reihe('test-seed-gen-betrieb', neu)]), startwerte: [] });
      expect(await namen('test-seed-gen-leer')).toEqual(['Testwagen I', 'Testwagen II']);
      expect((await finde('test-seed-gen-leer'))?.generationen?.[0]?.baujahrVon).toBe(1990);
      expect(await namen('test-seed-gen-betrieb')).toEqual(['Vom Betrieb']);

      // Ein späterer Inhaltsstand (neue Folge) gilt für die vom Seed gefüllte Liste, nicht für die gepflegte.
      const spaeter = [g('Testwagen I', 1990), g('Testwagen II'), g('Testwagen III')];
      await inhalteUebernehmen(payload, { quelle: quelleMitReihen([reihe('test-seed-gen-leer', spaeter), reihe('test-seed-gen-betrieb', spaeter)]), startwerte: [] });
      expect(await namen('test-seed-gen-leer')).toEqual(['Testwagen I', 'Testwagen II', 'Testwagen III']);
      expect(await namen('test-seed-gen-betrieb')).toEqual(['Vom Betrieb']);

      // Leert der Betrieb die Liste, bleibt sie leer.
      await payload.update({ collection: 'fahrzeugreihen', id: leer.id, data: { generationen: [] }, context });
      await inhalteUebernehmen(payload, { quelle: quelleMitReihen([reihe('test-seed-gen-leer', spaeter)]), startwerte: [] });
      expect(await namen('test-seed-gen-leer')).toEqual([]);
    } finally {
      await payload.delete({ collection: 'fahrzeugreihen', id: leer.id, context });
      await payload.delete({ collection: 'fahrzeugreihen', id: gepflegt.id, context });
    }
  });
});
