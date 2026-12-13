import { describe, expect, it } from 'vitest';

import servicePages from '../../../content/service-pages.json';
import { lexikon } from '@/lib/portal/lexikon';
import { normen } from '@/lib/portal/normen';

import kategorien from '../../../content/kategorien.json';
import {
  KATEGORIE_WISSEN,
  LEISTUNGS_WISSEN,
  SEITEN_WISSEN,
  ZUTRITT_OBJEKT_BEGRIFFE,
  fahrzeugWissen,
  kategorieWissen,
  leistungsWissen,
  seitenWissen,
} from './wissen';
import { ZUTRITT_OBJEKTE } from '@/components/zutritt/objekte';

describe('Normen und Fachbegriffe je Leistung', () => {
  it('ordnet nur vorhandene Leistungen, Normen und Begriffe zu', () => {
    const slugs = new Set((servicePages as Array<{ slug: string }>).map((p) => p.slug));
    const normIds = new Set(normen().map((e) => e.id));
    const begriffIds = new Set(lexikon().map((e) => e.id));

    for (const [slug, z] of Object.entries(LEISTUNGS_WISSEN)) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(z.normen.length + z.begriffe.length, slug).toBeGreaterThan(0);
      for (const id of z.normen) expect(normIds.has(id), `${slug}: ${id}`).toBe(true);
      for (const id of z.begriffe) expect(begriffIds.has(id), `${slug}: ${id}`).toBe(true);
    }
  });

  it('liefert Kennung, Text und Anker in der Reihenfolge der Zuordnung', () => {
    const wissen = leistungsWissen('tuerschliesser');
    expect(wissen?.normen.map((n) => n.kennung)).toEqual(['DIN EN 1154', 'DIN EN 1155']);
    expect(wissen?.normen[0].href).toBe('/informationsportal/normen#norm-din-en-1154');
    expect(wissen?.begriffe.map((b) => b.href)).toEqual([
      '/informationsportal/lexikon#begriff-tuerschliesser',
      '/informationsportal/lexikon#begriff-feststellanlage',
    ]);
    expect(wissen?.begriffe[0].text.length).toBeGreaterThan(40);
  });

  it('lässt Leistungen ohne eindeutigen Bezug ohne Abschnitt', () => {
    expect(leistungsWissen('alarmtechnik')).toBeNull();
    expect(leistungsWissen('technische-beratung')).toBeNull();
  });
});

describe('Fachbegriffe für Marken- und Modellseiten (M6-T09)', () => {
  it('nennt die Schlüsselarten des Datensatzes und immer den Nachweis', () => {
    const ids = (wissen: ReturnType<typeof fahrzeugWissen>) => wissen?.begriffe.map((b) => b.id);
    expect(ids(fahrzeugWissen(['mechanisch'], false))).toEqual(['bartschluessel', 'berechtigungsnachweis', 'fahrzeugschein']);
    expect(ids(fahrzeugWissen(['funk', 'klappschluessel', 'keyless'], true))).toEqual([
      'funkfernbedienung',
      'klappschluessel',
      'keyless',
      'wegfahrsperre',
      'anlernen',
      'berechtigungsnachweis',
      'fahrzeugschein',
    ]);
    // Jede Schlüsselart führt auf einen vorhandenen Lexikoneintrag.
    const alle = fahrzeugWissen(['mechanisch', 'funk', 'klappschluessel', 'smart-key', 'keyless'], true);
    expect(alle?.begriffe).toHaveLength(9);
    expect(alle?.normen).toEqual([]);
  });
});

describe('Fachbegriffe der Zutritt-Objektseiten (M6-T09)', () => {
  it('jede Objektseite hat Begriffe, jeder Begriff steht im Lexikon', () => {
    const begriffIds = new Set(lexikon().map((e) => e.id));
    for (const objekt of ZUTRITT_OBJEKTE) {
      const liste = ZUTRITT_OBJEKT_BEGRIFFE[objekt.slug] ?? [];
      expect(liste.length, objekt.slug).toBeGreaterThanOrEqual(4);
      for (const id of liste) expect(begriffIds.has(id), `${objekt.slug}: ${id}`).toBe(true);
    }
  });
});

describe('Normen und Fachbegriffe der Shop-Kategorien (A-164)', () => {
  it('ordnet nur vorhandene Kategorien, Normen und Begriffe zu', () => {
    const slugs = new Set((kategorien as Array<{ slug: string }>).map((k) => k.slug));
    const normIds = new Set(normen().map((e) => e.id));
    const begriffIds = new Set(lexikon().map((e) => e.id));

    for (const [slug, z] of Object.entries(KATEGORIE_WISSEN)) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(z.begriffe.length, slug).toBeGreaterThan(0);
      for (const id of z.normen) expect(normIds.has(id), `${slug}: ${id}`).toBe(true);
      for (const id of z.begriffe) expect(begriffIds.has(id), `${slug}: ${id}`).toBe(true);
    }
  });

  it('löst Anker auf und lässt Kategorien ohne Eintrag ohne Abschnitt', () => {
    expect(kategorieWissen('panikschloesser')?.normen.map((n) => n.kennung)).toEqual(['DIN EN 179', 'DIN EN 1125', 'DIN EN 13637', 'ASR A2.3']);
    expect(kategorieWissen('zusatzschloesser')?.begriffe[0].href).toBe('/informationsportal/lexikon#begriff-zusatzschloss');
    expect(kategorieWissen('vorhangschloesser')).toBeNull();
    expect(kategorieWissen('schluesseltresore')).toBeNull();
  });
});

describe('Fachbegriffe der Einstiegsseiten (A-164)', () => {
  it('nennt nur Begriffe aus dem Lexikon und immer den Nachweis', () => {
    const begriffIds = new Set(lexikon().map((e) => e.id));
    for (const [pfad, z] of Object.entries(SEITEN_WISSEN)) {
      for (const id of z.begriffe) expect(begriffIds.has(id), `${pfad}: ${id}`).toBe(true);
      expect(z.begriffe, pfad).toContain('berechtigungsnachweis');
    }
    expect(seitenWissen('/fahrradschluessel')?.begriffe.map((b) => b.begriff)).toContain('Codekarte');
    expect(seitenWissen('/unbekannt')).toBeNull();
  });
});
