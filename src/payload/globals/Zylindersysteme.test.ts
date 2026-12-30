import { ValidationError, type Field, type NamedTab, type TabsField } from 'payload';
import { describe, expect, it } from 'vitest';

import pz88Roh from '../../../content/bks-pz88.json';
import magtecRoh from '../../../content/abus-magtec.json';
import { ladeAbusMagtec } from '../../lib/abus-magtec/laden';
import { ladeBksPz88 } from '../../lib/bks-pz88/laden';
import { heuteInBerlin } from '../../lib/berliner-zeit';
import { zylindersystemeZuPayload } from '../../lib/data/zylindersysteme';
import type { SystemPflege } from '../../lib/zylindersystem/pflege';
import { Zylindersysteme, zylindersystemePflegen } from './Zylindersysteme';

/*
 * Global „Zylindersysteme (PZ 88, Magtec)“ (Paket B28-PZ88-02): Gruppe Shop, nur die Inhaberin speichert,
 * Beträge in Euro wie im übrigen Admin, ein Reiter je System mit genau dessen Regelwerten. Die Prüfungen an den
 * Feldern und vor dem Speichern melden sich im Klartext.
 */

const start = JSON.parse(
  JSON.stringify(zylindersystemeZuPayload({ bksPz88: ladeBksPz88(pz88Roh), abusMagtec: ladeAbusMagtec(magtecRoh) })),
) as Record<'bksPz88' | 'abusMagtec', SystemPflege>;

const reiter = (Zylindersysteme.fields[0] as TabsField).tabs as NamedTab[];

/** Alle Felder eines Reiters mit Namen, Zeilen aufgelöst. */
function felder(liste: Field[]): Field[] {
  return liste.flatMap((f) => ('fields' in f && f.type === 'row' ? felder(f.fields) : [f]));
}
const feldnamen = (tab: NamedTab) => felder(tab.fields).map((f) => ('name' in f ? f.name : f.type));
const feld = (tab: NamedTab, name: string) => felder(tab.fields).find((f) => 'name' in f && f.name === name) as Field & {
  validate: (wert: unknown, optionen?: unknown) => true | string;
};

