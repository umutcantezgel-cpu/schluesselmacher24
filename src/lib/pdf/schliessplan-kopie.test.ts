import { describe, expect, it } from 'vitest';

import { HAUPTSCHLUESSEL, SCHLIESSANLAGE_QUELLE, SCHLUESSEL_HOECHSTENS, TUEREN_HOECHSTENS } from '../projektanfrage/schliessanlage-daten';
import type { BusinessRecord } from '../types';
import { FORM, SCHLIESSANLAGE_EINGABE, SCHLIESSANLAGE_KONTAKT } from '@/test/projektanfrage-eingaben';
import type { Blatt } from './blatt';
import { SCHLIESSPLAN_KOPIE_HOECHSTENS, schliessplanKopie, schliessplanKopieBlatt, schliessplanKopieDateiname } from './schliessplan-kopie';

/* Kopie des Schließplans für die Eingangsbestätigung (REQ-37): Inhalt des Blatts, Schutz vor Missbrauch, Größe. */

function vorgang(payload: Record<string, unknown> = {}): Pick<BusinessRecord, 'kind' | 'payload' | 'reference' | 'createdAt'> {
  return {
    kind: 'projekt',
    reference: 'SM24-P-2026-0004',
    createdAt: '2026-12-22T09:00:00.000Z',
    payload: { ...SCHLIESSANLAGE_EINGABE, quelle: SCHLIESSANLAGE_QUELLE, bauformen: { [FORM.id]: FORM.label }, ...payload },
  };
}
const tabelle = (blatt: Blatt, titel: string) => blatt.abschnitte.find((a) => a.titel === titel)!.tabelle!.zeilen;

describe('Schließplan-Kopie', () => {
  it('trägt Vorgangsnummer, Marke, Lieferung, Türen, Schlüssel und Matrix wie eingetragen', () => {
    const blatt = schliessplanKopieBlatt(vorgang())!;
    expect(blatt).toMatchObject({ titel: 'Schließplan', nummer: 'SM24-P-2026-0004', stand: new Date('2026-12-22T09:00:00.000Z') });
    expect(blatt.kopf.map((z) => z.name)).toEqual(['Türen', 'Schlüssel', 'Preis', 'Marke', 'Schlüsselprofil', 'Sicherungskarte', 'Lieferzeit']);
    expect(blatt.kopf[3].wert).toBe('BKS');
    expect(tabelle(blatt, 'Schließplan: Türen').map((z) => z.slice(1, 4))).toEqual([
      ['Haustür Test (2 Stück)', `${FORM.label}, BKS`, 'außen 30 / innen 35 mm'],
      ['Keller Test (vorgemerkt, noch nicht bestellt)', 'Bauform offen, BKS', 'Maß noch nicht gemessen'],
    ]);
    expect(tabelle(blatt, 'Schließmatrix').map((z) => z.slice(0, 3))).toEqual([
      ['Generalschlüssel Test', 'X', 'X'],
      ['Reinigung Test', '–', 'X'],
    ]);
  });

  it('enthält nur den Plan: keine Kontaktdaten, keine Bemerkungen, keine Angaben zum Objekt', () => {
    const text = JSON.stringify(schliessplanKopieBlatt(vorgang()));
    const { doors, objectNote, serviceNote, standort, organisation } = SCHLIESSANLAGE_EINGABE;
    for (const wert of [doors[0].note, objectNote, serviceNote, standort, organisation, SCHLIESSANLAGE_KONTAKT.email, SCHLIESSANLAGE_KONTAKT.lastName]) {
      expect(text).not.toContain(wert);
    }
  });

  it('verschickt keine Adressen in Namen: Tür und Schlüssel bekommen dann ihre Nummer', () => {
    const [tuer] = SCHLIESSANLAGE_EINGABE.doors;
    const adressen = [
      'https://boese.example/a', 'www.boese.example', 'Gewinn auf boese.com', 'an x@boese.example',
      // Kurz- und Messenger-Links, auch mit einer Endung, die die Liste nicht kennt
      'bit.ly/boese', 't.me/boese', 'wa.me/4915112345', 'boese.co/x', 'boese.tv', 'boese.club', 'boese.example/x',
    ];
    const erlaubt = ['1.OG links', '1.OG/links', 'Whg. 3 z.B.', 'Büro/Flur 2.OG', 'EG re./li.'];
    const namen = [...adressen, ...erlaubt];
    const blatt = schliessplanKopieBlatt(
      vorgang({
        doors: namen.map((label, i) => ({ ...tuer, uid: `t${i}`, label, qty: 1 })),
        groups: [{ uid: HAUPTSCHLUESSEL, name: 'boese.shop/jetzt', schluessel: 1 }],
        access: { [HAUPTSCHLUESSEL]: ['t0'] },
      }),
    )!;
    expect(tabelle(blatt, 'Schließplan: Türen').map((z) => z[1])).toEqual([...adressen.map((_, i) => `Tür ${i + 1}`), ...erlaubt]);
    expect(tabelle(blatt, 'Schließplan: Schlüssel')[0][1]).toBe('Schlüssel 1');
    expect(JSON.stringify(blatt)).not.toMatch(/boese|4915112345/);
  });

  it('gibt es nur für Projekte aus dem Schließanlagen-Konfigurator', async () => {
    for (const anderer of [{ ...vorgang(), kind: 'anfrage' as const }, vorgang({ quelle: 'schliessplan-planer' }), { ...vorgang(), payload: {} }]) {
      expect(schliessplanKopieBlatt(anderer)).toBeNull();
      expect(await schliessplanKopie(anderer)).toBeUndefined();
    }
  });

  it('bleibt auch beim größten erlaubten Plan unter der Höchstgröße; der Dateiname hat nur sichere Zeichen', async () => {
    const name = (i: number) => `${i} `.padEnd(120, 'Wörter mit Umlauten ');
    const [tuer] = SCHLIESSANLAGE_EINGABE.doors;
    const doors = Array.from({ length: TUEREN_HOECHSTENS }, (_, i) => ({ ...tuer, uid: `t${i}`, label: name(i) }));
    const groups = Array.from({ length: SCHLUESSEL_HOECHSTENS }, (_, i) => ({ uid: `s${i}`, name: name(i), schluessel: 2 }));
    const access = Object.fromEntries(groups.map((g) => [g.uid, doors.map((d) => d.uid)]));
    const anhang = await schliessplanKopie(vorgang({ doors, groups, access }));
    expect(anhang).toMatchObject({ dateiname: 'Schliessplan-SM24-P-2026-0004.pdf', typ: 'application/pdf' });
    expect(anhang!.inhalt.length).toBeLessThan(SCHLIESSPLAN_KOPIE_HOECHSTENS);
    expect(schliessplanKopieDateiname('../SM24 P?')).toBe('Schliessplan-SM24P.pdf');
  }, 30_000);
});
