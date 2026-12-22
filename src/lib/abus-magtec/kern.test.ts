import { describe, expect, it } from 'vitest';

import roh from '../../../content/abus-magtec.json';
import pz88Roh from '../../../content/bks-pz88.json';
import { formatCents } from '@/lib/format';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import { SYSTEM_ANFRAGE_QUELLE, systemAnfrageVorgang } from '@/lib/zylindersystem/anfrage';
import {
  PREISE_IN_ABSTIMMUNG,
  aufstellungZeilen,
  bestellDetails,
  bestellungProblem,
  masseText,
  mitAusfuehrung,
  mitZusatz,
  neuerZylinder,
  preisAufstellung,
  preisSperre,
  preiseBestaetigt,
  schluesselNachZylinderwechsel,
  schluesselRahmen,
  startSchluessel,
  stueckpreisCents,
  zusatzSchluessel,
  zylinderProblem,
} from '@/lib/zylindersystem/kern';
import type { SystemBestellung, SystemGruppe, SystemZylinder } from '@/lib/zylindersystem/typen';

import { magtecFragen } from './fragen';
import { MAGTEC_GRUPPEN_SCHLUESSEL_MAX, MAGTEC_POSITION } from './kern';
import { ladeAbusMagtec } from './laden';

/*
 * Fachkern ABUS Magtec.1500 (Paket B28-MAGTEC-01): Maße, Schlüsselregel je Zylinder, Prüfung, Angaben, Anfrage. Seit
 * dem Meeting vom 21.12.2026 heißt der Weg mit gemeinsamem Schlüssel Sperrschließung und trägt genau eine Schließung.
 */

const daten = ladeAbusMagtec(roh);
/** Der gesperrte Zustand vor der Freigabe (A-121 hat den Schalter in den Daten auf true gestellt); der Weg bleibt geprüft. */
const gesperrt = { ...daten, preiseBestaetigt: false };
const r = daten.regeln;

const doppel = (teil: Partial<SystemZylinder> = {}): SystemZylinder => ({ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, menge: 1, ...teil });
const gruppe = (teil: Partial<SystemGruppe> = {}): SystemGruppe => ({ uid: 'g1', name: 'Haus', schluessel: 3, zylinder: [doppel()], ...teil });
const gleich = (...gruppen: SystemGruppe[]): SystemBestellung => ({ weg: 'sperr', gruppen });

