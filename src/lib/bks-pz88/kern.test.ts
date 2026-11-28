import { describe, expect, it } from 'vitest';

import roh from '../../../content/bks-pz88.json';
import { formatCents } from '@/lib/format';

import {
  PZ88_GRENZEN,
  aufstellungZeilen,
  bereinigteBestellung,
  bestellDetails,
  bestellungProblem,
  bestellungsProbleme,
  mitAusfuehrung,
  neuerZylinder,
  preisAufstellung,
  stueckpreisCents,
  zylinderProblem,
} from './kern';
import { ladeBksPz88 } from './laden';
import type { Pz88Bestellung, Pz88EinzelZylinder, Pz88Gruppe, Pz88Zylinder } from './typen';

/* Fachkern BKS PZ 88 (Paket B28-PZ88-01): Prüfung, Schlüsselrechnung, Grenzen und Aufstellung. */

const daten = ladeBksPz88(roh);
const r = daten.regeln;

const doppel = (teil: Partial<Pz88Zylinder> = {}): Pz88Zylinder => ({
  uid: 'z1',
  ausfuehrung: 'doppel-standard',
  aussenMm: 31,
  innenMm: 31,
  menge: 1,
  ...teil,
});
const einzel = (teil: Partial<Pz88EinzelZylinder> = {}): Pz88EinzelZylinder => ({ ...doppel(), schluessel: 3, ...teil });
const gruppe = (teil: Partial<Pz88Gruppe> = {}): Pz88Gruppe => ({ uid: 'g1', name: 'Haus', schluessel: 3, zylinder: [doppel()], ...teil });
const sperr = (...gruppen: Pz88Gruppe[]): Pz88Bestellung => ({ weg: 'sperr', gruppen });

describe('Preisbeispiele des Briefings', () => {
  it.each([
    ['Doppelzylinder 31/31', { ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31 }, 2990],
    ['Doppelzylinder 45/45', { ausfuehrung: 'doppel-standard', aussenMm: 45, innenMm: 45 }, 4790],
    ['Doppelzylinder 45/45 mit Gefahrenfunktion', { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 45, innenMm: 45 }, 5290],
    ['Knaufzylinder 45/45', { ausfuehrung: 'knauf', aussenMm: 45, innenMm: 45 }, 6290],
    ['Halbzylinder 31', { ausfuehrung: 'halb', aussenMm: 31 }, 1990],
  ])('%s', (_name, z, cents) => {
    expect(stueckpreisCents(daten, z)).toBe(cents);
  });
});