describe('Global Zylindersysteme: Aufbau', () => {
  it('liegt in der Gruppe Shop; lesen darf das Team, speichern nur die Inhaberin', () => {
    expect(Zylindersysteme.slug).toBe('zylindersysteme');
    expect(Zylindersysteme.label).toBe('Zylindersysteme (PZ 88, Magtec)');
    expect(Zylindersysteme.admin?.group).toBe('Shop');
    const zugriff = (rollen: string[]) => ({ req: { user: { rollen } } }) as never;
    expect(Zylindersysteme.access?.update?.(zugriff(['inhaber']))).toBe(true);
    expect(Zylindersysteme.access?.update?.(zugriff(['mitarbeiter']))).toBe(false);
    expect(Zylindersysteme.access?.read?.(zugriff(['mitarbeiter']))).toBe(true);
    expect(Zylindersysteme.access?.read?.({ req: { user: null } } as never)).toBe(false);
  });

  it('ein Reiter je System mit genau dessen Regelwerten', () => {
    expect(reiter.map((t) => [t.name, t.label])).toEqual([
      ['bksPz88', 'BKS PZ 88'],
      ['abusMagtec', 'ABUS Magtec'],
    ]);
    const regelwerte = [
      'preisstand',
      'doppelzylinder',
      'knaufzylinder',
      'halbzylinder',
      'gefahrenfunktionAufpreis',
      'verlaengerungJeStufeUndSeite',
      'schluesselInklusive',
      'schluesselPreis',
      'schluesselMin',
      'schluesselMax',
    ];
    expect(feldnamen(reiter[0])).toEqual([...regelwerte, 'ausfuehrungen']);
    // ABUS Magtec führt zwei Modelle: Grundpreise 2500 nach denen des 1500, dazu der Freilauf (A-202).
    const magtec = ['magtec2500Doppelzylinder', 'magtec2500Knaufzylinder', 'magtec2500Halbzylinder', 'freilaufAufpreis'];
    expect(feldnamen(reiter[1]).filter((name) => !magtec.includes(name))).toEqual(['preiseBestaetigt', ...regelwerte, 'nachbestellungSchluessel', 'ausfuehrungen']);
    for (const name of magtec) {
      // Nicht als Pflichtfeld in der Datenbank, damit die Migration nur Spalten ergänzt; leer lehnt die eigene Prüfung ab.
      expect(feld(reiter[1], name), name).toMatchObject({ type: 'number', min: 0, admin: { step: 0.01 } });
      expect(feld(reiter[1], name), name).not.toMatchObject({ required: true });
      expect(feld(reiter[1], name).validate(null), name).not.toBe(true);
      expect(feld(reiter[1], name).validate(49.9), name).toBe(true);
    }
    // Schalter „Preise bestätigt“ steht im Bestand auf aus.
    expect(feld(reiter[1], 'preiseBestaetigt')).toMatchObject({ type: 'checkbox', defaultValue: false });
  });

  it('Beträge in Euro wie im übrigen Admin (Zahl mit zwei Nachkommastellen, ab 0)', () => {
    for (const name of ['doppelzylinder', 'knaufzylinder', 'halbzylinder', 'gefahrenfunktionAufpreis', 'verlaengerungJeStufeUndSeite', 'schluesselPreis']) {
      expect(feld(reiter[0], name)).toMatchObject({ type: 'number', min: 0, required: true, admin: { step: 0.01 } });
    }
    expect(feld(reiter[1], 'nachbestellungSchluessel')).toMatchObject({ type: 'number', min: 0, admin: { step: 0.01 } });
  });

  it('die Ausführungen sind fest: nicht sortierbar, höchstens so viele wie im Startbestand, Kennung nur lesbar', () => {
    const pz = feld(reiter[0], 'ausfuehrungen') as unknown as { maxRows: number; admin: { isSortable: boolean }; fields: Field[] };
    expect(pz.maxRows).toBe(4);
    expect(pz.admin.isSortable).toBe(false);
    expect(felder(pz.fields).map((f) => ('name' in f ? f.name : f.type))).toEqual(['kennung', 'bezeichnung', 'angeboten', 'aussenMm', 'innenMm']);
    expect(felder(pz.fields)[0]).toMatchObject({ admin: { readOnly: true } });
    expect((feld(reiter[1], 'ausfuehrungen') as unknown as { maxRows: number }).maxRows).toBe(5);
  });
});

describe('Global Zylindersysteme: Prüfung an den Feldern', () => {
  it('Beträge, Schlüsselzahlen und Preisstand im Klartext', () => {
    expect(feld(reiter[0], 'doppelzylinder').validate(29.9)).toBe(true);
    expect(feld(reiter[0], 'doppelzylinder').validate(-1)).toBe('Negative Preise gibt es nicht. Bitte einen Betrag ab 0 eintragen.');
    expect(feld(reiter[0], 'schluesselMax').validate(5, { siblingData: { schluesselMin: 1 } })).toBe(true);
    expect(feld(reiter[0], 'schluesselMax').validate(5, { siblingData: { schluesselMin: 6 } })).toContain('liegt unter „Schlüssel mindestens“ (6)');
    expect(feld(reiter[0], 'schluesselInklusive').validate(2.5, { siblingData: {} })).toBe('Bitte eine ganze Zahl eintragen.');
    expect(feld(reiter[0], 'preisstand').validate('28.11.2026')).toContain('JJJJ-MM-TT');
  });

  it('Maße je Zeile und die Liste als Ganzes', () => {
    const liste = feld(reiter[0], 'ausfuehrungen') as unknown as { fields: Field[]; validate: (wert: unknown) => true | string };
    const zeile = (name: string) => felder(liste.fields).find((f) => 'name' in f && f.name === name) as unknown as {
      validate: (wert: unknown, optionen?: unknown) => true | string;
    };
    expect(zeile('aussenMm').validate('27, 31, 35')).toBe(true);
    expect(zeile('aussenMm').validate('35, 31')).toBe('Bitte die Maße aufsteigend eintragen: 31 mm steht hinter 35 mm.');
    expect(zeile('innenMm').validate('31', { siblingData: { kennung: 'halb' } })).toContain('Bitte das Feld Innenmaße leer lassen.');
    expect(zeile('innenMm').validate('', { siblingData: { kennung: 'knauf' } })).toContain('mindestens ein Maß');
    expect(zeile('kennung').validate('doppel-freilauf')).toContain('gibt es bei BKS PZ 88 nicht');
    expect(liste.validate(start.bksPz88.ausfuehrungen)).toBe(true);
    expect(liste.validate(start.bksPz88.ausfuehrungen!.map((z) => ({ ...z, angeboten: false })))).toContain('Mindestens eine Ausführung muss angeboten sein');
  });
});