describe('Daten', () => {
  it('Werte des Briefings unverändert, Preise freigegeben (A-121)', () => {
    expect(ladeAbusMagtec(roh).regeln).toEqual(roh.regeln);
    expect(daten.preiseBestaetigt).toBe(true);
    expect(preiseBestaetigt(daten)).toBe(true);
    expect(preiseBestaetigt(gesperrt)).toBe(false);
    expect(daten.nachbestellungSchluesselCents).toBe(2990);
    expect(r).toMatchObject({ doppelzylinderCents: 4990, gefahrenfunktionAufpreisCents: 500, knaufzylinderCents: 5490, halbzylinderCents: 3990 });
    expect(r).toMatchObject({ verlaengerungJeStufeUndSeiteCents: 400, schluesselInklusive: 3, schluesselCents: 990, schluesselJe: 'zylinder' });
    expect(daten.ausfuehrungen.map((a) => a.id)).toEqual(['doppel-standard', 'doppel-ng', 'knauf', 'halb']);
  });

  it('Maße: Doppel und Knauf je Seite 30 bis 70 mm in 5-mm-Schritten, Halbzylinder 30/10 bis 70/10', () => {
    const stufen = [30, 35, 40, 45, 50, 55, 60, 65, 70];
    for (const a of daten.ausfuehrungen.filter((x) => x.bauform !== 'halbzylinder')) {
      expect(a.aussenMm).toEqual(stufen);
      expect(a.innenMm).toEqual(stufen);
    }
    const halb = daten.ausfuehrungen.find((a) => a.id === 'halb')!;
    expect(halb.aussenMm).toEqual(stufen);
    expect(halb.innenMm).toBeUndefined();
    expect(halb.festesInnenMm).toBe(10);
    expect(masseText(halb, 45)).toBe('45 mm (Schlüsselseite) / innen 10 mm fest');
  });

  it('lehnt unvollständige oder widersprüchliche Daten ab', () => {
    expect(() => ladeAbusMagtec({ ...roh, preiseBestaetigt: undefined })).toThrow(/preiseBestaetigt/);
    expect(() => ladeAbusMagtec({ ...roh, regeln: { ...roh.regeln, schluesselCents: undefined } })).toThrow(/schluesselCents/);
    const festerKnauf = roh.ausfuehrungen.map((a) => (a.id === 'knauf' ? { ...a, festesInnenMm: 10 } : a));
    expect(() => ladeAbusMagtec({ ...roh, ausfuehrungen: festerKnauf })).toThrow(/feste zweite Seite/);
    const krumm = roh.ausfuehrungen.map((a) => (a.id === 'doppel-standard' ? { ...a, aussenMm: [...a.aussenMm, 72] } : a));
    expect(() => ladeAbusMagtec({ ...roh, ausfuehrungen: krumm })).toThrow(/72 mm/);
  });

  it('Blocker REQ-24: freie Maße unter 30 mm brechen schon beim Laden ab, auch als Eintrag im Admin', () => {
    const mit = (id: string, patch: Record<string, number[]>) => ({ ...roh, ausfuehrungen: roh.ausfuehrungen.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
    expect(() => ladeAbusMagtec(mit('doppel-standard', { aussenMm: [27, 30, 35] }))).toThrow(/27 mm gibt es bei ABUS Magtec.1500 nicht als freies Maß/);
    expect(() => ladeAbusMagtec(mit('doppel-ng', { aussenMm: [28, 30, 35] }))).toThrow(/28 mm außen gibt es bei doppel-ng nur als festes Paar/);
    expect(() => ladeAbusMagtec(mit('knauf', { innenMm: [28, 30] }))).toThrow(/28 mm gibt es bei ABUS Magtec.1500 nicht als freies Maß/);
  });

  it('verkürzte Paare: je Paar einmal und nur mit zweitem Maß', () => {
    const mit = (id: string, kurzmasse: Array<{ aussenMm: number; innenMm: number }>) => ({ ...roh, ausfuehrungen: roh.ausfuehrungen.map((a) => (a.id === id ? { ...a, kurzmasse } : a)) });
    expect(() => ladeAbusMagtec(mit('doppel-ng', [{ aussenMm: 28, innenMm: 32 }, { aussenMm: 28, innenMm: 32 }]))).toThrow(/28\/32 mm doppelt/);
    expect(() => ladeAbusMagtec(mit('halb', [{ aussenMm: 28, innenMm: 10 }]))).toThrow(/hat nur ein Maß/);
  });

  it('Hinweise aus den Daten hängen am Profil: Umbau und Preis der Nachbestellung (REQ-25, REQ-28)', () => {
    expect(daten.profil.umbauHinweis).toContain('Die Zylinder sind modular');
    const satz = daten.profil.schluesselHinweis!.replace(/\s/g, ' ');
    expect(satz).toContain('Erstauslieferung: aktuell 9,90 € je Schlüssel');
    expect(satz).toContain('Bei Nachbestellungen (ab dem 6. Monat) gelten höhere Preise.');
    expect(satz).toContain('nachbestellter Einzelschlüssel 29,90 €');
    // Der Satz folgt geänderten Preisen und wird nicht von Hand gepflegt.
    const teurer = ladeAbusMagtec({ ...roh, nachbestellungSchluesselCents: 3150, regeln: { ...roh.regeln, schluesselCents: 1050 } });
    expect(teurer.profil.schluesselHinweis!.replace(/\s/g, ' ')).toMatch(/aktuell 10,50 € .* Einzelschlüssel 31,50 €/);
    expect(magtecFragen(daten).map((f) => f.answer)).toContain(daten.profil.schluesselHinweis);
    // Bei BKS PZ 88 ist beides nicht belegt.
    expect(ladeBksPz88(pz88Roh).profil).not.toHaveProperty('umbauHinweis');
    expect(ladeBksPz88(pz88Roh).profil).not.toHaveProperty('schluesselHinweis');
  });
});

describe('Ungültige Angaben sind nicht bestellbar', () => {
  it('Maße außerhalb des Rasters', () => {
    expect(stueckpreisCents(daten, doppel({ aussenMm: 27 }))).toBeNull();
    expect(stueckpreisCents(daten, doppel({ aussenMm: 75 }))).toBeNull();
    expect(stueckpreisCents(daten, doppel({ innenMm: 33 }))).toBeNull();
    expect(zylinderProblem(daten, doppel({ aussenMm: 27 }))).toBe('Das Außenmaß 27 mm gibt es bei „Doppelzylinder, Standard“ nicht. Möglich: 30 bis 70 mm.');
  });

  it('Halbzylinder: nur die Schlüsselseite ist wählbar, die andere Seite ist fest', () => {
    const z = doppel({ ausfuehrung: 'halb', aussenMm: 30, innenMm: 10 });
    expect(stueckpreisCents(daten, z)).toBeNull();
    expect(zylinderProblem(daten, z)).toBe('Beim Halbzylinder wählen Sie nur die Länge der Schlüsselseite; die andere Seite hat fest 10 mm.');
    expect(zylinderProblem(daten, doppel({ ausfuehrung: 'halb', aussenMm: 30, innenMm: undefined }))).toBeNull();
  });

  it('kein Freilauf und keine erfundene Ausführung', () => {
    expect(zylinderProblem(daten, doppel({ ausfuehrung: 'doppel-freilauf' }))).toContain('gibt es bei ABUS Magtec.1500 nicht');
  });

  it('Gefahrenfunktion: beim Doppelzylinder 5,00 € Aufpreis, beim Knauf kein zweiter Zuschlag', () => {
    expect(stueckpreisCents(daten, doppel({ ausfuehrung: 'doppel-ng' }))! - stueckpreisCents(daten, doppel())!).toBe(500);
    expect(stueckpreisCents(daten, doppel({ ausfuehrung: 'knauf' }))).toBe(r.knaufzylinderCents);
  });
});

describe('Schlüssel: drei je Zylinder, auch in der Sperrschließung', () => {
  it('Einzelschließung: drei je Zylinder, mindestens drei, höchstens 50', () => {
    expect(schluesselRahmen(r)).toEqual({ inklusive: 3, min: 3, max: 50 });
    expect(startSchluessel(r)).toBe(3);
    const b = (schluessel: number, menge = 1): SystemBestellung => ({ weg: 'einzel', zylinder: [{ ...doppel({ menge }), schluessel }] });
    expect(bestellungProblem(daten, b(2))).toContain('zwischen 3 und 50 Schlüssel');
    expect(bestellungProblem(daten, b(51))).toContain('zwischen 3 und 50 Schlüssel');
    expect(bestellungProblem(daten, b(3))).toBeNull();
    const a = preisAufstellung(daten, b(4, 2));
    // Jeder der zwei Zylinder hat seine eigene Schließung mit 4 Schlüsseln: je 3 enthalten, je 1 zusätzlich.
    expect(a.bloecke[0].schluessel).toMatchObject({ jeSchliessung: 4, schliessungen: 2, gesamt: 8, enthalten: 6, zusaetzlich: 2 });
    expect(a.summeCents).toBe(2 * 4990 + 2 * 990);
  });

  it('Gruppe: enthalten sind drei je bestelltem Zylinder, über alle Zeilen der Gruppe', () => {
    const g = gruppe({ schluessel: 9, zylinder: [doppel({ menge: 2 }), doppel({ uid: 'z2', ausfuehrung: 'halb', aussenMm: 30, innenMm: undefined })] });
    expect(schluesselRahmen(r, 3)).toEqual({ inklusive: 9, min: 9, max: 150 });
    expect(bestellungProblem(daten, gleich(g))).toBeNull();
    expect(bestellungProblem(daten, gleich({ ...g, schluessel: 8 }))).toContain('Haus: Bitte wählen Sie zwischen 9 und 150 Schlüssel.');
    const a = preisAufstellung(daten, gleich({ ...g, schluessel: 11 }));
    expect(a.bloecke[0].schluessel).toMatchObject({ gesamt: 11, enthalten: 9, zusaetzlich: 2, zusaetzlichCents: 2 * 990 });
    expect(a.summeCents).toBe(2 * 4990 + 3990 + 2 * 990);
  });

  it('eine Zusammenstellung trägt genau eine Schließung, zwei Gruppen sind nicht bestellbar (REQ-29)', () => {
    expect(bestellungProblem(daten, gleich(gruppe(), gruppe({ uid: 'g2', name: 'Gartenhaus' })))).toContain('immer genau eine Schließung');
  });

  it('REQ-27: 1 → 10 → 1 Zylinder ohne Sprung, 0 zusätzliche Schlüssel, Summe auf den Cent', () => {
    let schluessel = startSchluessel(r);
    expect(zusatzSchluessel(r, schluessel, 1)).toBe(0);
    schluessel = schluesselNachZylinderwechsel(r, schluessel, 1, 10);
    expect(schluessel).toBe(30);
    expect(zusatzSchluessel(r, schluessel, 10)).toBe(0);
    const zehn = (n: number) => gleich(gruppe({ schluessel: n, zylinder: [doppel({ menge: 10 })] }));
    expect(bestellungProblem(daten, zehn(schluessel))).toBeNull();
    expect(preisAufstellung(daten, zehn(schluessel))).toMatchObject({ schluesselGesamt: 30, schluesselZusaetzlich: 0, summeCents: 49_900 });
    const mitZwei = mitZusatz(r, 2, 10);
    expect(mitZwei).toBe(32);
    expect(preisAufstellung(daten, zehn(mitZwei)).summeCents).toBe(51_880);
    // Zurück auf einen Zylinder: Die zwei zusätzlichen bleiben zwei.
    expect(zusatzSchluessel(r, schluesselNachZylinderwechsel(r, mitZwei, 10, 1), 1)).toBe(2);
    // Auch am Deckel von 20 Zylindern nie 90 Schlüssel.
    expect(schluesselNachZylinderwechsel(r, startSchluessel(r), 1, 20)).toBe(60);
  });

  it('kein pauschaler Gruppenaufschlag: die Gruppe kostet genau ihre Zylinder und zusätzlichen Schlüssel', () => {
    const einzeln = preisAufstellung(daten, { weg: 'einzel', zylinder: [{ ...doppel({ menge: 2 }), schluessel: 3 }] });
    const zusammen = preisAufstellung(daten, gleich(gruppe({ schluessel: 6, zylinder: [doppel({ menge: 2 })] })));
    expect(zusammen.summeCents).toBe(einzeln.summeCents);
  });

  it('ändert sich die Zylinderzahl einer Gruppe, bleiben die zusätzlichen Schlüssel erhalten', () => {
    // 2 Zylinder, 8 Schlüssel (6 enthalten + 2) → 3 Zylinder: 11 (9 + 2) → 1 Zylinder: 5 (3 + 2).
    expect(schluesselNachZylinderwechsel(r, 8, 2, 3)).toBe(11);
    expect(schluesselNachZylinderwechsel(r, 11, 3, 1)).toBe(5);
    // Bei BKS PZ 88 gelten die Schlüssel je Schließung: nichts ändert sich.
    expect(schluesselNachZylinderwechsel(ladeBksPz88(pz88Roh).regeln, 5, 2, 7)).toBe(5);
  });
});

describe('Angaben der Position und Wortlaut', () => {
  const bestellung = gleich(
    gruppe({
      schluessel: 11,
      zylinder: [
        doppel({ tuer: 'Haustür', ausfuehrung: 'doppel-ng', aussenMm: 30, innenMm: 45 }),
        doppel({ uid: 'z2', tuer: 'Garage', ausfuehrung: 'halb', aussenMm: 40, innenMm: undefined }),
        doppel({ uid: 'z3', ausfuehrung: 'knauf', aussenMm: 35, innenMm: 30 }),
      ],
    }),
  );

  it('nennt System, Lieferumfang, Maße, Stückpreise und Schlüssel, ohne erfundene Typnummer', () => {
    const details = bestellDetails(daten, bestellung);
    expect(details).toContain('Sperrschließung: Alle Zylinder schließen mit denselben Schlüsseln.');
    expect(details).toContain('ABUS Magtec.1500, mechanisch, mit einer Sicherungskarte je eigenständiger Schließung oder Gruppe und einer passenden Befestigungsschraube je Zylinder. Preisstand 2026-11-28.');
    expect(details).toContain(`Haus · Haustür: 1 × Doppelzylinder, Mit Not- und Gefahrenfunktion · außen 30 mm / innen 45 mm · je ${formatCents(6690)}`);
    expect(details).toContain(`Haus · Garage: 1 × Halbzylinder, Standard · 40 mm (Schlüsselseite) / innen 10 mm fest · je ${formatCents(4790)}`);
    expect(details).toContain(`Haus · Zylinder 3: 1 × Knaufzylinder, Standard · außen 35 mm / innen 30 mm (Knaufseite) · je ${formatCents(5890)}`);
    expect(details).toContain(`Haus · Schlüssel: 11 für alle Zylinder: 9 enthalten, 2 zusätzlich (2 × ${formatCents(990)})`);
    expect(details).toContain('Schlüssel gesamt: 11 Stück, davon 9 enthalten und 2 zusätzlich');
    expect(details).not.toMatch(/Servicetyp/);
    for (const zeile of aufstellungZeilen(preisAufstellung(daten, bestellung))) expect(details).toContain(`${zeile.label}: ${zeile.value}`);
  });

  it('Positionen und Kennungen', () => {
    expect(MAGTEC_POSITION.einzel).toMatchObject({ productId: 'abus-magtec-einzel', label: 'ABUS Magtec.1500 Einzelschließung', konfigurator: '/abus-magtec/einzelschliessung' });
    expect(MAGTEC_POSITION.sperr).toMatchObject({ productId: 'abus-magtec-gleich', label: 'ABUS Magtec.1500 Sperrschließung', konfigurator: '/abus-magtec/sperrschliessung' });
    expect(preisAufstellung(daten, bestellung).bloecke[0].posten.map((p) => p.kennung)).toEqual(['MAGTEC-DZNG-30-45', 'MAGTEC-HZ-40-10', 'MAGTEC-KZ-35-30']);
  });

  it('Sperre und Hinweis, solange die Preise nicht freigegeben sind', () => {
    expect(PREISE_IN_ABSTIMMUNG).toBe('Preise in Abstimmung, Bestellung bald möglich');
    expect(preisSperre(gesperrt)).toContain('Die Preise für ABUS Magtec.1500 sind noch in Abstimmung');
    expect(preisSperre(daten)).toBeNull();
    expect(preisSperre(ladeBksPz88(pz88Roh))).toBeNull();
  });

  it('Bausteine der Konfiguratoren: neuer Zylinder ohne Maße, Wechsel auf den Halbzylinder ohne Innenmaß', () => {
    const neu = neuerZylinder(daten, 'n');
    expect(neu).toMatchObject({ ausfuehrung: 'doppel-standard', aussenMm: 0, innenMm: 0 });
    const halb = mitAusfuehrung(daten, { ...neu, aussenMm: 45 }, 'halb');
    expect(halb).toMatchObject({ ausfuehrung: 'halb', aussenMm: 45 });
    expect(halb).not.toHaveProperty('innenMm');
  });
});

describe('Anfrage mit der vollständigen Zusammenstellung', () => {
  const bestellung = gleich(gruppe({ name: ' Haus ', schluessel: 8, zylinder: [doppel({ menge: 2, tuer: ' Haustür ' })] }));

  it('der Server baut Daten und Zusammenfassung neu, mit Summe laut Preisraster und Hinweis auf die Abstimmung', () => {
    const vorgang = systemAnfrageVorgang({ bestellung, notiz: '  Bitte bis Ende Januar.  ', consent: true, summeCents: 1, fremd: 'weg' }, gesperrt, MAGTEC_GRUPPEN_SCHLUESSEL_MAX);
    if (!vorgang.ok) throw new Error('Anfrage erwartet');
    expect(vorgang.payload).toMatchObject({
      quelle: SYSTEM_ANFRAGE_QUELLE,
      system: 'abus-magtec',
      productId: 'abus-magtec-gleich',
      notiz: 'Bitte bis Ende Januar.',
      consent: true,
      preiseBestaetigt: false,
      richtwertCents: 9980 + 1980,
    });
    expect(vorgang.payload).not.toHaveProperty('fremd');
    expect(vorgang.payload).not.toHaveProperty('summeCents');
    expect((vorgang.payload.bestellung as SystemBestellung & { weg: 'sperr' }).gruppen[0]).toMatchObject({ name: 'Haus', zylinder: [{ tuer: 'Haustür' }] });
    expect(String(vorgang.payload.details)).toContain('Haus · Haustür: 2 × Doppelzylinder, Standard');
    const titel = vorgang.summary.map((s) => s.title);
    expect(titel).toEqual(['Zusammenstellung', 'Haus', 'Preis', 'Lieferumfang', 'Nachricht']);
    const zeilen = vorgang.summary.flatMap((s) => s.rows.map((z) => `${z.label}: ${z.value}`));
    expect(zeilen).toContain('System und Weg: ABUS Magtec.1500 Sperrschließung');
    expect(zeilen).toContain(`Summe laut Preisraster: ${formatCents(11960)}`);
    expect(zeilen.some((z) => z.startsWith('Stand: Preise in Abstimmung'))).toBe(true);
    expect(zeilen).toContain(`Schlüssel: 8 für alle Zylinder: 6 enthalten, 2 zusätzlich (2 × ${formatCents(990)})`);
    expect(zeilen).toContain(`Summe der Schließung: ${formatCents(11960)}`);
    expect(zeilen.join('\n')).not.toMatch(/(Schlüssel|Summe) der Gruppe|ganze Gruppe/);
  });

  it('lehnt eine ungültige oder unvollständige Zusammenstellung ab und verlangt die Einwilligung', () => {
    expect(systemAnfrageVorgang({ bestellung: { weg: 'sperr', gruppen: 'x' }, consent: true }, daten).ok).toBe(false);
    const falsch = systemAnfrageVorgang({ bestellung: gleich(gruppe({ zylinder: [doppel({ aussenMm: 27 })] })), consent: true }, daten);
    expect(falsch).toEqual({ ok: false, fehler: expect.stringContaining('ABUS Magtec.1500 Sperrschließung: Haus, Zylinder 1: Das Außenmaß 27 mm') });
    expect(systemAnfrageVorgang({ bestellung, consent: false }, daten)).toEqual({ ok: false, fehler: expect.stringContaining('Verarbeitung') });
  });
});
