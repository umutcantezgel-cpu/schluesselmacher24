import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import {
  ABUS_OHNE_KURZMASS,
  ERWEITERBAR_OPTION_ID,
  KURZMASS_OHNE_GEFAHRENFUNKTION,
  masseZurFunktion,
  measureOptions,
  validateCylinderDraft,
  wirksameZusatzIds,
} from './cylinder-rules';
import type { CylinderCatalog, CylinderManufacturer, CylinderOrderDraft } from './types';

const katalog = defaults.cylinderCatalog();

const entwurf: CylinderOrderDraft = {
  items: [{ uid: 'a', form: 'doppelzylinder', measureAMm: 30, measureBMm: 30, functionId: 'standard', qty: 2 }],
  keyCount: 3,
  extraIds: [],
  expandable: false,
};

const abus: CylinderManufacturer = {
  id: 'abus',
  name: 'ABUS',
  active: true,
  description: '',
  surchargeCentsPerCylinder: 500,
  forms: ['doppelzylinder'],
  components: [{ name: 'Vorhängeschloss', priceCents: 3900, description: '' }],
};

const mitHersteller: CylinderCatalog = { ...katalog, manufacturers: [abus] };

describe('wirksameZusatzIds', () => {
  it('setzt „Erweiterbar reservieren“ genau dann, wenn erweiterbar gewählt ist', () => {
    expect(wirksameZusatzIds({ extraIds: ['sicherungskarte'], expandable: true }, katalog)).toEqual([
      'sicherungskarte',
      ERWEITERBAR_OPTION_ID,
    ]);
    expect(wirksameZusatzIds({ extraIds: [ERWEITERBAR_OPTION_ID], expandable: false }, katalog)).toEqual([]);
  });
});

describe('Höchstzahl der Zylinder (E-02)', () => {
  const mit = (...mengen: number[]): CylinderOrderDraft => ({ ...entwurf, items: mengen.map((qty, i) => ({ ...entwurf.items[0], uid: `p${i}`, qty })) });

  it('die Kasse nimmt 20 Zylinder an und nennt darüber den Weg per E-Mail oder WhatsApp', () => {
    expect(validateCylinderDraft(mit(20), katalog)).toBeNull();
    expect(validateCylinderDraft(mit(12, 8), katalog)).toBeNull();
    // Auch ältere Warenkörbe mit bisher erlaubten 21 bis 30 Zylindern bekommen diese Meldung.
    for (const mengen of [[21], [12, 9], [30]]) {
      expect(validateCylinderDraft(mit(...mengen), katalog)).toBe(
        'Höchstens 20 Zylinder je Zusammenstellung möglich. Für mehr als 20 Zylinder schreiben Sie uns bitte per E-Mail oder WhatsApp. Wir erstellen ein individuelles Angebot.',
      );
    }
  });

  it('rechnet mit der Zahl aus dem Katalog', () => {
    expect(validateCylinderDraft(mit(26), { ...katalog, maxCylinders: 25 })).toContain('Höchstens 25 Zylinder');
    expect(validateCylinderDraft(mit(25), { ...katalog, maxCylinders: 25 })).toBeNull();
  });
});

describe('27 mm und Gefahrenfunktion (REQ-23)', () => {
  const zylinder = (measureAMm: number, measureBMm: number, functionId: string): CylinderOrderDraft => ({
    ...entwurf,
    items: [{ uid: 'a', form: 'doppelzylinder', measureAMm, measureBMm, functionId, qty: 1 }],
  });
  const doppel = katalog.forms.find((f) => f.id === 'doppelzylinder')!;
  const funktion = (id: string) => katalog.functions.find((f) => f.id === id);

  it('die Kasse lehnt jede Kombination mit 27 mm und Gefahrenfunktion ab, außen wie innen', () => {
    for (const mm of measureOptions(doppel)) {
      expect(validateCylinderDraft(zylinder(27, mm, 'not-gefahr'), katalog), `27/${mm}`).toBe(KURZMASS_OHNE_GEFAHRENFUNKTION);
      expect(validateCylinderDraft(zylinder(mm, 27, 'not-gefahr'), katalog), `${mm}/27`).toBe(KURZMASS_OHNE_GEFAHRENFUNKTION);
    }
    expect(validateCylinderDraft(zylinder(30, 30, 'not-gefahr'), katalog)).toBeNull();
    expect(validateCylinderDraft(zylinder(27, 35, 'standard'), katalog)).toBeNull();
  });

  it('die Auswahl zeigt mit Gefahrenfunktion kein 27, sonst alle Maße des Katalogs', () => {
    expect(masseZurFunktion(doppel, funktion('standard'))).toEqual(measureOptions(doppel));
    expect(masseZurFunktion(doppel, undefined)).toEqual(measureOptions(doppel));
    expect(masseZurFunktion(doppel, funktion('not-gefahr'))).toEqual(measureOptions(doppel).filter((mm) => mm !== 27));
    // Beim Knaufzylinder ist die Gefahrenfunktion einseitig, 27 mm bleibt wählbar.
    const knauf = katalog.forms.find((f) => f.id === 'knaufzylinder')!;
    expect(masseZurFunktion(knauf, funktion('not-gefahr'))).toContain(27);
  });
});

