import { ValidationError, getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import type { CollectionName, Collections } from '@/lib/data/adapter';
import { defaults } from '@/lib/data/defaults';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { PayloadAdapter } from '@/lib/data/payload-adapter';
import { SCHLIESSSYSTEM_KENNUNGEN, ZUTRITTSBAUSTEIN_KENNUNGEN, erklaertexteZuPayload, type Erklaertexte } from '@/lib/data/systemerklaerungen';
import type { Systemerklaerungen } from '@/payload-types';
import { inhalteUebernehmen, type InhaltsQuelle } from './seed';

/* Global „Erklärtexte Schließanlagen und Zutritt“ (Paket FA-INHALT-06) gegen die Testdatenbank (siehe
 * src/test/db-global-setup.ts): Migration angelegt, Startwert vom Seed aus content/systemerklaerungen.json,
 * Lesen über die Datenschicht mit Rückfall je Feld, doppelte Kennung abgewiesen, das Team speichert, Seed
 * wiederholbar mit Startwert-Abgleich. Erfundene Testtexte (G4). */

let payload: Payload;
let original: Systemerklaerungen;
const adapter = new PayloadAdapter();
const dateien = new JsonFileAdapter();
const context = { disableRevalidate: true };
const TEAM = { id: 2, collection: 'benutzer', rollen: ['mitarbeiter'], email: 'team@example.org', name: 'Test Team' };
const start = () => defaults.systemerklaerungen();

async function lesen(): Promise<Systemerklaerungen> {
  return (await payload.findGlobal({ slug: 'systemerklaerungen', depth: 0 })) as Systemerklaerungen;
}

async function speichern(data: Partial<Systemerklaerungen>, user: Record<string, unknown> | null = TEAM) {
  return payload.updateGlobal({
    slug: 'systemerklaerungen',
    data: data as never,
    depth: 0,
    context,
    ...(user ? { user: user as never, overrideAccess: false } : {}),
  });
}

/** Zeilen des Globals ohne Verwaltungsfelder (Kennungen der Zeilen). */
function ohneIds(doc: Systemerklaerungen) {
  const zeile = <T extends { id?: string | null; stichpunkte?: Array<{ id?: string | null; text?: string | null }> | null }>(z: T) => {
    const kopie: Record<string, unknown> = { ...z, stichpunkte: (z.stichpunkte ?? []).map(({ text }) => ({ text })) };
    delete kopie.id;
    return kopie;
  };
  return { schliesssysteme: (doc.schliesssysteme ?? []).map(zeile), zutrittsbausteine: (doc.zutrittsbausteine ?? []).map(zeile) };
}

/** Inhalte wie in `content/*.json`, mit eigenen Erklärtexten als Startwert. */
function quelleMit(texte: Erklaertexte): InhaltsQuelle {
  return {
    async read<K extends CollectionName>(name: K): Promise<Collections[K]> {
      return (name === 'systemerklaerungen' ? texte : await dateien.read(name)) as Collections[K];
    },
  };
}

beforeAll(async () => {
  payload = await getPayload({ config });
  original = await lesen();
});

afterAll(async () => {
  // Andere Testdateien teilen sich die Datenbank: Seed-Stand und Vermerke wiederherstellen.
  await speichern({ schliesssysteme: original.schliesssysteme, zutrittsbausteine: original.zutrittsbausteine }, null);
  await inhalteUebernehmen(payload, { startwerte: [] });
});

describe('Startwert aus dem Seed', () => {
  it('legt je System und Baustein genau eine Zeile mit den Texten aus content/systemerklaerungen.json an', async () => {
    const doc = await lesen();
    expect(doc.schliesssysteme?.map((z) => z.kennung)).toEqual([...SCHLIESSSYSTEM_KENNUNGEN]);
    expect(doc.zutrittsbausteine?.map((z) => z.kennung)).toEqual([...ZUTRITTSBAUSTEIN_KENNUNGEN]);
    expect(ohneIds(doc)).toEqual(erklaertexteZuPayload(start()));
  });

  it('die Datenschicht liest das Global ohne Anmeldung, obwohl es für Gäste gesperrt ist', async () => {
    await expect(payload.findGlobal({ slug: 'systemerklaerungen', overrideAccess: false })).rejects.toThrow();
    expect(await adapter.read('systemerklaerungen')).toEqual(start());
  });
});

describe('Pflege im Admin', () => {
  it('ein gepflegter Text ersetzt den Standardtext; leeres Feld, leere Stichpunkte und fehlende Zeile ergeben den Standard', async () => {
    const zeilen = erklaertexteZuPayload(start());
    await speichern({
      schliesssysteme: zeilen.schliesssysteme
        .filter((z) => z.kennung !== 'erweiterbar')
        .map((z) =>
          z.kennung === 'hs'
            ? { ...z, erklaerung: 'Erfundene Erklärung aus dem Test.', name: '', stichpunkte: [{ text: 'Erfundener Punkt' }, { text: '' }] }
            : z.kennung === 'z'
              ? { ...z, stichpunkte: [] }
              : z,
        ),
      zutrittsbausteine: zeilen.zutrittsbausteine.map((z) => (z.kennung === 'pin' ? { ...z, titel: '   ', text: 'Erfundener Bausteintext.' } : z)),
    });
    const texte = await adapter.read('systemerklaerungen');
    const standard = start();
    const hs = texte.schliesssysteme.find((s) => s.id === 'hs')!;
    expect(hs.explanation).toBe('Erfundene Erklärung aus dem Test.');
    expect(hs.label).toBe(standard.schliesssysteme.find((s) => s.id === 'hs')!.label);
    expect(hs.bullets).toEqual(['Erfundener Punkt']);
    expect(texte.schliesssysteme.find((s) => s.id === 'z')!.bullets).toEqual(standard.schliesssysteme.find((s) => s.id === 'z')!.bullets);
    expect(texte.schliesssysteme.find((s) => s.id === 'erweiterbar')).toEqual(standard.schliesssysteme.find((s) => s.id === 'erweiterbar'));
    const pin = texte.zutrittsbausteine.find((b) => b.id === 'pin')!;
    expect(pin.title).toBe(standard.zutrittsbausteine.find((b) => b.id === 'pin')!.title);
    expect(pin.body).toBe('Erfundener Bausteintext.');
  });

  it('weist eine doppelte Kennung beim Speichern ab und lässt den Stand unverändert', async () => {
    const vorher = await lesen();
    const zeilen = erklaertexteZuPayload(start());
    try {
      await speichern({ zutrittsbausteine: [...zeilen.zutrittsbausteine.slice(0, 10), { ...zeilen.zutrittsbausteine[2], titel: 'Erfundener zweiter PIN' }] });
      throw new Error('Die Prüfung hat nicht angeschlagen.');
    } catch (fehler) {
      expect(fehler).toBeInstanceOf(ValidationError);
      const meldungen = ((fehler as ValidationError).data.errors ?? []).map((e) => e.message).join(' | ');
      expect(meldungen).toContain('Jeden Baustein darf es nur einmal geben. Doppelt: PIN-Code und Tastatur.');
    }
    expect(ohneIds(await lesen())).toEqual(ohneIds(vorher));
  });

  it('eine unbekannte Kennung lässt die Auswahl nicht zu', async () => {
    await expect(
      speichern({ zutrittsbausteine: [{ kennung: 'gibt-es-nicht' as never, titel: 'Erfundener Baustein' }] }),
    ).rejects.toThrow(ValidationError);
  });
});

describe('Seed wiederholbar', () => {
  it('überschreibt nichts, was das Team geändert oder geleert hat, und legt keine Zeile doppelt an', async () => {
    await speichern({ schliesssysteme: original.schliesssysteme, zutrittsbausteine: original.zutrittsbausteine }, null);
    const zeilen = (await lesen()).zutrittsbausteine ?? [];
    await speichern({
      zutrittsbausteine: zeilen.map((z) =>
        z.kennung === 'rfid' ? { ...z, titel: 'Erfundener Titel vom Team' } : z.kennung === 'pin' ? { ...z, text: '' } : z,
      ),
    });
    await inhalteUebernehmen(payload, { startwerte: [] });
    await inhalteUebernehmen(payload, { startwerte: [] });
    const doc = await lesen();
    expect(doc.schliesssysteme).toHaveLength(SCHLIESSSYSTEM_KENNUNGEN.length);
    expect(doc.zutrittsbausteine).toHaveLength(ZUTRITTSBAUSTEIN_KENNUNGEN.length);
    expect(doc.zutrittsbausteine?.find((z) => z.kennung === 'rfid')?.titel).toBe('Erfundener Titel vom Team');
    // Vom Team geleert: bleibt leer, die Seite zeigt dort den Standardtext.
    expect(doc.zutrittsbausteine?.find((z) => z.kennung === 'pin')?.text ?? '').toBe('');
  });

  it('ein neuer Startwert erreicht nur Felder, in denen noch der Wert des Seeds steht', async () => {
    const neu = start();
    neu.zutrittsbausteine = neu.zutrittsbausteine.map((b) =>
      b.id === 'rfid' || b.id === 'smartphone' ? { ...b, title: `Neuer Startwert ${b.id}`, points: ['Neuer Startpunkt'] } : b,
    );
    await inhalteUebernehmen(payload, { quelle: quelleMit(neu), startwerte: [] });
    const doc = await lesen();
    const rfid = doc.zutrittsbausteine?.find((z) => z.kennung === 'rfid');
    const smartphone = doc.zutrittsbausteine?.find((z) => z.kennung === 'smartphone');
    // Vom Team geändert: bleibt. Stichpunkte unverändert vom Seed: folgen dem neuen Startwert.
    expect(rfid?.titel).toBe('Erfundener Titel vom Team');
    expect(rfid?.stichpunkte?.map((p) => p.text)).toEqual(['Neuer Startpunkt']);
    // Unverändert vom Seed: folgt ganz dem neuen Startwert; die übrigen Felder bleiben.
    expect(smartphone?.titel).toBe('Neuer Startwert smartphone');
    expect(smartphone?.text).toBe(start().zutrittsbausteine.find((b) => b.id === 'smartphone')!.body);
  });

  it('eine vom Team entfernte Zeile kommt nicht wieder; die Seite zeigt dort den Standardtext', async () => {
    const zeilen = (await lesen()).schliesssysteme ?? [];
    await speichern({ schliesssysteme: zeilen.filter((z) => z.kennung !== 'ghs') });
    await inhalteUebernehmen(payload, { startwerte: [] });
    const doc = await lesen();
    expect(doc.schliesssysteme?.map((z) => z.kennung)).not.toContain('ghs');
    expect((await adapter.read('systemerklaerungen')).schliesssysteme.find((s) => s.id === 'ghs')).toEqual(
      start().schliesssysteme.find((s) => s.id === 'ghs'),
    );
  });
});
