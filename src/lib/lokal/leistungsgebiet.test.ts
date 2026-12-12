import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { MEHR_LINKS, NAV_AREAS } from '../navigation';
import type { OwnArea, Rubrik } from '../types';

import { hubWege, NACHBESTELLUNG_MIT_KARTE, VERSAND_RUBRIKEN, vorOrtWege, WERKSTATT_RUBRIKEN } from './leistungsgebiet';

/*
 * Leistungsgebiet der Hubs (R4, R9, R13): vor Ort nur mit Weg aus den Auftragswegen, Wege und Nachweise aus dem
 * Rubriken-Modell. Mit den echten Rubriken aus content/rubriken.json.
 */

const RUBRIKEN = JSON.parse(readFileSync(path.resolve(__dirname, '../../../content/rubriken.json'), 'utf8')) as Rubrik[];
const EIGENBEREICH: OwnArea = { label: 'Wetzlar und Umgebung', postalPatterns: ['35*'] };

const lage = (teil: Partial<NonNullable<Parameters<typeof vorOrtWege>[0]['lage']>>) => ({
  lage: {
    gemeinde: null,
    kreis: null,
    land: null,
    postleitzahlen: [],
    koordinaten: null,
    werkstatt: null,
    partnerDeckt: false,
    verfuegbarkeit: false,
    prioritaet: null,
    gruende: [],
    ...teil,
  } as NonNullable<Parameters<typeof vorOrtWege>[0]['lage']>,
});

describe('vorOrtWege', () => {
  it('Köln (Postleitzahlen 50…, 51…, keine Werkstatt, kein Partner): kein Weg vor Ort', () => {
    expect(vorOrtWege(lage({ postleitzahlen: ['50667', '51149'] }), EIGENBEREICH, false)).toEqual([]);
  });

  it('Postleitzahl im Eigenbereich, Werkstatt im Ort', () => {
    expect(vorOrtWege(lage({ postleitzahlen: ['35576'], werkstatt: 'ort' }), EIGENBEREICH, false)).toEqual(['werkstatt', 'eigenbereich']);
  });

  it('Partner nur bei aktivem Partnerweg', () => {
    const stadt = lage({ postleitzahlen: ['50667'], partnerDeckt: true });
    expect(vorOrtWege(stadt, EIGENBEREICH, false)).toEqual([]);
    expect(vorOrtWege(stadt, EIGENBEREICH, true)).toEqual(['partner']);
  });

  it('ohne Lage am Stamm kein Weg', () => {
    expect(vorOrtWege({}, EIGENBEREICH, true)).toEqual([]);
  });
});

describe('hubWege mit den echten Rubriken', () => {
  it('nennt alle bundesweiten Wege mit Ziel, Abschluss und Nachweis', () => {
    const wege = hubWege(RUBRIKEN, VERSAND_RUBRIKEN);
    expect(wege.map((weg) => weg.id)).toEqual([...VERSAND_RUBRIKEN]);
    for (const weg of wege) {
      expect(weg.href, weg.id).toMatch(/^\//);
      expect(weg.abschluss, weg.id).not.toBe('');
    }
  });

  it('jeder Schlüsselweg nennt einen Nachweis oder die Sicherungskarte beim Nachbestellen (R13)', () => {
    const wege = hubWege(RUBRIKEN, [...VERSAND_RUBRIKEN, ...WERKSTATT_RUBRIKEN]).filter((weg) => weg.id !== 'beratung');
    for (const weg of wege) {
      expect(Boolean(weg.nachweis) || Boolean(weg.nachbestellen), weg.id).toBe(true);
    }
    expect(hubWege(RUBRIKEN, ['autoschluessel'])[0]?.nachweis).toMatch(/Fahrzeugschein/);
    expect(hubWege(RUBRIKEN, ['schluessel-nach-code'])[0]?.nachweis).toMatch(/Sicherungskarte/);
  });

  it('pausierte oder unbekannte Rubriken entfallen', () => {
    const pausiert = RUBRIKEN.map((rubrik) => (rubrik.id === 'schliessanlage' ? { ...rubrik, status: 'aus' as const } : rubrik));
    expect(hubWege(pausiert, ['schliessanlage', 'gibt-es-nicht'])).toEqual([]);
  });

  it('Nachbestellen mit Sicherungskarte hat dieselbe Adresse wie die Navigation', () => {
    const links: Array<{ href?: unknown; description?: unknown }> = [];
    const sammeln = (wert: unknown) => {
      if (Array.isArray(wert)) wert.forEach(sammeln);
      else if (wert && typeof wert === 'object') {
        links.push(wert as { href?: unknown; description?: unknown });
        Object.values(wert).forEach(sammeln);
      }
    };
    sammeln([NAV_AREAS, MEHR_LINKS]);
    for (const href of Object.values(NACHBESTELLUNG_MIT_KARTE)) {
      const eintrag = links.find((link) => link.href === href);
      expect(eintrag, href).toBeDefined();
      expect(String(eintrag?.description), href).toMatch(/Sicherungskarte/);
    }
  });
});
