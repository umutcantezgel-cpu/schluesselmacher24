import { describe, expect, it } from 'vitest';

import pz88Roh from '../../../content/bks-pz88.json';
import magtecRoh from '../../../content/abus-magtec.json';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import magtecRaster from '@/lib/abus-magtec/preisraster-2026-12-30.fixture.json';
import { variantenKennung as pz88Kennung } from '@/lib/bks-pz88/kern';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import pz88Liste from '@/lib/bks-pz88/preisliste-2026-11-28.fixture.json';
import { fuerModell, istAngeboten, preisAufstellung, stueckpreisCents } from '@/lib/zylindersystem/kern';
import { pflegeZuSystem, systemZuPflege, type SystemPflege } from '@/lib/zylindersystem/pflege';

import { abusMagtecAusGlobal, bksPz88AusGlobal, zylindersystemPruefen, zylindersystemeZuPayload } from './zylindersysteme';

/*
 * Global „Zylindersysteme (PZ 88, Magtec)“ ↔ Daten (Paket B28-PZ88-02): Der Startwert des Globals ist exakt der
 * Inhalt von content/bks-pz88.json und content/abus-magtec.json; über das Global gelesen rechnet der Fachkern
 * alle angebotenen PZ-88-Prüfwerte und jede Zeile der Magtec-Tabelle unverändert. Änderungen im Global ändern genau die
 * gepflegten Werte; die Speicherprüfung meldet Fehler im Klartext am Feld.
 */

const pz88 = ladeBksPz88(pz88Roh);
const magtec = ladeAbusMagtec(magtecRoh);
const start = zylindersystemeZuPayload({ bksPz88: pz88, abusMagtec: magtec });

/** Wie Payload das Global zurückgibt: dieselben Werte, als JSON (Beträge als Zahl in Euro). */
const gespeichert = <T>(wert: T): T => JSON.parse(JSON.stringify(wert)) as T;

/** Startwert mit Änderungen an einem System. */
function geaendert(block: SystemPflege, aenderung: Partial<SystemPflege>): SystemPflege {
  return { ...gespeichert(block), ...aenderung };
}

/** Zeilen der Ausführungen mit Änderung an einer Kennung. */
function mitZeile(block: SystemPflege, kennung: string, aenderung: Record<string, unknown>): SystemPflege {
  return { ...gespeichert(block), ausfuehrungen: block.ausfuehrungen!.map((z) => (z.kennung === kennung ? { ...z, ...aenderung } : z)) };
}

