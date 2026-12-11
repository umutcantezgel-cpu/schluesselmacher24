import type { ArrayField, Field, SelectField, Tab } from 'payload';
import { afterEach, describe, expect, it, vi } from 'vitest';

import roh from '../../../content/systemerklaerungen.json';
import { LOCK_SYSTEMS } from '@/components/schliessanlagen/system-erklaerung';
import { Systemerklaerungen } from '@/payload/globals/Systemerklaerungen';
import { nachGlobalAenderung } from '@/payload/hooks/revalidate';

import { defaults } from './defaults';
import { JsonFileAdapter } from './json-adapter';
import {
  SCHLIESSSYSTEM_KENNUNGEN,
  ZUTRITTSBAUSTEIN_KENNUNGEN,
  doppelteKennungen,
  erklaertexteAusGlobal,
  erklaertexteMitStandard,
  erklaertexteZuPayload,
  mitTexten,
  stichpunkteOderStandard,
  textOderStandard,
  type Erklaertexte,
} from './systemerklaerungen';

/*
 * Erklärtexte der Schließsysteme und Zutrittsbausteine (Paket FA-INHALT-06): Startwert und JSON gleich,
 * Zuordnung Kennung ↔ Text in beide Richtungen, Rückfall je Feld (leer, nur Leerzeichen, leere Liste,
 * fehlender Eintrag, ohne Datenbank, Lesefehler), Global im Admin (Auswahl, doppelte Kennung, Erneuerung).
 * Alle gepflegten Texte sind erfunden (G4).
 */

const start = () => defaults.systemerklaerungen();

/** Felder eines Globals, auch in Reitern und Zeilen. */
function felder(liste: Field[]): Field[] {
  return liste.flatMap((f) => {
    if (f.type === 'tabs') return f.tabs.flatMap((tab: Tab) => felder(tab.fields));
    if ('fields' in f && Array.isArray(f.fields) && f.type !== 'array') return felder(f.fields as Field[]);
    return [f];
  });
}
const liste = (name: string) => felder(Systemerklaerungen.fields).find((f) => 'name' in f && f.name === name) as ArrayField;
const auswahl = (name: string) => (liste(name).fields.find((f) => 'name' in f && f.name === 'kennung') as SelectField).options;
const pruefen = (name: string, zeilen: unknown) => (liste(name).validate as (wert: unknown) => true | string)(zeilen);

describe('Standardtexte', () => {
  it('Standarddatei und content/systemerklaerungen.json sind gleich', () => {
    expect(start()).toEqual(roh);
  });

  it('der JSON-Adapter liest die Datei, die Defaults sind der Rückfall ohne Datei', async () => {
    expect(await new JsonFileAdapter().read('systemerklaerungen')).toEqual(roh);
  });

  it('jede Kennung genau einmal, in der Reihenfolge des Codes', () => {
    expect(start().schliesssysteme.map((s) => s.id)).toEqual([...SCHLIESSSYSTEM_KENNUNGEN]);
    expect(start().zutrittsbausteine.map((b) => b.id)).toEqual([...ZUTRITTSBAUSTEIN_KENNUNGEN]);
    expect(LOCK_SYSTEMS.map((s) => s.id)).toEqual([...SCHLIESSSYSTEM_KENNUNGEN]);
  });

  it('kein Gedankenstrich, kein leerer Text, keine leere Liste', () => {
    for (const s of start().schliesssysteme) {
      for (const text of [s.label, s.explanation, s.suitableFor, s.opensWhat, s.typicalFor, s.expandable, s.info.title, s.info.body, ...s.bullets]) {
        expect(text.trim(), s.id).not.toBe('');
        expect(text, s.id).not.toMatch(/[–—]/);
      }
      expect(s.bullets.length, s.id).toBeGreaterThan(0);
    }
    for (const b of start().zutrittsbausteine) {
      for (const text of [b.title, b.body, ...b.points]) expect(text.trim(), b.id).not.toBe('');
      expect(b.points.length, b.id).toBeGreaterThan(0);
    }
  });

  it('der Begriff „Zentralschlossanlage, auch Zentralschließung genannt“ bleibt (Frage an den Inhaber offen)', () => {
    expect(start().schliesssysteme.find((s) => s.id === 'z')?.explanation).toMatch(
      /^Bei einer Zentralschlossanlage, auch Zentralschließung genannt,/,
    );
  });
});

