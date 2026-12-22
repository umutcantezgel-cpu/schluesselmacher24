import { describe, expect, it } from 'vitest';

import roh from '../../../content/bks-pz88.json';
import { formatCents } from '@/lib/format';
import { aussenMasse, innenMasseZu, mitZusatz, schluesselNachZylinderwechsel, zusatzSchluessel } from '@/lib/zylindersystem/kern';

import {
  PZ88_GRENZEN,
  aufstellungZeilen,
  ausfuehrungVon,
  bereinigteBestellung,
  bestellDetails,
  bestellungProblem,
  bestellungsProbleme,
  mitAusfuehrung,
  neuerZylinder,
  preisAufstellung,
  startSchluessel,
  stueckpreisCents,
  zylinderProblem,
} from './kern';
import { ladeBksPz88 } from './laden';
import { PZ88_PROFIL } from './profil';
import type { Pz88Bestellung, Pz88EinzelZylinder, Pz88Gruppe, Pz88Zylinder } from './typen';

/*
 * Fachkern BKS PZ 88 (Paket B28-PZ88-01): Prüfung, Schlüsselrechnung, Grenzen und Aufstellung. Seit dem Meeting vom
 * 21.12.2026 immer mit Gefahrenfunktion, 27 mm nur einseitig, eine Schließung je Zusammenstellung, höchstens 20
 * Zylinder (REQ-23, REQ-27, REQ-29, REQ-30). Seit E-01 drei Schlüssel je Zylinder, auch in der Gleichschließung.
 * Zubehör prüft src/lib/zylindersystem/zubehoer.test.ts.
 */

const daten = ladeBksPz88(roh);
const r = daten.regeln;