describe('Startwert des Globals = Inhalt der JSON-Dateien', () => {
  it('BKS PZ 88: Beträge in Euro, Schlüsselregeln, alle vier Ausführungen angeboten mit den Maßen der Datei', () => {
    expect(start.bksPz88).toEqual({
      preisstand: '2026-12-21',
      doppelzylinder: 29.9,
      knaufzylinder: 44.9,
      halbzylinder: 19.9,
      gefahrenfunktionAufpreis: 5,
      verlaengerungJeStufeUndSeite: 3,
      schluesselInklusive: 3,
      schluesselPreis: 7.9,
      schluesselMin: 1,
      schluesselMax: 50,
      ausfuehrungen: pz88Roh.ausfuehrungen.map((a) => ({
        kennung: a.id,
        bezeichnung: `${a.label}, ${a.funktionLabel} (BKS-Servicetyp ${a.servicetyp})`,
        angeboten: true,
        aussenMm: a.aussenMm.join(', '),
        ...('innenMm' in a && a.innenMm ? { innenMm: a.innenMm.join(', ') } : {}),
      })),
    });
    // Kein Schalter „Preise bestätigt“ und kein Nachbestellpreis bei PZ 88.
    expect(start.bksPz88).not.toHaveProperty('preiseBestaetigt');
    expect(start.bksPz88).not.toHaveProperty('nachbestellungSchluessel');
  });

  it('ABUS Magtec: mit Schalter „Preise bestätigt“ (aus bis zur Bestätigung, A-202), Freilauf, Modell 2500 und Einzelschlüssel bei Nachbestellung', () => {
    expect(start.abusMagtec).toMatchObject({
      preiseBestaetigt: false,
      preisstand: '2026-12-30',
      doppelzylinder: 44.9,
      knaufzylinder: 49.9,
      halbzylinder: 34.9,
      gefahrenfunktionAufpreis: 4.9,
      freilaufAufpreis: 7.9,
      magtec2500Doppelzylinder: 49.9,
      magtec2500Knaufzylinder: 54.9,
      magtec2500Halbzylinder: 39.9,
      verlaengerungJeStufeUndSeite: 3.9,
      schluesselInklusive: 3,
      schluesselPreis: 8.9,
      schluesselMin: 3,
      schluesselMax: 50,
      nachbestellungSchluessel: 29.9,
    });
    expect(start.abusMagtec.ausfuehrungen).toEqual([
      { kennung: 'doppel-standard', bezeichnung: 'Doppelzylinder, Standard (DZ)', angeboten: true, aussenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70', innenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70' },
      { kennung: 'doppel-ng', bezeichnung: 'Doppelzylinder, Mit Not- und Gefahrenfunktion (DZNG)', angeboten: true, aussenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70', innenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70' },
      { kennung: 'doppel-freilauf', bezeichnung: 'Doppelzylinder, Mit Freilaufkupplung (DZFL)', angeboten: true, aussenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70', innenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70' },
      { kennung: 'knauf', bezeichnung: 'Knaufzylinder, Standard (KZ)', angeboten: true, aussenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70', innenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70' },
      { kennung: 'halb', bezeichnung: 'Halbzylinder, Standard (HZ)', angeboten: true, aussenMm: '30, 35, 40, 45, 50, 55, 60, 65, 70' },
    ]);
  });

  it('über das Global gelesen sind beide Systeme exakt die geprüften Daten der Dateien', () => {
    expect(bksPz88AusGlobal(gespeichert(start))).toEqual(pz88);
    expect(abusMagtecAusGlobal(gespeichert(start))).toEqual(magtec);
    // Rohdaten ohne Profil, Zusatzfelder der Datei (Quelle) fallen beim Laden weg.
    expect(ladeBksPz88(pflegeZuSystem(pz88, systemZuPflege(pz88)))).toEqual(pz88);
  });

  it('leeres Global (frische Datenbank ohne Seed): es gilt der Startbestand', () => {
    expect(bksPz88AusGlobal(null)).toEqual(pz88);
    expect(bksPz88AusGlobal({ bksPz88: { ausfuehrungen: [] } })).toEqual(pz88);
    expect(abusMagtecAusGlobal({})).toEqual(magtec);
  });

  it('der Startwert besteht die Speicherprüfung', () => {
    expect(zylindersystemPruefen('bksPz88', gespeichert(start.bksPz88))).toEqual([]);
    expect(zylindersystemPruefen('abusMagtec', gespeichert(start.abusMagtec))).toEqual([]);
  });
});

describe('Preise über das Global: dieselben Prüfwerte wie aus der Datei', () => {
  const daten = bksPz88AusGlobal(gespeichert(start));
  const varianten = (pz88Liste as { varianten: Array<{ id: string; servicetyp: number; aussenMm: number; innenMm: number | null; preisCents: number }> }).varianten;

  it('BKS PZ 88: alle 288 Prüfwerte mit Gefahrenfunktion, Knauf und Halb mit dem Startwert, keine Variante darüber hinaus', () => {
    // Servicetyp 8890 ohne Gefahrenfunktion ist mit REQ-23 entfallen (144 der 432 Werte).
    const angebotene = varianten.filter((v) => v.servicetyp !== 8890);
    expect(angebotene).toHaveLength(288);
    for (const v of angebotene) {
      const a = daten.ausfuehrungen.find((x) => x.servicetyp === v.servicetyp)!;
      const innenMm = v.innenMm ?? undefined;
      expect(istAngeboten(a, v.aussenMm, innenMm), v.id).toBe(true);
      expect(pz88Kennung(a, v.aussenMm, innenMm)).toBe(v.id);
      expect(stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm: v.aussenMm, innenMm }), v.id).toBe(v.preisCents);
    }
    const angeboten = daten.ausfuehrungen.flatMap((a) =>
      a.aussenMm.flatMap((aussen) => (a.innenMm ? a.innenMm.map((innen) => pz88Kennung(a, aussen, innen)) : [pz88Kennung(a, aussen)])),
    );
    expect(new Set(angeboten)).toEqual(new Set(angebotene.map((v) => v.id)));
  });

  it('ABUS Magtec: jede Zeile der Preistabelle für beide Modelle mit dem Startwert', () => {
    const m = abusMagtecAusGlobal(gespeichert(start));
    const ids = { doppelzylinder: ['doppel-standard', 'doppel-ng', 'doppel-freilauf'], knaufzylinder: ['knauf'], halbzylinder: ['halb'] };
    for (const [modell, bauform, aussenMm, innen, ...preise] of magtecRaster.zeilen as Array<[string, keyof typeof ids, number, number, ...Array<number | null>]>) {
      const innenMm = bauform === 'halbzylinder' ? undefined : innen;
      ids[bauform].forEach((ausfuehrung, i) => {
        expect(stueckpreisCents(fuerModell(m, modell), { ausfuehrung, aussenMm, innenMm }), `${modell} ${ausfuehrung} ${aussenMm}/${innen}`).toBe(preise[i]);
      });
    }
  });
});