describe('Kennung ↔ Text', () => {
  it('ein gepflegter Text landet genau bei seiner Kennung, alle anderen bleiben Standard', () => {
    for (const id of SCHLIESSSYSTEM_KENNUNGEN) {
      const texte = erklaertexteMitStandard({ schliesssysteme: [{ id, label: `Testname ${id}` }] });
      for (const s of texte.schliesssysteme) {
        const standard = start().schliesssysteme.find((x) => x.id === s.id)!;
        expect(s.label, `${id} → ${s.id}`).toBe(s.id === id ? `Testname ${id}` : standard.label);
        expect({ ...s, label: standard.label }).toEqual(standard);
      }
    }
    for (const id of ZUTRITTSBAUSTEIN_KENNUNGEN) {
      const texte = erklaertexteMitStandard({ zutrittsbausteine: [{ id, title: `Testtitel ${id}` }] });
      for (const b of texte.zutrittsbausteine) {
        const standard = start().zutrittsbausteine.find((x) => x.id === b.id)!;
        expect(b.title, `${id} → ${b.id}`).toBe(b.id === id ? `Testtitel ${id}` : standard.title);
      }
    }
  });

  it('jeder Text führt zurück zu genau einer bekannten Kennung', () => {
    const texte = erklaertexteMitStandard(start());
    expect(new Set(texte.schliesssysteme.map((s) => s.id))).toEqual(new Set(SCHLIESSSYSTEM_KENNUNGEN));
    expect(new Set(texte.zutrittsbausteine.map((b) => b.id))).toEqual(new Set(ZUTRITTSBAUSTEIN_KENNUNGEN));
    expect(texte).toEqual(start());
  });

  it('Global ↔ Seite: die Zeilen des Globals geben exakt die Texte zurück, in beide Richtungen', () => {
    expect(erklaertexteAusGlobal(erklaertexteZuPayload(start()))).toEqual(start());
    const gepflegt: Erklaertexte = erklaertexteMitStandard({
      schliesssysteme: [{ id: 'hs', explanation: 'Erfundene Erklärung.', bullets: ['Erster Testpunkt', 'Zweiter Testpunkt'] }],
      zutrittsbausteine: [{ id: 'pin', body: 'Erfundener Text.', points: ['Ein Testpunkt'] }],
    });
    const zeilen = erklaertexteZuPayload(gepflegt);
    expect(zeilen.schliesssysteme.find((z) => z.kennung === 'hs')).toMatchObject({
      erklaerung: 'Erfundene Erklärung.',
      stichpunkte: [{ text: 'Erster Testpunkt' }, { text: 'Zweiter Testpunkt' }],
    });
    expect(zeilen.zutrittsbausteine.find((z) => z.kennung === 'pin')).toMatchObject({ text: 'Erfundener Text.', stichpunkte: [{ text: 'Ein Testpunkt' }] });
    expect(erklaertexteAusGlobal(zeilen)).toEqual(gepflegt);
  });

  it('feste Teile und Texte werden nach Kennung zusammengesetzt; ein fehlender Text ist der Standardtext', () => {
    const teile = { a: { zeichen: 1 }, b: { zeichen: 2 } } as const;
    const standard = [{ id: 'a' as const, text: 'Standard A' }, { id: 'b' as const, text: 'Standard B' }];
    expect(mitTexten(['b', 'a'], teile, [{ id: 'a', text: 'Gepflegt A' }], standard)).toEqual([
      { zeichen: 2, id: 'b', text: 'Standard B' },
      { zeichen: 1, id: 'a', text: 'Gepflegt A' },
    ]);
  });
});