describe('27 mm und Herstellerangabe ABUS (REQ-24: „nicht 27/30“)', () => {
  const doppel = (measureAMm: number, measureBMm: number, functionId = 'standard'): CylinderOrderDraft['items'] => [
    { uid: 'a', form: 'doppelzylinder', measureAMm, measureBMm, functionId, qty: 1 },
  ];

  it('die Kasse lehnt 27 mm bei ABUS in jeder Bauform und Funktion ab, außen wie innen', () => {
    const angabe = { ...entwurf, herstellerAngabe: 'ABUS' };
    const mit27: Array<CylinderOrderDraft['items']> = [
      doppel(27, 30),
      doppel(30, 27),
      doppel(27, 35, 'not-gefahr'),
      [{ uid: 'k', form: 'knaufzylinder', measureAMm: 27, measureBMm: 30, functionId: 'standard', qty: 1 }],
      [{ uid: 'h', form: 'halbzylinder', measureAMm: 27, qty: 1 }],
      [...doppel(30, 30), { uid: 'z', form: 'doppelzylinder', measureAMm: 27, measureBMm: 40, functionId: 'standard', qty: 1 }],
    ];
    for (const items of mit27) expect(validateCylinderDraft({ ...angabe, items }, katalog), JSON.stringify(items)).toBe(ABUS_OHNE_KURZMASS);
    expect(validateCylinderDraft({ ...angabe, items: doppel(30, 30) }, katalog)).toBeNull();
    // Mit einem Hersteller des Katalogs gilt dieselbe Regel.
    expect(validateCylinderDraft({ ...entwurf, manufacturerId: 'abus', items: doppel(27, 30) }, mitHersteller)).toBe(ABUS_OHNE_KURZMASS);
  });

  it('ohne Angabe und bei anderen Herstellern bleibt 27 mm mit Standardfunktion bestellbar', () => {
    for (const herstellerAngabe of [undefined, 'BKS']) {
      expect(validateCylinderDraft({ ...entwurf, herstellerAngabe, items: doppel(27, 30) }, katalog), herstellerAngabe).toBeNull();
    }
  });

  it('die Auswahl zeigt bei ABUS in keiner Bauform 27 mm, der Hinweis nennt die verkürzten Maße', () => {
    for (const form of katalog.forms) {
      expect(masseZurFunktion(form, undefined, 'ABUS'), form.id).toEqual(measureOptions(form).filter((mm) => mm !== 27));
      expect(masseZurFunktion(form, undefined, 'BKS'), form.id).toEqual(measureOptions(form));
    }
    expect(ABUS_OHNE_KURZMASS).toContain('28 mm, nehmen wir bei ABUS Magtec als Anfrage auf');
  });
});

describe('validateCylinderDraft mit Herstellern', () => {
  it('lässt Entwürfe ohne Hersteller unverändert gelten, solange keiner angeboten wird', () => {
    expect(validateCylinderDraft(entwurf, katalog)).toBeNull();
    expect(validateCylinderDraft({ ...entwurf, manufacturerId: 'abus' }, katalog)).not.toBeNull();
  });

  it('verlangt einen angebotenen Hersteller, sobald es welche gibt', () => {
    expect(validateCylinderDraft(entwurf, mitHersteller)).toBe('Bitte wählen Sie einen Hersteller.');
    expect(validateCylinderDraft({ ...entwurf, manufacturerId: 'bks' }, mitHersteller)).not.toBeNull();
    expect(validateCylinderDraft({ ...entwurf, manufacturerId: 'abus' }, mitHersteller)).toBeNull();
  });

  it('prüft Bauformen und Zusatzkomponenten gegen den Hersteller', () => {
    const halb: CylinderOrderDraft = {
      ...entwurf,
      manufacturerId: 'abus',
      items: [{ uid: 'b', form: 'halbzylinder', measureAMm: 30, qty: 1 }],
    };
    expect(validateCylinderDraft(halb, mitHersteller)).toContain('nicht wählbar');
    expect(
      validateCylinderDraft({ ...entwurf, manufacturerId: 'abus', components: [{ name: 'Vorhängeschloss', qty: 2 }] }, mitHersteller),
    ).toBeNull();
    expect(
      validateCylinderDraft({ ...entwurf, manufacturerId: 'abus', components: [{ name: 'Unbekannt', qty: 1 }] }, mitHersteller),
    ).not.toBeNull();
    expect(
      validateCylinderDraft({ ...entwurf, manufacturerId: 'abus', components: [{ name: 'Vorhängeschloss', qty: 0 }] }, mitHersteller),
    ).not.toBeNull();
  });
});