describe('Änderungen im Global', () => {
  it('ein geänderter Grundpreis ändert genau diesen Wert; die Aufstellung rechnet neu', () => {
    const neu = bksPz88AusGlobal({ bksPz88: geaendert(start.bksPz88, { doppelzylinder: 31.9, schluesselPreis: 15.5 }) });
    expect(neu.regeln).toEqual({ ...pz88.regeln, doppelzylinderCents: 3190, schluesselCents: 1550 });
    expect(neu.ausfuehrungen).toEqual(pz88.ausfuehrungen);
    const bestellung = {
      weg: 'sperr' as const,
      gruppen: [{ uid: 'g', name: 'Haus', schluessel: 8, zylinder: [{ uid: 'z', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31, menge: 2 }] }],
    };
    expect(preisAufstellung(pz88, bestellung).summeCents).toBe(2 * 3490 + 2 * 790);
    expect(preisAufstellung(neu, bestellung).summeCents).toBe(2 * 3690 + 2 * 1550);
  });

  it('Magtec: Schalter, Nachbestellpreis, Freilauf und die Grundpreise des Modells 2500 kommen aus dem Global', () => {
    const neu = abusMagtecAusGlobal({
      abusMagtec: geaendert(start.abusMagtec, { preiseBestaetigt: true, nachbestellungSchluessel: 31.5, freilaufAufpreis: 8.5, magtec2500Knaufzylinder: 56 }),
    });
    expect(neu.preiseBestaetigt).toBe(true);
    expect(neu.nachbestellungSchluesselCents).toBe(3150);
    expect(neu.regeln).toEqual({ ...magtec.regeln, freilaufAufpreisCents: 850 });
    expect(neu.modelle.map((m) => m.regeln)).toEqual([magtec.modelle[0].regeln, { ...magtec.modelle[1].regeln, knaufzylinderCents: 5600 }]);
  });

  it('Magtec: Die Grundpreise des Modells 1500 folgen den Grundpreisen im Global, das Modell 2500 bleibt', () => {
    const neu = abusMagtecAusGlobal({ abusMagtec: geaendert(start.abusMagtec, { doppelzylinder: 46 }) });
    const preis = (modell: string) => stueckpreisCents(fuerModell(neu, modell), { ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30 });
    expect([preis('magtec-1500'), preis('magtec-2500')]).toEqual([4600, 4990]);
  });

  it('Magtec: Ein Global von vor A-202 (ohne Freilauf, ohne Modell 2500) rechnet bis zum Abgleich mit den Startwerten dafür', () => {
    const alt = geaendert(start.abusMagtec, {
      doppelzylinder: 49.9,
      freilaufAufpreis: null,
      magtec2500Doppelzylinder: null,
      ausfuehrungen: start.abusMagtec.ausfuehrungen!.filter((z) => z.kennung !== 'doppel-freilauf'),
    });
    const neu = abusMagtecAusGlobal({ abusMagtec: alt });
    expect(neu.regeln).toMatchObject({ doppelzylinderCents: 4990, freilaufAufpreisCents: 790 });
    expect(neu.modelle[1].regeln.doppelzylinderCents).toBe(4990);
    expect(neu.ausfuehrungen.map((a) => a.id)).not.toContain('doppel-freilauf');
  });

  it('eine Ausführung ohne Haken „angeboten“ fällt weg; geänderte Maße gelten', () => {
    let block = mitZeile(start.bksPz88, 'doppel-gf-einseitig', { angeboten: false });
    block = mitZeile(block, 'halb', { aussenMm: '27, 31, 35, 40' });
    const neu = bksPz88AusGlobal({ bksPz88: block });
    expect(neu.ausfuehrungen.map((a) => a.id)).toEqual(['doppel-gf-beidseitig', 'knauf', 'halb']);
    expect(neu.ausfuehrungen.find((a) => a.id === 'halb')?.aussenMm).toEqual([27, 31, 35, 40]);
    expect(stueckpreisCents(neu, { ausfuehrung: 'halb', aussenMm: 45 })).toBeNull();
    expect(stueckpreisCents(neu, { ausfuehrung: 'doppel-gf-einseitig', aussenMm: 27, innenMm: 31 })).toBeNull();
    // Texte, Servicetypen und Stufenrechnung bleiben aus der Datei.
    expect(neu.hinweise).toEqual(pz88.hinweise);
    expect(neu.regeln.grundMm).toBe(pz88.regeln.grundMm);
  });

  it('Zubehör und Vorhängeschlösser kommen auch mit Datenbank aus der Datei (REQ-31, A-202)', () => {
    const neu = abusMagtecAusGlobal({ abusMagtec: mitZeile(start.abusMagtec, 'doppel-ng', { aussenMm: '30, 35, 40' }) });
    expect(neu.zubehoer).toEqual(magtecRoh.zubehoer);
    expect(neu.schloesser.map((s) => s.id)).toEqual(['86ti45', '480ti45']);
    expect(bksPz88AusGlobal({ bksPz88: gespeichert(start.bksPz88) })).toMatchObject({ kurzmassMm: 27, zubehoer: pz88Roh.zubehoer });
  });

  it('eine alte Zeile „doppel-standard“ im Global bringt die entfallene Ausführung nicht zurück (REQ-23)', () => {
    const alt = { ...gespeichert(start.bksPz88), ausfuehrungen: [{ kennung: 'doppel-standard', angeboten: true, aussenMm: '27, 31', innenMm: '27, 31' }, ...start.bksPz88.ausfuehrungen!] };
    expect(bksPz88AusGlobal({ bksPz88: alt })).toEqual(pz88);
  });
});