describe('Rückfall je Feld', () => {
  it('leer oder nur Leerzeichen heißt Standardtext; ein gepflegter Text wird ohne Rand übernommen', () => {
    expect(textOderStandard('', 'Standard')).toBe('Standard');
    expect(textOderStandard('   \n ', 'Standard')).toBe('Standard');
    expect(textOderStandard(null, 'Standard')).toBe('Standard');
    expect(textOderStandard(undefined, 'Standard')).toBe('Standard');
    expect(textOderStandard(42, 'Standard')).toBe('Standard');
    expect(textOderStandard('  Gepflegt  ', 'Standard')).toBe('Gepflegt');
  });

  it('leere Stichpunkte fallen weg, eine ganz leere Liste heißt Standardliste', () => {
    expect(stichpunkteOderStandard(['Eins', '', '  ', 'Zwei'], ['S'])).toEqual(['Eins', 'Zwei']);
    expect(stichpunkteOderStandard([{ text: 'Eins' }, { text: null }, { text: ' ' }], ['S'])).toEqual(['Eins']);
    expect(stichpunkteOderStandard([], ['S1', 'S2'])).toEqual(['S1', 'S2']);
    expect(stichpunkteOderStandard(['', ' '], ['S1'])).toEqual(['S1']);
    expect(stichpunkteOderStandard(null, ['S1'])).toEqual(['S1']);
  });

  it('leeres Feld, leere Liste und fehlender Eintrag im Global ergeben die Standardtexte', () => {
    const texte = erklaertexteAusGlobal({
      schliesssysteme: [{ kennung: 'ghs', name: '', erklaerung: '   ', infoTitel: null, stichpunkte: [] }],
      zutrittsbausteine: [{ kennung: 'sperren', titel: null, text: '', stichpunkte: [{ text: '' }] }],
    });
    expect(texte).toEqual(start());
  });

  it('unbekannte Kennungen fallen weg, bei doppelten gilt der erste Eintrag, Unlesbares ergibt den Standard', () => {
    const texte = erklaertexteMitStandard({
      schliesssysteme: [
        { id: 'z', label: 'Erster Testname' },
        { id: 'z', label: 'Zweiter Testname' },
        { id: 'unbekannt', label: 'Gibt es nicht' },
        'kein Eintrag',
        null,
      ],
      zutrittsbausteine: 'keine Liste',
    });
    expect(texte.schliesssysteme.find((s) => s.id === 'z')?.label).toBe('Erster Testname');
    expect(texte.schliesssysteme).toHaveLength(SCHLIESSSYSTEM_KENNUNGEN.length);
    expect(texte.zutrittsbausteine).toEqual(start().zutrittsbausteine);
    for (const kaputt of [null, undefined, [], 'text', 7, { schliesssysteme: null }]) {
      expect(erklaertexteMitStandard(kaputt)).toEqual(start());
    }
    expect(erklaertexteAusGlobal(null)).toEqual(start());
    expect(erklaertexteAusGlobal({ schliesssysteme: null, zutrittsbausteine: null })).toEqual(start());
  });
});

describe('getSystemerklaerungen', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.doUnmock('@/lib/data/json-adapter');
    vi.resetModules();
  });

  it('ohne Datenbank (JSON-Modus) liefert sie den Inhalt von content/systemerklaerungen.json', async () => {
    vi.stubEnv('SM24_DATA', 'json');
    vi.resetModules();
    const { getSystemerklaerungen } = await import('@/lib/data');
    expect(await getSystemerklaerungen()).toEqual(roh);
  });

  it('bei einem Lesefehler gelten die Standardtexte; die Seite bricht nicht', async () => {
    vi.stubEnv('SM24_DATA', 'json');
    vi.resetModules();
    vi.doMock('@/lib/data/json-adapter', () => ({
      JsonFileAdapter: class {
        readonly name = 'kaputt';
        readonly writable = false;
        async read() {
          throw new Error('Testfehler beim Lesen');
        }
      },
    }));
    const warnung = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { getSystemerklaerungen } = await import('@/lib/data');
    expect(await getSystemerklaerungen()).toEqual(start());
    expect(warnung).toHaveBeenCalledWith(expect.stringContaining('Standardtexte'), 'Testfehler beim Lesen');
    warnung.mockRestore();
  });
});