describe('Ungültige Kombinationen sind nicht bestellbar', () => {
  it('8892 nur mit 27 mm außen', () => {
    const z = doppel({ ausfuehrung: 'doppel-gf-einseitig', aussenMm: 31, innenMm: 35 });
    expect(stueckpreisCents(daten, z)).toBeNull();
    expect(zylinderProblem(daten, z)).toBe(
      'Das Außenmaß 31 mm gibt es bei „Doppelzylinder, Einseitige Gefahrenfunktion außen“ nicht. Möglich: 27 mm.',
    );
    expect(zylinderProblem(daten, { ...z, aussenMm: 27 })).toBeNull();
    // Innen kein 27 mm bei 8892.
    expect(zylinderProblem(daten, { ...z, aussenMm: 27, innenMm: 27 })).toContain('Das Innenmaß 27 mm');
  });

  it('8893 ohne 27 mm', () => {
    const aussen = doppel({ ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 27, innenMm: 31 });
    const innen = doppel({ ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 27 });
    expect(stueckpreisCents(daten, aussen)).toBeNull();
    expect(stueckpreisCents(daten, innen)).toBeNull();
    expect(zylinderProblem(daten, aussen)).toContain('Möglich: 31 bis 80 mm');
    expect(zylinderProblem(daten, innen)).toContain('Das Innenmaß 27 mm');
  });

  it('Halbzylinder nur mit einem Maß', () => {
    const z = doppel({ ausfuehrung: 'halb', aussenMm: 31, innenMm: 31 });
    expect(stueckpreisCents(daten, z)).toBeNull();
    expect(zylinderProblem(daten, z)).toContain('Ein Halbzylinder hat nur ein Maß');
  });

  it('Doppel- und Knaufzylinder brauchen das Innenmaß', () => {
    expect(zylinderProblem(daten, doppel({ innenMm: undefined }))).toContain('fehlt das Innenmaß');
    expect(zylinderProblem(daten, doppel({ ausfuehrung: 'knauf', innenMm: undefined }))).toContain('fehlt das Innenmaß');
  });

  it('kein Maß außerhalb der Liste, keine erfundene Ausführung, kein Freilauf', () => {
    expect(stueckpreisCents(daten, doppel({ aussenMm: 33 }))).toBeNull();
    expect(stueckpreisCents(daten, doppel({ aussenMm: 85 }))).toBeNull();
    expect(stueckpreisCents(daten, doppel({ ausfuehrung: 'doppel-freilauf' }))).toBeNull();
    expect(zylinderProblem(daten, doppel({ ausfuehrung: 'doppel-freilauf' }))).toContain('gibt es bei BKS PZ 88 nicht');
  });

  it('Stückzahl ab 1 und ganzzahlig', () => {
    expect(zylinderProblem(daten, doppel({ menge: 0 }))).toContain('Stückzahl');
    expect(zylinderProblem(daten, doppel({ menge: 1.5 }))).toContain('Stückzahl');
  });

  it('0 oder 51 Schlüssel sind nicht bestellbar, 1 und 50 schon', () => {
    for (const schluessel of [0, 51, 2.5]) {
      expect(bestellungProblem(daten, { weg: 'einzel', zylinder: [einzel({ schluessel })] })).toContain('zwischen 1 und 50 Schlüssel');
      expect(bestellungProblem(daten, sperr(gruppe({ schluessel })))).toContain('zwischen 1 und 50 Schlüssel');
    }
    for (const schluessel of [1, 50]) {
      expect(bestellungProblem(daten, { weg: 'einzel', zylinder: [einzel({ schluessel })] })).toBeNull();
      expect(bestellungProblem(daten, sperr(gruppe({ schluessel })))).toBeNull();
    }
  });

  it('31 Zylinder in einer Gruppe: Verweis auf die Anfrage für Schließanlagen', () => {
    const ok = sperr(gruppe({ zylinder: [doppel({ menge: 30 })] }));
    expect(bestellungProblem(daten, ok)).toBeNull();
    const zuViel = sperr(gruppe({ zylinder: [doppel({ menge: 30 }), doppel({ uid: 'z2', menge: 1 })] }));
    expect(bestellungProblem(daten, zuViel)).toContain(`Höchstens ${PZ88_GRENZEN.zylinderJeGruppe} Zylinder je Schließgruppe`);
    expect(bestellungProblem(daten, zuViel)).toContain('Anfrage für Schließanlagen');
  });

  it('11 Gruppen sind zu viele, 10 gehen', () => {
    const gruppen = (n: number) => Array.from({ length: n }, (_, i) => gruppe({ uid: `g${i}`, name: `Gruppe ${i + 1}` }));
    expect(bestellungProblem(daten, sperr(...gruppen(10)))).toBeNull();
    expect(bestellungProblem(daten, sperr(...gruppen(11)))).toContain(`höchstens ${PZ88_GRENZEN.gruppen} Schließgruppen`);
  });

  it('Einzelschließung: höchstens 30 Zylinder je Position', () => {
    expect(bestellungProblem(daten, { weg: 'einzel', zylinder: [einzel({ menge: 30 })] })).toBeNull();
    expect(bestellungProblem(daten, { weg: 'einzel', zylinder: [einzel({ menge: 30 }), einzel({ uid: 'z2' })] })).toContain(
      `höchstens ${PZ88_GRENZEN.einzelZylinder} Zylinder`,
    );
  });

  it('leere Bestellung und leere Gruppe', () => {
    expect(bestellungProblem(daten, { weg: 'einzel', zylinder: [] })).toContain('mindestens einen Zylinder');
    expect(bestellungProblem(daten, sperr())).toContain('mindestens eine Schließgruppe');
    expect(bestellungProblem(daten, sperr(gruppe({ zylinder: [] })))).toContain('Haus: Bitte fügen Sie mindestens einen Zylinder hinzu.');
  });

  it('nennt jede Stelle mit Zylinder und Gruppe', () => {
    const probleme = bestellungsProbleme(
      daten,
      sperr(gruppe({ zylinder: [doppel({ tuer: 'Haustür', ausfuehrung: 'halb', innenMm: 31 })] }), gruppe({ uid: 'g2', name: '', schluessel: 0 })),
    );
    expect(probleme[0]).toMatch(/^Haus, Haustür: Ein Halbzylinder/);
    expect(probleme[1]).toMatch(/^Schließgruppe 2: Bitte wählen Sie zwischen 1 und 50 Schlüssel/);
  });
});