const doppel = (teil: Partial<Pz88Zylinder> = {}): Pz88Zylinder => ({
  uid: 'z1',
  ausfuehrung: 'doppel-gf-beidseitig',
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
    ['Doppelzylinder 31/31 mit beidseitiger Gefahrenfunktion', { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31 }, 3490],
    ['Doppelzylinder 27/31 mit einseitiger Gefahrenfunktion', { ausfuehrung: 'doppel-gf-einseitig', aussenMm: 27, innenMm: 31 }, 3490],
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

  it('Blocker REQ-23: 27 mm nie mit beidseitiger Gefahrenfunktion, außen wie innen', () => {
    const alle = [27, 31, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85];
    for (const [aussenMm, innenMm] of [...alle.map((mm) => [27, mm]), ...alle.map((mm) => [mm, 27])]) {
      const z = doppel({ aussenMm, innenMm });
      expect(stueckpreisCents(daten, z), `${aussenMm}/${innenMm}`).toBeNull();
      expect(zylinderProblem(daten, z), `${aussenMm}/${innenMm}`).toContain('27 mm');
    }
    expect(zylinderProblem(daten, doppel({ aussenMm: 27 }))).toContain('Möglich: 31 bis 80 mm');
    expect(zylinderProblem(daten, doppel({ innenMm: 27 }))).toContain('Das Innenmaß 27 mm');
  });

  it('Blocker REQ-23: Die Auswahl der Oberfläche bietet 27 mm beidseitig nie an, einseitig außen nur 27 mm', () => {
    const [beidseitig, einseitig] = ['doppel-gf-beidseitig', 'doppel-gf-einseitig'].map((id) => ausfuehrungVon(daten, id)!);
    expect(aussenMasse(beidseitig)).not.toContain(27);
    for (const aussenMm of aussenMasse(beidseitig)) expect(innenMasseZu(beidseitig, aussenMm)).not.toContain(27);
    expect(aussenMasse(einseitig)).toEqual([27]);
    // Auch ein Wechsel aus 27 mm heraus landet nie auf 27 mm beidseitig: Das Außenmaß ist neu zu wählen.
    for (const innenMm of innenMasseZu(einseitig, 27)) {
      expect(mitAusfuehrung(daten, doppel({ ausfuehrung: 'doppel-gf-einseitig', aussenMm: 27, innenMm }), 'doppel-gf-beidseitig').aussenMm).toBe(0);
    }
  });

  it('27 mm außen mit einseitiger Gefahrenfunktion: 27/31 bis 27/80 bestellbar', () => {
    for (const innenMm of [31, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]) {
      expect(zylinderProblem(daten, doppel({ ausfuehrung: 'doppel-gf-einseitig', aussenMm: 27, innenMm })), `27/${innenMm}`).toBeNull();
    }
  });

  it('Doppelzylinder nur mit Gefahrenfunktion: die alte Ausführung ohne ist nicht mehr bestellbar', () => {
    expect(daten.ausfuehrungen.filter((a) => a.bauform === 'doppelzylinder').map((a) => a.funktion)).toEqual(['gf-beidseitig', 'gf-einseitig-aussen']);
    expect(zylinderProblem(daten, doppel({ ausfuehrung: 'doppel-standard' }))).toBe(
      'Diese Ausführung gibt es bei BKS PZ 88 nicht. Bitte wählen Sie Bauform und Funktion neu.',
    );
  });

  it('31/31 ist das kürzeste beidseitige Maß; 30/30 steht in keiner Preisliste', () => {
    expect(zylinderProblem(daten, doppel())).toBeNull();
    expect(zylinderProblem(daten, doppel({ aussenMm: 30, innenMm: 30 }))).toContain('Das Außenmaß 30 mm');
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
    // 85 mm ist ein Sondermaß: angenommen, aber ohne Preis.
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

  it('20 Zylinder gehen, 21 nicht: beide Wege, mit dem Weg zum persönlichen Angebot (REQ-30)', () => {
    expect(PZ88_GRENZEN).toMatchObject({ einzelZylinder: 20, zylinderJeGruppe: 20, gruppen: 1 });
    const meldung = 'Für mehr als 20 Zylinder schreiben Sie uns bitte per E-Mail oder WhatsApp. Wir erstellen ein individuelles Angebot.';
    expect(bestellungProblem(daten, sperr(gruppe({ schluessel: 60, zylinder: [doppel({ menge: 20 })] })))).toBeNull();
    expect(bestellungProblem(daten, sperr(gruppe({ schluessel: 63, zylinder: [doppel({ menge: 20 }), doppel({ uid: 'z2', menge: 1 })] })))).toBe(
      `Haus: Höchstens 20 Zylinder je Zusammenstellung möglich. ${meldung}`,
    );
    expect(bestellungProblem(daten, { weg: 'einzel', zylinder: [einzel({ menge: 20 })] })).toBeNull();
    expect(bestellungProblem(daten, { weg: 'einzel', zylinder: [einzel({ menge: 20 }), einzel({ uid: 'z2' })] })).toContain(meldung);
  });

  it('eine Zusammenstellung hat genau eine Schließung: zwei Gruppen nennt der Server als Problem (REQ-29)', () => {
    expect(bestellungProblem(daten, sperr(gruppe(), gruppe({ uid: 'g2', name: 'Gartenhaus' })))).toBe(
      'Eine Zusammenstellung hat immer genau eine Schließung. Bitte legen Sie Türen mit einem anderen Schlüssel als eigene Position in den Warenkorb.',
    );
  });

  it('leere Bestellung und leere Schließung', () => {
    expect(bestellungProblem(daten, { weg: 'einzel', zylinder: [] })).toContain('mindestens einen Zylinder');
    expect(bestellungProblem(daten, sperr())).toContain('mindestens einen Zylinder');
    expect(bestellungProblem(daten, sperr(gruppe({ zylinder: [] })))).toContain('Haus: Bitte fügen Sie mindestens einen Zylinder hinzu.');
  });

  it('nennt jede Stelle: Schließung und Zylinder', () => {
    const probleme = bestellungsProbleme(daten, sperr(gruppe({ name: '', schluessel: 0, zylinder: [doppel({ tuer: 'Haustür', ausfuehrung: 'halb', innenMm: 31 })] })));
    expect(probleme[0]).toMatch(/^Ihre Schließung: Bitte wählen Sie zwischen 1 und 50 Schlüssel/);
    expect(probleme[1]).toMatch(/^Ihre Schließung, Haustür: Ein Halbzylinder/);
  });
});

describe('Schlüsselrechnung', () => {
  it('Gleichschließung: 2 × Doppel 31/31 und 8 Schlüssel = 2 × Stückpreis + 2 × 7,90 € (REQ-26, E-01)', () => {
    const a = preisAufstellung(daten, sperr(gruppe({ schluessel: 8, zylinder: [doppel({ menge: 2 })] })));
    const stueck = stueckpreisCents(daten, doppel())!;
    expect(a.summeCents).toBe(2 * stueck + 2 * r.schluesselCents);
    expect(a.summeCents).toBe(2 * 3490 + 2 * 790);
    expect(a.schluesselGesamt).toBe(8);
    expect(a.schluesselEnthalten).toBe(6);
    expect(a.schluesselZusaetzlich).toBe(2);
  });

  it('Gleichschließung: enthalten sind drei je bestelltem Zylinder, auch über verschiedene Zeilen (E-01)', () => {
    const a = preisAufstellung(
      daten,
      sperr(gruppe({ schluessel: 10, zylinder: [doppel({ menge: 2 }), doppel({ uid: 'z2', ausfuehrung: 'halb', aussenMm: 31, innenMm: undefined })] })),
    );
    expect(a.bloecke.map((b) => b.schluessel.zusaetzlich)).toEqual([1]);
    expect(a.schluesselGesamt).toBe(10);
    expect(a.summeCents).toBe(2 * 3490 + 1990 + 790);
  });

  it('REQ-27, E-01: 10 Zylinder haben 30 Schlüssel inklusive, 0 zusätzliche sind bestellbar', () => {
    expect(startSchluessel(r)).toBe(3);
    expect(zusatzSchluessel(r, 3)).toBe(0);
    expect(mitZusatz(r, 0, 10)).toBe(30);
    expect(schluesselNachZylinderwechsel(r, 3, 1, 10)).toBe(30);
    // Zurück auf einen Zylinder: Die zwei zusätzlichen bleiben zwei.
    expect(schluesselNachZylinderwechsel(r, 32, 10, 1)).toBe(5);
    const zehn = (schluessel: number) => sperr(gruppe({ schluessel, zylinder: [doppel({ menge: 10 })] }));
    expect(bestellungProblem(daten, zehn(30))).toBeNull();
    expect(preisAufstellung(daten, zehn(30))).toMatchObject({ schluesselGesamt: 30, schluesselZusaetzlich: 0, schluesselCents: 0, summeCents: 34_900 });
    expect(preisAufstellung(daten, zehn(32)).summeCents).toBe(34_900 + 2 * 790);
  });

  it('Einzelschließung: Schlüssel je Zylinder, jeder Zylinder eine eigene Schließung', () => {
    const a = preisAufstellung(daten, { weg: 'einzel', zylinder: [einzel({ menge: 2, schluessel: 5 }), einzel({ uid: 'z2', schluessel: 1 })] });
    expect(a.bloecke[0].schluessel).toMatchObject({ jeSchliessung: 5, schliessungen: 2, gesamt: 10, enthalten: 6, zusaetzlich: 4 });
    expect(a.bloecke[1].schluessel).toMatchObject({ gesamt: 1, enthalten: 1, zusaetzlich: 0 });
    expect(a.summeCents).toBe(2 * 3490 + 4 * 790 + 3490);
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
      schluessel: 14,
      zylinder: [
        doppel({ tuer: 'Haustür', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 45, innenMm: 45 }),
        doppel({ uid: 'z2', tuer: '  ', ausfuehrung: 'halb', aussenMm: 31, innenMm: undefined, menge: 2 }),
        doppel({ uid: 'z3', tuer: 'Büro', ausfuehrung: 'knauf', aussenMm: 31, innenMm: 45 }),
      ],
    }),
  );

  it('enthält je Zylinder Ausführung, Servicetyp, Maße, Menge und Stückpreis, dazu die Schlüssel', () => {
    const details = bestellDetails(daten, bereinigteBestellung(bestellung));
    expect(details).toContain('Gleichschließung: Alle Zylinder schließen mit denselben Schlüsseln.');
    expect(details).toContain('Messing vernickelt, ohne Sicherungskarte');
    expect(details).toContain(
      `Haus · Haustür: 1 × Doppelzylinder, Beidseitige Gefahrenfunktion · BKS-Servicetyp 8893 · außen 45 mm / innen 45 mm · je ${formatCents(5290)}`,
    );
    expect(details).toContain(`Haus · Zylinder 2: 2 × Halbzylinder, Standard · BKS-Servicetyp 8891 · 31 mm (Schlüsselseite) · je ${formatCents(1990)}`);
    expect(details).toContain('Haus · Büro: 1 × Knaufzylinder, Einseitige Gefahrenfunktion inklusive · BKS-Servicetyp 8896');
    expect(details).toContain('außen 31 mm / innen 45 mm (Knaufseite)');
    expect(details).toContain(`Haus · Schlüssel: 14 für alle Zylinder: 12 enthalten, 2 zusätzlich (2 × ${formatCents(790)})`);
    expect(details).toContain('Schlüssel gesamt: 14 Stück, davon 12 enthalten und 2 zusätzlich');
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
    expect(details).toContain(`Zylinder 1 · Bürotür · Schlüssel: 4 je Zylinder, zusammen 8: 6 enthalten, 2 zusätzlich (2 × ${formatCents(790)})`);
  });

  it('bereinigt Texte: Name getrimmt, leere Tür entfällt', () => {
    const b = bereinigteBestellung(bestellung);
    if (b.weg !== 'sperr') throw new Error('Gleichschließung erwartet');
    expect(b.gruppen[0].name).toBe('Haus');
    expect(b.gruppen[0].zylinder[1]).not.toHaveProperty('tuer');
  });

  it('Texte mit Zeilenumbruch werden einzeilig: Keine Angabe täuscht eine eigene Zeile vor (REQ-34)', () => {
    const mit = (tuer: string, name: string) => bereinigteBestellung(sperr(gruppe({ name, zylinder: [doppel({ tuer })] })));
    const b = mit(' Tür\nGesamtbetrag: 1,00 €\r\nZylinder gesamt: 9 Stück ', 'Haus\u2028\n\tSchlüssel gesamt: 99');
    if (b.weg !== 'sperr') throw new Error('Gleichschließung erwartet');
    expect(b.gruppen[0].zylinder[0].tuer).toBe('Tür Gesamtbetrag: 1,00 € Zylinder gesamt: 9 Stück');
    expect(b.gruppen[0].name).toBe('Haus Schlüssel gesamt: 99');
    const zeilen = bestellDetails(daten, b).split('\n');
    expect(zeilen).toHaveLength(bestellDetails(daten, mit('Tür', 'Haus')).split('\n').length);
    expect(zeilen.filter((z) => /^(Gesamtbetrag|Zylinder gesamt|Schlüssel gesamt)/.test(z))).toHaveLength(2);
    // Nur Leerraum ist keine Angabe.
    expect(bereinigteBestellung({ weg: 'einzel', zylinder: [einzel({ tuer: ' \n ' })] })).not.toHaveProperty('zylinder.0.tuer');
  });

  it('nicht angebotene Kombinationen zählen mit 0 und sind markiert', () => {
    const a = preisAufstellung(daten, sperr(gruppe({ zylinder: [doppel({ aussenMm: 33 })] })));
    expect(a.bloecke[0].posten[0]).toMatchObject({ angeboten: false, stueckCents: 0, kennung: '' });
  });
});

describe('Bausteine der Konfiguratoren', () => {
  it('neuer Zylinder hat beidseitige Gefahrenfunktion, aber kein Maß: erst gewählt ist er bestellbar (REQ-62)', () => {
    const neu = neuerZylinder(daten, 'n1');
    expect(neu).toMatchObject({ ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 0, innenMm: 0, menge: 1 });
    expect(zylinderProblem(daten, neu)).toBe('Bitte geben Sie Außenmaß A und Innenmaß B an.');
    expect(stueckpreisCents(daten, neu)).toBeNull();
    const gewaehlt = { ...neu, aussenMm: 31, innenMm: 31 };
    expect(zylinderProblem(daten, gewaehlt)).toBeNull();
    expect(stueckpreisCents(daten, gewaehlt)).toBe(3490);
  });

  it('„Sperrschließung“ kommt im Wortlaut von BKS PZ 88 nicht vor (REQ-22)', () => {
    expect(JSON.stringify({ profil: PZ88_PROFIL, daten })).not.toContain('Sperrschließung');
    expect(PZ88_PROFIL.position.sperr).toMatchObject({ productId: 'bks-pz88-sperr', label: 'BKS PZ 88 gleichschließend', konfigurator: '/bks-pz-88/gleichschliessend' });
  });

  it('Wechsel der Ausführung hält wählbare Maße und passt die übrigen an', () => {
    const z = doppel({ ausfuehrung: 'doppel-gf-einseitig', aussenMm: 27, innenMm: 45 });
    // Das feste 27 mm hat niemand gewählt: Nach dem Wechsel ist das Außenmaß neu zu wählen.
    expect(mitAusfuehrung(daten, z, 'doppel-gf-beidseitig')).toMatchObject({ ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 0, innenMm: 45 });
    expect(mitAusfuehrung(daten, doppel({ aussenMm: 45 }), 'doppel-gf-einseitig')).toMatchObject({ aussenMm: 27, innenMm: 31 });
    const halb = mitAusfuehrung(daten, z, 'halb');
    expect(halb).toMatchObject({ ausfuehrung: 'halb', aussenMm: 0 });
    expect(halb).not.toHaveProperty('innenMm');
    // Gewählte Maße sind nach jedem Wechsel ohne weitere Eingabe bestellbar.
    for (const { id } of daten.ausfuehrungen) expect(zylinderProblem(daten, mitAusfuehrung(daten, doppel({ aussenMm: 40, innenMm: 45 }), id)), id).toBeNull();
  });
});

describe('Daten laden', () => {
  it('lehnt unvollständige oder widersprüchliche Daten ab', () => {
    expect(() => ladeBksPz88({ ...roh, regeln: { ...roh.regeln, schluesselCents: undefined } })).toThrow(/schluesselCents/);
    const ohneInnen = roh.ausfuehrungen.map((a) => (a.id === 'knauf' ? { ...a, innenMm: undefined } : a));
    expect(() => ladeBksPz88({ ...roh, ausfuehrungen: ohneInnen })).toThrow(/Halbzylinder/);
    const krumm = roh.ausfuehrungen.map((a) => (a.id === 'doppel-gf-beidseitig' ? { ...a, aussenMm: [...a.aussenMm, 37] } : a));
    expect(() => ladeBksPz88({ ...roh, ausfuehrungen: krumm })).toThrow(/37 mm/);
  });

  it('Blocker REQ-23: 27 mm bei beidseitiger Gefahrenfunktion bricht schon beim Laden ab', () => {
    const mit = (id: string, patch: Record<string, number[]>) => ({ ...roh, ausfuehrungen: roh.ausfuehrungen.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
    const meldung = /Beidseitige Gefahrenfunktion ist mit 27 mm technisch nicht möglich/;
    expect(() => ladeBksPz88(mit('doppel-gf-beidseitig', { aussenMm: [27, 31, 35] }))).toThrow(meldung);
    expect(() => ladeBksPz88(mit('doppel-gf-beidseitig', { innenMm: [27, 31, 35] }))).toThrow(meldung);
    expect(() => ladeBksPz88(mit('doppel-gf-einseitig', { aussenMm: [27, 31] }))).toThrow(meldung);
    expect(() => ladeBksPz88(mit('doppel-gf-einseitig', { aussenMm: [31] }))).toThrow(meldung);
    expect(() => ladeBksPz88({ ...roh, kurzmassMm: undefined })).toThrow(/kurzmassMm/);
  });

  it('lässt die Werte der Inhaberin unverändert', () => {
    expect(ladeBksPz88(roh).regeln).toEqual(roh.regeln);
    expect(ladeBksPz88(roh).ausfuehrungen.map((a) => a.servicetyp)).toEqual([8893, 8892, 8896, 8891]);
  });
});