describe('Global Zylindersysteme: vor dem Speichern', () => {
  const speichern = (data: Record<string, unknown>, originalDoc: Record<string, unknown> = start) =>
    zylindersystemePflegen({ data: JSON.parse(JSON.stringify(data)), originalDoc, req: {} } as never) as Record<string, SystemPflege>;

  function meldungen(data: Record<string, unknown>): string[] {
    try {
      speichern(data);
    } catch (fehler) {
      expect(fehler).toBeInstanceOf(ValidationError);
      return (fehler as ValidationError).data.errors.map((e) => `${e.path}: ${e.message}`);
    }
    throw new Error('Keine Ablehnung');
  }

  it('übernimmt den Startwert unverändert (Seed)', () => {
    expect(speichern(start, {})).toEqual(start);
  });

  it('setzt nach einer Preisänderung den Preisstand auf heute und die Bezeichnung aus dem Startbestand', () => {
    const zeilen = start.bksPz88.ausfuehrungen!.map((z) => ({ ...z, bezeichnung: 'geändert' }));
    const neu = speichern({ bksPz88: { ...start.bksPz88, doppelzylinder: 31.9, ausfuehrungen: zeilen } });
    expect(neu.bksPz88.preisstand).toBe(heuteInBerlin());
    expect(neu.bksPz88.doppelzylinder).toBe(31.9);
    expect(neu.bksPz88.ausfuehrungen).toEqual(start.bksPz88.ausfuehrungen);
    // Nur das geänderte System wird angefasst.
    expect(neu.abusMagtec).toBeUndefined();
  });

  it('ergänzt eine Teiländerung um die gespeicherten Werte', () => {
    const neu = speichern({ abusMagtec: { preiseBestaetigt: true } });
    expect(neu.abusMagtec).toEqual({ ...start.abusMagtec, preiseBestaetigt: true });
  });

  it('lehnt ungültige Werte mit Meldung am Feld ab', () => {
    expect(meldungen({ bksPz88: { ...start.bksPz88, halbzylinder: -5, schluesselMin: 9, schluesselMax: 3 } })).toEqual([
      'bksPz88.halbzylinder: Negative Preise gibt es nicht. Bitte einen Betrag ab 0 eintragen.',
      'bksPz88.schluesselMax: „Schlüssel höchstens“ (3) liegt unter „Schlüssel mindestens“ (9). Bitte die Höchstzahl erhöhen oder die Mindestzahl senken.',
    ]);
    const zeilen = start.abusMagtec.ausfuehrungen!.map((z, i) => (i === 3 ? { ...z, aussenMm: '30, 30, 35' } : z));
    expect(meldungen({ abusMagtec: { ausfuehrungen: zeilen } })).toEqual([
      'abusMagtec.ausfuehrungen.3.aussenMm: 30 mm steht doppelt in der Liste. Bitte jedes Maß nur einmal eintragen.',
    ]);
  });
});