describe('Schlüsselrechnung', () => {
  it('Sperrschließung: Gruppe mit 2 × Doppel 30er-Bereich und 5 Schlüsseln = 2 × Stückpreis + 2 × 14,90 €', () => {
    const a = preisAufstellung(daten, sperr(gruppe({ schluessel: 5, zylinder: [doppel({ menge: 2 })] })));
    const stueck = stueckpreisCents(daten, doppel())!;
    expect(a.summeCents).toBe(2 * stueck + 2 * r.schluesselCents);
    expect(a.summeCents).toBe(2 * 2990 + 2 * 1490);
    expect(a.schluesselGesamt).toBe(5);
    expect(a.schluesselEnthalten).toBe(3);
    expect(a.schluesselZusaetzlich).toBe(2);
  });

  it('Sperrschließung: Schlüssel einmal je Gruppe, auch über verschiedene Zylinder', () => {
    const a = preisAufstellung(
      daten,
      sperr(
        gruppe({ schluessel: 4, zylinder: [doppel({ menge: 2 }), doppel({ uid: 'z2', ausfuehrung: 'halb', aussenMm: 31, innenMm: undefined })] }),
        gruppe({ uid: 'g2', name: 'Gartenhaus', schluessel: 3, zylinder: [doppel({ uid: 'z3' })] }),
      ),
    );
    expect(a.bloecke.map((b) => b.schluessel.zusaetzlich)).toEqual([1, 0]);
    expect(a.schluesselGesamt).toBe(7);
    expect(a.summeCents).toBe(2 * 2990 + 1990 + 1490 + 2990);
  });

  it('Einzelschließung: Schlüssel je Zylinder, jeder Zylinder eine eigene Schließung', () => {
    const a = preisAufstellung(daten, { weg: 'einzel', zylinder: [einzel({ menge: 2, schluessel: 5 }), einzel({ uid: 'z2', schluessel: 1 })] });
    expect(a.bloecke[0].schluessel).toMatchObject({ jeSchliessung: 5, schliessungen: 2, gesamt: 10, enthalten: 6, zusaetzlich: 4 });
    expect(a.bloecke[1].schluessel).toMatchObject({ gesamt: 1, enthalten: 1, zusaetzlich: 0 });
    expect(a.summeCents).toBe(2 * 2990 + 4 * 1490 + 2990);
  });

  it('ein bis drei Schlüssel kosten dasselbe', () => {
    const preis = (schluessel: number) => preisAufstellung(daten, sperr(gruppe({ schluessel }))).summeCents;
    expect(preis(1)).toBe(preis(3));
    expect(preis(4)).toBe(preis(3) + r.schluesselCents);
  });
});

