import { describe, expect, it } from 'vitest';

import { AUTOSCHLUESSEL_ANFRAGE_QUELLE } from '@/lib/autoschluessel-anfrage';
import { EINSENDE_QUELLE } from '@/lib/einsenden/vorgang';
import { ANFRAGE_KLASSEN, FAHRZEUG_ANFRAGE_QUELLE } from '@/lib/fahrzeuge/anfrage-klassen';
import type { AreaKey, BusinessRecord, OrderLine, RecordKind } from '@/lib/types';
import { QUELLE_RUBRIK, VOR_ORT_QUELLE } from '@/lib/wege/nachweis';
import { SYSTEM_ANFRAGE_QUELLE } from '@/lib/zylindersystem/anfrage';

import { BEREICH_LABEL } from './gemeinsam';
import { FORMULAR_NAMEN, KLASSEN_NAMEN, SYSTEM_NAMEN, herkunft, vorgangskopf } from './herkunft';

/* Woher kommt die Anfrage? (REQ-55) Der Kopf nennt Bereich oder Formular nur aus festen Namen. */

function vorgang(area: AreaKey, payload: Record<string, unknown> = {}, kind: RecordKind = 'anfrage', lines?: Array<Partial<OrderLine>>): BusinessRecord {
  return { kind, area, payload, lines, reference: 'SM24-A-2026-0011' } as unknown as BusinessRecord;
}

describe('Herkunft einer Mail', () => {
  it('nennt ohne nähere Angabe den Bereich', () => {
    for (const area of Object.keys(BEREICH_LABEL) as AreaKey[]) {
      expect(herkunft(vorgang(area))).toBe(BEREICH_LABEL[area]);
      expect(herkunft(vorgang(area, { quelle: 'unbekannt', klasse: 'x', system: 'y', thema: 'z' }))).toBe(BEREICH_LABEL[area]);
    }
    expect(herkunft(vorgang('autoschluessel', { quelle: AUTOSCHLUESSEL_ANFRAGE_QUELLE }))).toBe('Autoschlüssel');
    expect(herkunft(vorgang('autoschluessel', {}, 'termin'))).toBe('Autoschlüssel');
  });

  it.each([
    ['service-und-termin', { quelle: VOR_ORT_QUELLE }, 'Einsatz vor Ort'],
    ['service-und-termin', { quelle: 'kontakt' }, 'Kontaktformular'],
    ['service-und-termin', { quelle: 'beratung', thema: 'Zylinder' }, 'Beratung mit Rückruf'],
    ['service-und-termin', { thema: 'schluessel-nach-vorlage' }, 'Schlüssel nach Vorlage'],
    ['schluessel-nach-vorlage', { quelle: EINSENDE_QUELLE }, 'Schlüssel einschicken'],
    ['schluessel-nach-vorlage', { quelle: 'foto-anfrage' }, 'Schlüssel nach Vorlage'],
    ['autoschluessel', { quelle: 'gehaeuse' }, 'Autoschlüsselgehäuse'],
    ['autoschluessel', { quelle: 'motorrad' }, 'Motorradschlüssel'],
    ['autoschluessel', { quelle: FAHRZEUG_ANFRAGE_QUELLE, klasse: 'e-scooter' }, 'E-Scooter-Schlüssel'],
    ['autoschluessel', { quelle: FAHRZEUG_ANFRAGE_QUELLE, klasse: 'auto' }, 'Autoschlüssel'],
    ['gleichschliessende-zylinder', { quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec' }, 'Zylinder ABUS Magtec'],
    ['sicherheitstechnik', { legalNoticeShown: false }, 'Sicherheitscheck'],
  ] as Array<[AreaKey, Record<string, unknown>, string]>)('%s mit %o: das Formular', (area, payload, erwartet) => {
    expect(herkunft(vorgang(area, payload))).toBe(erwartet);
  });

  it('nennt bei Bestellungen das Zylindersystem nur, wenn alle Zylinder daraus stammen', () => {
    const line = (kind: OrderLine['kind'], productId: string) => ({ kind, productId });
    const bestellung = (...lines: Array<Partial<OrderLine>>) => herkunft(vorgang('gleichschliessende-zylinder', {}, 'bestellung', lines));
    expect(bestellung(line('zylinder-schliessung', 'bks-pz88-einzel'), line('standard', 'spray'))).toBe('Zylinder BKS PZ 88');
    expect(bestellung(line('zylinder-schliessung', 'abus-magtec-gleich'))).toBe('Zylinder ABUS Magtec');
    expect(bestellung(line('zylinder-schliessung', 'bks-pz88-sperr'), line('zylinder-schliessung', 'abus-magtec-gleich'))).toBe('Gleichschließende Zylinder');
    expect(bestellung(line('zylinder-schliessung', 'profil-30-30'))).toBe('Gleichschließende Zylinder');
    expect(bestellung()).toBe('Gleichschließende Zylinder');
  });

  it('übernimmt nie einen Wert aus dem Formular', () => {
    for (const wert of ['<b>x</b>', 'constructor', '__proto__', 'toString', 7, null, {}, undefined]) {
      expect(herkunft(vorgang('service-und-termin', { quelle: wert, thema: wert }))).toBe('Service und Termin');
      expect(herkunft(vorgang('autoschluessel', { quelle: FAHRZEUG_ANFRAGE_QUELLE, klasse: wert }))).toBe('Autoschlüssel');
      expect(herkunft(vorgang('gleichschliessende-zylinder', { system: wert }))).toBe('Gleichschließende Zylinder');
    }
    expect(herkunft({ ...vorgang('schliessanlagen'), payload: undefined } as unknown as BusinessRecord)).toBe('Schließanlagen');
  });

  it('kennt die Kennungen der Formulare genau so, wie sie gespeichert werden', () => {
    expect(Object.keys(FORMULAR_NAMEN['schluessel-nach-vorlage']!)).toEqual([EINSENDE_QUELLE]);
    expect(Object.keys(FORMULAR_NAMEN.autoschluessel!)).toEqual(Object.keys(QUELLE_RUBRIK));
    expect(Object.keys(FORMULAR_NAMEN['service-und-termin']!)).toContain(VOR_ORT_QUELLE);
    expect(ANFRAGE_KLASSEN.filter((klasse) => !(klasse in KLASSEN_NAMEN))).toEqual(['auto', 'nicht-gefunden']);
    expect(Object.keys(SYSTEM_NAMEN)).toEqual(['bks-pz88', 'abus-magtec']);
  });

  it('gibt Art und Vorgangsnummer mit in den Kopf', () => {
    expect(vorgangskopf(vorgang('schliessanlagen', {}, 'projekt'))).toEqual({ bereich: 'Schließanlagen', art: 'Projektanfrage', nummer: 'SM24-A-2026-0011' });
    expect(vorgangskopf(vorgang('service-und-termin', {}, 'partner'))).toMatchObject({ bereich: 'Partner werden', art: 'Bewerbung' });
  });
});