describe('Global „Erklärtexte Schließanlagen und Zutritt“', () => {
  it('liegt in der Gruppe Inhalte, für das Team pflegbar, und erneuert nach dem Speichern die Seiten', () => {
    expect(Systemerklaerungen.slug).toBe('systemerklaerungen');
    expect(Systemerklaerungen.label).toBe('Erklärtexte Schließanlagen und Zutritt');
    expect(Systemerklaerungen.admin?.group).toBe('Inhalte');
    expect(Systemerklaerungen.hooks?.afterChange).toContain(nachGlobalAenderung);
    const team = { req: { user: { rollen: ['mitarbeiter'] } } } as never;
    const gast = { req: { user: null } } as never;
    expect(Systemerklaerungen.access?.update?.(team)).toBe(true);
    expect(Systemerklaerungen.access?.read?.(gast)).toBe(false);
  });

  it('die Auswahl hat genau die Kennungen des Codes, beschriftet mit dem Standardnamen', () => {
    expect(auswahl('schliesssysteme')).toEqual(start().schliesssysteme.map((s) => ({ label: s.label, value: s.id })));
    expect(auswahl('zutrittsbausteine')).toEqual(start().zutrittsbausteine.map((b) => ({ label: b.title, value: b.id })));
    expect(liste('schliesssysteme').maxRows).toBe(SCHLIESSSYSTEM_KENNUNGEN.length);
    expect(liste('zutrittsbausteine').maxRows).toBe(ZUTRITTSBAUSTEIN_KENNUNGEN.length);
    // Die Reihenfolge steht im Code; Umsortieren im Admin hätte keine Wirkung.
    expect(liste('schliesssysteme').admin?.isSortable).toBe(false);
    expect(liste('zutrittsbausteine').admin?.isSortable).toBe(false);
  });

  it('weist eine doppelte Kennung beim Speichern ab, mit dem Namen in Klartext', () => {
    expect(doppelteKennungen([{ kennung: 'hs' }, { kennung: 'z' }, { kennung: 'hs' }, { kennung: null }, {}])).toEqual(['hs']);
    expect(pruefen('schliesssysteme', [{ kennung: 'hs' }, { kennung: 'hs' }])).toBe(
      'Jedes System darf es nur einmal geben. Doppelt: Hauptschlüsselanlage. Bitte einen der Einträge entfernen.',
    );
    expect(pruefen('zutrittsbausteine', [{ kennung: 'pin' }, { kennung: 'rfid' }, { kennung: 'pin' }])).toMatch(
      /^Jeden Baustein darf es nur einmal geben\. Doppelt: PIN-Code und Tastatur\./,
    );
    expect(pruefen('schliesssysteme', erklaertexteZuPayload(start()).schliesssysteme)).toBe(true);
    expect(pruefen('zutrittsbausteine', [])).toBe(true);
    expect(pruefen('zutrittsbausteine', undefined)).toBe(true);
  });

  it('Feldbeschreibungen in einfachen Worten: jedes Textfeld nennt „leer lassen heißt: der Standardtext gilt“, ohne Gedankenstrich', () => {
    for (const name of ['schliesssysteme', 'zutrittsbausteine']) {
      const textfelder = liste(name).fields.filter((f) => f.type === 'text' || f.type === 'textarea');
      expect(textfelder.length).toBeGreaterThanOrEqual(2);
      for (const f of textfelder) {
        expect(String(f.admin?.description), `${name}.${'name' in f ? f.name : ''}`).toContain('Leer lassen heißt: der Standardtext gilt.');
      }
    }
    const alleTexte = JSON.stringify(Systemerklaerungen, (_k, wert) => (typeof wert === 'function' ? undefined : wert));
    expect(alleTexte).not.toMatch(/[–—]/);
    expect(alleTexte).not.toMatch(/Platzhalter|Demo|Muster/);
  });
});