describe('Speicherprüfung im Klartext', () => {
  const meldungen = (name: 'bksPz88' | 'abusMagtec', block: SystemPflege) => zylindersystemPruefen(name, block);

  it('keine negativen Preise', () => {
    expect(meldungen('bksPz88', geaendert(start.bksPz88, { doppelzylinder: -1 }))).toEqual([
      { feld: 'doppelzylinder', meldung: 'Negative Preise gibt es nicht. Bitte einen Betrag ab 0 eintragen.' },
    ]);
    expect(meldungen('abusMagtec', geaendert(start.abusMagtec, { nachbestellungSchluessel: -2.5 }))).toEqual([
      { feld: 'nachbestellungSchluessel', meldung: 'Negative Preise gibt es nicht. Bitte einen Betrag ab 0 eintragen.' },
    ]);
  });

  it('Maßlisten aufsteigend, ohne Dubletten, passend zu den Preisstufen', () => {
    expect(meldungen('bksPz88', mitZeile(start.bksPz88, 'knauf', { aussenMm: '27, 35, 31' }))).toEqual([
      { feld: 'ausfuehrungen.2.aussenMm', meldung: 'Bitte die Maße aufsteigend eintragen: 31 mm steht hinter 35 mm.' },
    ]);
    expect(meldungen('bksPz88', mitZeile(start.bksPz88, 'knauf', { innenMm: '27, 31, 31, 35' }))).toEqual([
      { feld: 'ausfuehrungen.2.innenMm', meldung: '31 mm steht doppelt in der Liste. Bitte jedes Maß nur einmal eintragen.' },
    ]);
    expect(meldungen('abusMagtec', mitZeile(start.abusMagtec, 'doppel-standard', { aussenMm: '30, 35, 37' }))).toEqual([
      {
        feld: 'ausfuehrungen.0.aussenMm',
        meldung: '37 mm passt nicht in die Preisstufen: Ab 35 mm sind nur Maße im 5-mm-Raster möglich (35, 40, 45 …).',
      },
    ]);
  });

  it('Halbzylinder ohne Innenmaße, alle anderen mit', () => {
    expect(meldungen('bksPz88', mitZeile(start.bksPz88, 'halb', { innenMm: '31' }))).toEqual([
      { feld: 'ausfuehrungen.3.innenMm', meldung: '„Halbzylinder, Standard“ hat nur ein Maß (die Schlüsselseite). Bitte das Feld Innenmaße leer lassen.' },
    ]);
    expect(meldungen('bksPz88', mitZeile(start.bksPz88, 'knauf', { innenMm: '' }))[0]).toMatchObject({ feld: 'ausfuehrungen.2.innenMm' });
  });

  it('Schlüssel mindestens ≤ höchstens', () => {
    expect(meldungen('bksPz88', geaendert(start.bksPz88, { schluesselMin: 6, schluesselMax: 5 }))).toEqual([
      { feld: 'schluesselMax', meldung: '„Schlüssel höchstens“ (5) liegt unter „Schlüssel mindestens“ (6). Bitte die Höchstzahl erhöhen oder die Mindestzahl senken.' },
    ]);
    expect(meldungen('bksPz88', geaendert(start.bksPz88, { schluesselMin: 0 }))).toEqual([
      { feld: 'schluesselMin', meldung: 'Bitte eine Zahl von 1 bis 100 eintragen.' },
    ]);
  });

  it('mindestens eine Ausführung angeboten', () => {
    const keine = { ...gespeichert(start.abusMagtec), ausfuehrungen: start.abusMagtec.ausfuehrungen!.map((z) => ({ ...z, angeboten: false })) };
    expect(meldungen('abusMagtec', keine)).toEqual([
      { feld: 'ausfuehrungen', meldung: 'Mindestens eine Ausführung muss angeboten sein. Bitte bei mindestens einer Ausführung den Haken „Angeboten“ setzen.' },
    ]);
  });

  it('keine Ausführung hinzugefügt, gelöscht oder doppelt', () => {
    const zeilen = gespeichert(start.bksPz88.ausfuehrungen!);
    expect(meldungen('bksPz88', { ...gespeichert(start.bksPz88), ausfuehrungen: [...zeilen, { kennung: 'doppel-freilauf', angeboten: true, aussenMm: '30' }] })).toEqual([
      {
        feld: 'ausfuehrungen.4.kennung',
        meldung: 'Die Ausführung „doppel-freilauf“ gibt es bei BKS PZ 88 nicht. Neue Ausführungen legt der Entwickler an; bitte diese Zeile entfernen.',
      },
    ]);
    expect(meldungen('bksPz88', { ...gespeichert(start.bksPz88), ausfuehrungen: zeilen.slice(1) })[0]).toEqual({
      feld: 'ausfuehrungen',
      meldung:
        'Die Ausführung „Doppelzylinder, Beidseitige Gefahrenfunktion (BKS-Servicetyp 8893)“ fehlt. Bitte Ausführungen nicht löschen, sondern den Haken „Angeboten“ entfernen; laden Sie die Seite dazu ohne Speichern neu.',
    });
    expect(meldungen('bksPz88', { ...gespeichert(start.bksPz88), ausfuehrungen: [...zeilen, zeilen[0]] })[0]).toEqual({
      feld: 'ausfuehrungen',
      meldung: 'Die Ausführung „Doppelzylinder, Beidseitige Gefahrenfunktion (BKS-Servicetyp 8893)“ steht doppelt. Bitte die zweite Zeile entfernen.',
    });
  });

  it('Blocker REQ-23: verbotene kurze Maße lassen sich nicht speichern', () => {
    const [beidseitig] = meldungen('bksPz88', mitZeile(start.bksPz88, 'doppel-gf-beidseitig', { aussenMm: '27, 31, 35' }));
    expect(beidseitig.meldung).toContain('Beidseitige Gefahrenfunktion ist mit 27 mm technisch nicht möglich.');
    const [einseitig] = meldungen('bksPz88', mitZeile(start.bksPz88, 'doppel-gf-einseitig', { aussenMm: '27, 31' }));
    expect(einseitig.meldung).toContain('dort außen als einziges Maß');
  });

  it('fehlende Werte werden nie still zu 0', () => {
    const ohne = geaendert(start.bksPz88, { halbzylinder: null });
    expect(meldungen('bksPz88', ohne)).toEqual([{ feld: 'halbzylinder', meldung: 'Bitte einen Betrag eintragen.' }]);
    expect(() => bksPz88AusGlobal({ bksPz88: ohne })).toThrow(/Daten zu BKS PZ 88 unvollständig/);
  });
});
