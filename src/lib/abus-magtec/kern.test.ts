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
import { MAGTEC_POSITION } from './kern';
import { ladeAbusMagtec } from './laden';

/*
 * Fachkern ABUS Magtec 1500 und 2500 (Pakete B28-MAGTEC-01, A-202): Maße, Schlüsselregel, Prüfung, Angaben, Anfrage. Seit
 * dem Meeting vom 21.12.2026 heißt der Weg mit gemeinsamem Schlüssel Sperrschließung und trägt genau eine Schließung.
 */

/** Mit freigegebenen Preisen, wie nach der Bestätigung durch den Inhaber (A-202). */
const daten = { ...ladeAbusMagtec(roh), preiseBestaetigt: true };
/** Wie in den Daten, solange der Inhaber die neuen Preise nicht bestätigt hat. */
const gesperrt = ladeAbusMagtec(roh);
const r = daten.regeln;

const doppel = (teil: Partial<SystemZylinder> = {}): SystemZylinder => ({ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, menge: 1, ...teil });
const gruppe = (teil: Partial<SystemGruppe> = {}): SystemGruppe => ({ uid: 'g1', name: 'Haus', schluessel: 3, zylinder: [doppel()], ...teil });
const gleich = (...gruppen: SystemGruppe[]): SystemBestellung => ({ weg: 'sperr', gruppen });

