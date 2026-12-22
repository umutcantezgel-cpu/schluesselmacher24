import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import katalog from '../../content/fahrzeugkatalog.json';
import marken from '../../content/vehicles.json';
import { istFreisteller } from '@/components/ui/bildrahmen';
import { slugify } from '@/lib/slug';

import { FORMULARBILDER, type Formularbild } from './formularbilder';
import { MEDIENSTELLEN, gelieferteBildId, platzDerMarke, type MedienId } from './medienstellen';
import { bildAusRegister } from './register';

/*
 * Katalog des Medien-Pakets vom 21.12.2026 gegen die Bildstellen im Code (REQ-02, REQ-19, REQ-64). Die Nummern stehen
 * hier, damit der Test nichts aus `_werkstatt` liest.
 */

const nummern = (vorsilbe: string, anzahl: number) => Array.from({ length: anzahl }, (_, i) => `${vorsilbe}${String(i + 1).padStart(2, '0')}`);

const KATALOG = {
  L01: nummern('M', 8),
  L02: ['Z01', 'Z01-X', 'Z02', 'Z02-X', 'Z03', 'Z04', 'Z05'],
  L03: nummern('A', 12),
  L04: nummern('P', 4),
} as const;

/** Vorschlag aus EINLESEN.md: Seite 1 und Seite 2 des Schlüssels fehlen im Katalog. */
const VORSCHLAG = ['M09', 'M10'];

/** Reinweißer Grund laut Katalog (`W`). */
const FREISTELLER = [...nummern('M', 4), 'Z01', 'Z01-X', 'Z02', 'Z02-X', 'Z03', 'Z05', ...KATALOG.L03, ...KATALOG.L04];

const alle = Object.keys(MEDIENSTELLEN) as MedienId[];

/** Quelltexte, die Plätze des Medien-Pakets binden. */
function bindendeQuellen(ordner = 'src'): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((eintrag) => {
    const datei = path.join(ordner, eintrag.name);
    if (eintrag.isDirectory()) return datei === path.join('src', 'bilder') ? [] : bindendeQuellen(datei);
    if (!/\.tsx?$/.test(eintrag.name) || /\.test\.tsx?$/.test(eintrag.name)) return [];
    const text = readFileSync(datei, 'utf8');
    return /@\/bilder\/(?:medienstellen|formularbilder)'|@\/components\/ui\/medienbild'/.test(text) ? [text] : [];
  });
}

describe('Medien-Paket: Katalog und Bildstellen', () => {
  const quelle = bindendeQuellen().join('\n');
  const gebunden = (id: MedienId) =>
    MEDIENSTELLEN[id].fahrzeug
      ? quelle.includes('platzDerMarke(make.slug)')
      : [`id="${id}"`, `id: '${id}'`, `FORMULARBILDER.${id}`, `MEDIENSTELLEN.${id}`, `gelieferteBildId('${id}')`].some((form) => quelle.includes(form));

  it('jede Nummer der Lose L01 bis L04 hat einen Platz, dazu nur die zwei vorgeschlagenen', () => {
    expect([...alle].sort()).toEqual([...Object.values(KATALOG).flat(), ...VORSCHLAG].sort());
  });

  it.each(alle)('%s ist im Code gebunden', (id) => {
    expect(gebunden(id)).toBe(true);
  });

  it('Registerkennungen: eindeutig, in der Form des Einlese-Werkzeugs und nie eine Katalognummer desselben Platzes', () => {
    const kennungen = alle.map((id) => MEDIENSTELLEN[id].bildId);
    expect(new Set(kennungen).size).toBe(kennungen.length);
    for (const id of alle) {
      expect(MEDIENSTELLEN[id].bildId, id).toMatch(/^[FKL]\d{2}$/);
      expect(MEDIENSTELLEN[id].bildId).not.toBe(id);
    }
  });

  it('Freisteller stehen ganz im Rahmen, Szenen füllen ihn', () => {
    for (const id of alle) {
      const { bildId, einpassen } = MEDIENSTELLEN[id];
      expect(istFreisteller(bildId) || einpassen === 'contain', id).toBe(FREISTELLER.includes(id));
    }
  });

  it('deckungsgleiche Ansichten verweisen aufeinander', () => {
    for (const id of alle) {
      const { bildId, paar } = MEDIENSTELLEN[id];
      if (paar) expect(alle.map((andere) => MEDIENSTELLEN[andere]).find((stelle) => stelle.bildId === paar)?.paar, id).toBe(bildId);
    }
  });
});

describe('Medien-Paket: Fahrzeuge je Marke (REQ-02)', () => {
  it('jede Marke aus vehicles.json hat genau einen Platz', () => {
    for (const { id, slug } of marken) {
      expect(platzDerMarke(id), id).toMatch(/^A\d{2}$/);
      expect(platzDerMarke(slug)).toBe(platzDerMarke(id));
    }
    expect(new Set(marken.map(({ id }) => platzDerMarke(id))).size).toBe(marken.length);
    expect(platzDerMarke('gibt-es-nicht')).toBeUndefined();
  });

  it('kein Platz ohne Marke: jede Kennung steht in vehicles.json oder als Slug im Fahrzeugkatalog', () => {
    const bekannt = new Set([...marken.map(({ id }) => id), ...katalog.map(({ marke }) => slugify(marke))]);
    for (const id of alle) {
      const { fahrzeug } = MEDIENSTELLEN[id];
      if (fahrzeug) expect(bekannt.has(fahrzeug), fahrzeug).toBe(true);
    }
  });
});

describe('Medien-Paket: nach der Lieferung', () => {
  it('Bilder in Formularen stehen im Register und in formularbilder.ts, mit demselben Alternativtext', () => {
    for (const id of ['M07', 'M08', 'M09', 'M10', 'P02', 'P03', 'P04'] satisfies Formularbild[]) {
      const eintrag = bildAusRegister(MEDIENSTELLEN[id].bildId);
      expect(FORMULARBILDER[id]?.alt, `${id}: Eintrag in src/bilder/formularbilder.ts und im Register gehören zusammen`).toBe(eintrag?.alt);
    }
  });

  it('das Foto des Schlüsselkopfs trägt den gemessenen Ring um die Prägefläche (REQ-20)', () => {
    expect(Boolean(MEDIENSTELLEN.M05.ring), 'M05: Ring am gelieferten Bild messen und in medienstellen.ts eintragen').toBe(
      Boolean(gelieferteBildId('M05')),
    );
  });
});
