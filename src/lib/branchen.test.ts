import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import lexikonRoh from '../../content/lexikon.json';
import normenRoh from '../../content/normen.json';
import seitenRoh from '../../content/service-pages.json';
import { branchen, brancheVon, prueflistePfad } from './branchen';
import { OBJEKTARTEN } from './projektanfrage/schliessanlage';
import { objektAusAdresse } from './projektanfrage/zutritt';

/*
 * Branchendaten (M4-T02, Z-06): mindestens acht Branchen, jede Pflicht mit amtlicher Quelle, Normen aus dem
 * Verzeichnis, Lösungen nur auf vorhandene Seiten, Anfrage mit gültiger Objektart. Keine Preise, keine
 * Erreichbarkeit, keine Adressen im Text (R4, R9).
 */

const SITE = join(process.cwd(), 'src/app/(site)');
const NORMEN = new Set((normenRoh as Array<{ id: string }>).map((n) => n.id));
const LEXIKON = new Set((lexikonRoh as Array<{ id: string }>).map((e) => e.id));
const LEISTUNGEN = new Set((seitenRoh as Array<{ slug: string; area: string; active: boolean }>).filter((s) => s.active).map((s) => `/${s.area}/${s.slug}`));
const QUELLEN = ['www.gesetze-im-internet.de', 'www.baua.de', 'www.bauministerkonferenz.de', 'www.is-argebau.de', 'is-argebau.de', 'eur-lex.europa.eu', 'www.bfarm.de', 'publikationen.dguv.de'];

function seiteVorhanden(href: string): boolean {
  const pfad = href.split('#')[0];
  return existsSync(join(SITE, pfad, 'page.tsx')) || LEISTUNGEN.has(pfad);
}

function texte(wert: unknown): string[] {
  if (typeof wert === 'string') return [wert];
  if (Array.isArray(wert)) return wert.flatMap(texte);
  if (wert && typeof wert === 'object') {
    return Object.entries(wert).flatMap(([schluessel, inhalt]) => (schluessel === 'href' ? [] : texte(inhalt)));
  }
  return [];
}

describe('Branchendaten', () => {
  const alle = branchen();

  it('hat mindestens acht Branchen mit eindeutigen Slugs', () => {
    expect(alle.length).toBeGreaterThanOrEqual(8);
    expect(new Set(alle.map((b) => b.slug)).size).toBe(alle.length);
    expect(brancheVon('schulen')?.name).toBe('Schulen');
    expect(brancheVon('gibt-es-nicht')).toBeUndefined();
    expect(prueflistePfad('kitas')).toBe('/branchen/kitas/pruefliste.pdf');
  });

  it('jede Pflicht verweist auf eine amtliche Quelle', () => {
    for (const branche of alle) {
      for (const pflicht of branche.pflichten) {
        expect(QUELLEN, `${branche.slug}: ${pflicht.href}`).toContain(new URL(pflicht.href).hostname);
      }
    }
  });

  it('Normen stehen im Verzeichnis, Lösungen auf vorhandenen Seiten', () => {
    for (const branche of alle) {
      for (const id of branche.normen) expect(NORMEN.has(id), `${branche.slug}: ${id}`).toBe(true);
      for (const id of branche.begriffe) expect(LEXIKON.has(id), `${branche.slug}: ${id}`).toBe(true);
      for (const loesung of branche.loesungen) expect(seiteVorhanden(loesung.href), `${branche.slug}: ${loesung.href}`).toBe(true);
    }
  });

  it('die Anfrage belegt eine gültige Objektart vor', () => {
    const arten = new Set<string>(OBJEKTARTEN.map((o) => o.value).filter((v) => v !== 'anderes'));
    for (const { slug, anfrage } of alle) {
      if (anfrage.weg === 'zutritt') expect(objektAusAdresse(anfrage.objekt), slug).toBe(anfrage.objekt);
      else expect(arten.has(anfrage.objekt), slug).toBe(true);
    }
  });

  it('keine Preise, Erreichbarkeit oder Adressen im Text', () => {
    for (const branche of alle) {
      for (const text of texte(branche)) {
        expect(text, branche.slug).not.toMatch(/€|\bEuro\b|24\/7|rund um die Uhr|https?:\/\/|www\./i);
      }
    }
  });
});