describe('Daten', () => {
  it('Werte der Vorgabe vom 30.12.2026, Preise bis zur Bestätigung gesperrt (A-202)', () => {
    expect(gesperrt.regeln).toEqual(roh.regeln);
    expect(preiseBestaetigt(gesperrt)).toBe(false);
    expect(preiseBestaetigt(daten)).toBe(true);
    expect(daten.nachbestellungSchluesselCents).toBe(2990);
    expect(r).toMatchObject({ doppelzylinderCents: 4490, gefahrenfunktionAufpreisCents: 490, freilaufAufpreisCents: 790, knaufzylinderCents: 4990, halbzylinderCents: 3490 });
    expect(r).toMatchObject({ verlaengerungJeStufeUndSeiteCents: 390, schluesselInklusive: 3, schluesselCents: 890 });
    expect(daten.ausfuehrungen.map((a) => a.id)).toEqual(['doppel-standard', 'doppel-ng', 'doppel-freilauf', 'knauf', 'halb']);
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

  it('ohne Freilaufpreis oder ohne Grundpreise des zweiten Modells bricht das Laden ab (A-202)', () => {
    expect(() => ladeAbusMagtec({ ...roh, regeln: { ...roh.regeln, freilaufAufpreisCents: undefined } })).toThrow(/Aufpreis für die Freilaufkupplung fehlt/);
    expect(() => ladeAbusMagtec({ ...roh, modelle: roh.modelle.map(({ id, name, technik }) => ({ id, name, technik })) })).toThrow(/eigene Grundpreise/);
  });

  it('Hinweise aus den Daten hängen am Profil: Umbau und Preis der Nachbestellung (REQ-25, REQ-28)', () => {
    expect(daten.profil.umbauHinweis).toContain('Die Zylinder sind modular');
    const satz = daten.profil.schluesselHinweis!.replace(/\s/g, ' ');
    expect(satz).toContain('Erstauslieferung: aktuell 8,90 € je Schlüssel');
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
    expect(zylinderProblem(daten, doppel({ aussenMm: 12 }))!.replace(/\s/g, ' ')).toBe(
      'Das Außenmaß 12 mm gibt es bei „Doppelzylinder, Standard“ nicht. Möglich: 30 bis 70 mm, andere Maße von 20 bis 200 mm auf Anfrage.',
    );
  });

  it('Halbzylinder: nur die Schlüsselseite ist wählbar, die andere Seite ist fest', () => {
    const z = doppel({ ausfuehrung: 'halb', aussenMm: 30, innenMm: 10 });
    expect(stueckpreisCents(daten, z)).toBeNull();
    expect(zylinderProblem(daten, z)).toBe('Beim Halbzylinder wählen Sie nur die Länge der Schlüsselseite; die andere Seite hat fest 10 mm.');
    expect(zylinderProblem(daten, doppel({ ausfuehrung: 'halb', aussenMm: 30, innenMm: undefined }))).toBeNull();
  });

  it('keine erfundene Ausführung, kein unbekanntes Modell', () => {
    expect(zylinderProblem(daten, doppel({ ausfuehrung: 'doppel-messing' }))).toContain('gibt es bei ABUS Magtec nicht');
    expect(bestellungProblem(daten, { ...gleich(gruppe()), modell: 'vitess-1000' })).not.toBeNull();
    expect(bestellungProblem(daten, { ...gleich(gruppe()), modell: 'magtec-2500' })).toBeNull();
  });

  it('Gefahrenfunktion 4,90 €, Freilaufkupplung 7,90 €, je nur beim Doppelzylinder; beim Knauf kein Zuschlag', () => {
    expect(stueckpreisCents(daten, doppel({ ausfuehrung: 'doppel-ng' }))! - stueckpreisCents(daten, doppel())!).toBe(490);
    expect(stueckpreisCents(daten, doppel({ ausfuehrung: 'doppel-freilauf' }))! - stueckpreisCents(daten, doppel())!).toBe(790);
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
    expect(a.summeCents).toBe(2 * 4490 + 2 * 890);
  });

  it('Gruppe: enthalten sind drei je bestelltem Zylinder, über alle Zeilen der Gruppe', () => {
    const g = gruppe({ schluessel: 9, zylinder: [doppel({ menge: 2 }), doppel({ uid: 'z2', ausfuehrung: 'halb', aussenMm: 30, innenMm: undefined })] });
    expect(schluesselRahmen(r, 3)).toEqual({ inklusive: 9, min: 9, max: 150 });
    expect(bestellungProblem(daten, gleich(g))).toBeNull();
    expect(bestellungProblem(daten, gleich({ ...g, schluessel: 8 }))).toContain('Haus: Bitte wählen Sie zwischen 9 und 150 Schlüssel.');
    const a = preisAufstellung(daten, gleich({ ...g, schluessel: 11 }));
    expect(a.bloecke[0].schluessel).toMatchObject({ gesamt: 11, enthalten: 9, zusaetzlich: 2, zusaetzlichCents: 2 * 890 });
    expect(a.summeCents).toBe(2 * 4490 + 3490 + 2 * 890);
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
    expect(preisAufstellung(daten, zehn(schluessel))).toMatchObject({ schluesselGesamt: 30, schluesselZusaetzlich: 0, summeCents: 44_900 });
    const mitZwei = mitZusatz(r, 2, 10);
    expect(mitZwei).toBe(32);
    expect(preisAufstellung(daten, zehn(mitZwei)).summeCents).toBe(46_680);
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
    // BKS PZ 88 rechnet genauso (E-01): 2 Zylinder, 7 Schlüssel (6 + 1) → 7 Zylinder: 22 (21 + 1).
    expect(schluesselNachZylinderwechsel(ladeBksPz88(pz88Roh).regeln, 7, 2, 7)).toBe(22);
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
    expect(details).toContain('ABUS Magtec 1500, mechanisch, mit einer Sicherungskarte je eigenständiger Schließung oder Gruppe und einer passenden Befestigungsschraube je Zylinder. Preisstand 2026-12-30.');
    expect(details).toContain(`Haus · Haustür: 1 × Doppelzylinder, Mit Not- und Gefahrenfunktion · außen 30 mm / innen 45 mm · je ${formatCents(6150)}`);
    expect(details).toContain(`Haus · Garage: 1 × Halbzylinder, Standard · 40 mm (Schlüsselseite) / innen 10 mm fest · je ${formatCents(4270)}`);
    expect(details).toContain(`Haus · Zylinder 3: 1 × Knaufzylinder, Standard · außen 35 mm / innen 30 mm (Knaufseite) · je ${formatCents(5380)}`);
    expect(details).toContain(`Haus · Schlüssel: 11 für alle Zylinder: 9 enthalten, 2 zusätzlich (2 × ${formatCents(890)})`);
    expect(details).toContain('Schlüssel gesamt: 11 Stück, davon 9 enthalten und 2 zusätzlich');
    expect(details).not.toMatch(/Servicetyp/);
    for (const zeile of aufstellungZeilen(preisAufstellung(daten, bestellung))) expect(details).toContain(`${zeile.label}: ${zeile.value}`);
  });

  it('Positionen und Kennungen', () => {
    expect(MAGTEC_POSITION.einzel).toMatchObject({ productId: 'abus-magtec-einzel', label: 'ABUS Magtec Einzelschließung', konfigurator: '/abus-magtec/einzelschliessung' });
    expect(MAGTEC_POSITION.sperr).toMatchObject({ productId: 'abus-magtec-gleich', label: 'ABUS Magtec Sperrschließung', konfigurator: '/abus-magtec/sperrschliessung' });
    expect(preisAufstellung(daten, bestellung).bloecke[0].posten.map((p) => p.kennung)).toEqual(['MAGTEC-DZNG-30-45', 'MAGTEC-HZ-40-10', 'MAGTEC-KZ-35-30']);
  });

  it('Sperre und Hinweis, solange die Preise nicht freigegeben sind', () => {
    expect(PREISE_IN_ABSTIMMUNG).toBe('Preise in Abstimmung, Bestellung bald möglich');
    expect(preisSperre(gesperrt)).toContain('Die Preise für ABUS Magtec sind noch in Abstimmung');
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
    const vorgang = systemAnfrageVorgang({ bestellung, notiz: '  Bitte bis Ende Januar.  ', consent: true, summeCents: 1, fremd: 'weg' }, gesperrt);
    if (!vorgang.ok) throw new Error('Anfrage erwartet');
    expect(vorgang.payload).toMatchObject({
      quelle: SYSTEM_ANFRAGE_QUELLE,
      system: 'abus-magtec',
      productId: 'abus-magtec-gleich',
      notiz: 'Bitte bis Ende Januar.',
      consent: true,
      preiseBestaetigt: false,
      richtwertCents: 8980 + 1780,
    });
    expect(vorgang.payload).not.toHaveProperty('fremd');
    expect(vorgang.payload).not.toHaveProperty('summeCents');
    expect((vorgang.payload.bestellung as SystemBestellung & { weg: 'sperr' }).gruppen[0]).toMatchObject({ name: 'Haus', zylinder: [{ tuer: 'Haustür' }] });
    expect(String(vorgang.payload.details)).toContain('Haus · Haustür: 2 × Doppelzylinder, Standard');
    const titel = vorgang.summary.map((s) => s.title);
    expect(titel).toEqual(['Zusammenstellung', 'Haus', 'Preis', 'Lieferumfang', 'Nachricht']);
    const zeilen = vorgang.summary.flatMap((s) => s.rows.map((z) => `${z.label}: ${z.value}`));
    expect(zeilen).toContain('System und Weg: ABUS Magtec 1500 Sperrschließung');
    expect(zeilen).toContain(`Summe laut Preisraster: ${formatCents(10_760)}`);
    expect(zeilen.some((z) => z.startsWith('Stand: Preise in Abstimmung'))).toBe(true);
    expect(zeilen).toContain(`Schlüssel: 8 für alle Zylinder: 6 enthalten, 2 zusätzlich (2 × ${formatCents(890)})`);
    expect(zeilen).toContain(`Summe der Schließung: ${formatCents(10_760)}`);
    expect(zeilen.join('\n')).not.toMatch(/(Schlüssel|Summe) der Gruppe|ganze Gruppe/);
  });

  it('lehnt eine ungültige oder unvollständige Zusammenstellung ab und verlangt die Einwilligung', () => {
    expect(systemAnfrageVorgang({ bestellung: { weg: 'sperr', gruppen: 'x' }, consent: true }, daten).ok).toBe(false);
    const falsch = systemAnfrageVorgang({ bestellung: gleich(gruppe({ zylinder: [doppel({ aussenMm: 12 })] })), consent: true }, daten);
    expect(falsch).toEqual({ ok: false, fehler: expect.stringMatching(/^ABUS Magtec 1500 Sperrschließung: Haus, Zylinder 1: Das Außenmaß 12\s/) });
    expect(systemAnfrageVorgang({ bestellung, consent: false }, daten)).toEqual({ ok: false, fehler: expect.stringContaining('Verarbeitung') });
  });
});