describe('Aufstellung und festgeschriebene Angaben', () => {
  const bestellung = sperr(
    gruppe({
      name: ' Haus ',
      schluessel: 5,
      zylinder: [
        doppel({ tuer: 'Haustür', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 45, innenMm: 45 }),
        doppel({ uid: 'z2', tuer: '  ', ausfuehrung: 'halb', aussenMm: 31, innenMm: undefined, menge: 2 }),
      ],
    }),
    gruppe({ uid: 'g2', name: 'Gartenhaus', zylinder: [doppel({ uid: 'z3', ausfuehrung: 'knauf', aussenMm: 31, innenMm: 45 })] }),
  );

  it('enthält je Zylinder Ausführung, Servicetyp, Maße, Menge und Stückpreis, je Gruppe die Schlüssel', () => {
    const details = bestellDetails(daten, bereinigteBestellung(bestellung));
    expect(details).toContain('Sperrschließung: 2 getrennte Schließgruppen');
    expect(details).toContain('Messing vernickelt, ohne Sicherungskarte');
    expect(details).toContain(
      `Haus · Haustür: 1 × Doppelzylinder, Beidseitige Gefahrenfunktion · BKS-Servicetyp 8893 · außen 45 mm / innen 45 mm · je ${formatCents(5290)}`,
    );
    expect(details).toContain(`Haus · Zylinder 2: 2 × Halbzylinder, Standard · BKS-Servicetyp 8891 · 31 mm (Schlüsselseite) · je ${formatCents(1990)}`);
    expect(details).toContain('Gartenhaus · Zylinder 1: 1 × Knaufzylinder, Einseitige Gefahrenfunktion inklusive · BKS-Servicetyp 8896');
    expect(details).toContain('außen 31 mm / innen 45 mm (Knaufseite)');
    expect(details).toContain(`Haus · Schlüssel der Gruppe: 5 für die ganze Gruppe: 3 enthalten, 2 zusätzlich (2 × ${formatCents(1490)})`);
    expect(details).toContain('Schlüssel gesamt: 8 Stück, davon 6 enthalten und 2 zusätzlich');
    expect(details).toContain('Zylinder gesamt: 4 Stück');
  });

  it('die Zeilen der Aufstellung stehen vollständig in den Angaben', () => {
    const b = bereinigteBestellung(bestellung);
    const details = bestellDetails(daten, b);
    for (const zeile of aufstellungZeilen(preisAufstellung(daten, b))) expect(details).toContain(`${zeile.label}: ${zeile.value}`);
  });

  it('Einzelschließung: Kopf und Schlüssel je Zylinder', () => {
    const details = bestellDetails(daten, { weg: 'einzel', zylinder: [einzel({ tuer: 'Bürotür', menge: 2, schluessel: 4 })] });
    expect(details).toContain('Einzelschließung: Jeder Zylinder hat seine eigene Schließung');
    expect(details).toContain(`Zylinder 1 · Bürotür · Schlüssel: 4 je Zylinder, zusammen 8: 6 enthalten, 2 zusätzlich (2 × ${formatCents(1490)})`);
  });

  it('bereinigt Texte: Gruppenname getrimmt, leere Tür entfällt', () => {
    const b = bereinigteBestellung(bestellung);
    if (b.weg !== 'sperr') throw new Error('Sperrschließung erwartet');
    expect(b.gruppen[0].name).toBe('Haus');
    expect(b.gruppen[0].zylinder[1]).not.toHaveProperty('tuer');
  });

  it('nicht angebotene Kombinationen zählen mit 0 und sind markiert', () => {
    const a = preisAufstellung(daten, sperr(gruppe({ zylinder: [doppel({ aussenMm: 33 })] })));
    expect(a.bloecke[0].posten[0]).toMatchObject({ angeboten: false, stueckCents: 0, kennung: '' });
  });
});

describe('Bausteine der Konfiguratoren', () => {
  it('neuer Zylinder ist bestellbar', () => {
    expect(zylinderProblem(daten, neuerZylinder(daten, 'n1'))).toBeNull();
  });

  it('Wechsel der Ausführung hält wählbare Maße und passt die übrigen an', () => {
    const z = doppel({ aussenMm: 27, innenMm: 45 });
    expect(mitAusfuehrung(daten, z, 'doppel-gf-beidseitig')).toMatchObject({ ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 45 });
    expect(mitAusfuehrung(daten, doppel({ aussenMm: 45 }), 'doppel-gf-einseitig')).toMatchObject({ aussenMm: 27, innenMm: 31 });
    const halb = mitAusfuehrung(daten, z, 'halb');
    expect(halb).toMatchObject({ ausfuehrung: 'halb', aussenMm: 27 });
    expect(halb).not.toHaveProperty('innenMm');
    for (const id of daten.ausfuehrungen.map((a) => a.id)) expect(zylinderProblem(daten, mitAusfuehrung(daten, z, id))).toBeNull();
  });
});

describe('Daten laden', () => {
  it('lehnt unvollständige oder widersprüchliche Daten ab', () => {
    expect(() => ladeBksPz88({ ...roh, regeln: { ...roh.regeln, schluesselCents: undefined } })).toThrow(/schluesselCents/);
    const ohneInnen = roh.ausfuehrungen.map((a) => (a.id === 'knauf' ? { ...a, innenMm: undefined } : a));
    expect(() => ladeBksPz88({ ...roh, ausfuehrungen: ohneInnen })).toThrow(/Halbzylinder/);
    const krumm = roh.ausfuehrungen.map((a) => (a.id === 'doppel-standard' ? { ...a, aussenMm: [...a.aussenMm, 37] } : a));
    expect(() => ladeBksPz88({ ...roh, ausfuehrungen: krumm })).toThrow(/37 mm/);
  });

  it('lässt die Werte der Inhaberin unverändert', () => {
    expect(ladeBksPz88(roh).regeln).toEqual(roh.regeln);
    expect(ladeBksPz88(roh).ausfuehrungen.map((a) => a.servicetyp)).toEqual([8890, 8892, 8893, 8896, 8891]);
  });
});
