import { describe, expect, it } from 'vitest';

import { BERATER_NACHRICHT, navigationsZiel, useBeraterSchublade, willSchliessen } from './berater';

describe('Berater-Seitenleiste (A-166)', () => {
  it('merkt sich das erste Öffnen, damit das Gespräch beim Schließen bleibt', () => {
    const { oeffnen, schliessen } = useBeraterSchublade.getState();
    expect(useBeraterSchublade.getState()).toMatchObject({ offen: false, geladen: false });
    oeffnen();
    expect(useBeraterSchublade.getState()).toMatchObject({ offen: true, geladen: true });
    schliessen();
    expect(useBeraterSchublade.getState()).toMatchObject({ offen: false, geladen: true });
  });

  it('nimmt nur eigene Pfade als Navigationsziel an', () => {
    const nav = (href: unknown) => navigationsZiel({ typ: BERATER_NACHRICHT.navigation, href });
    expect(nav('/autoschluessel')).toBe('/autoschluessel');
    expect(nav('/shop?kategorie=zylinder#liste')).toBe('/shop?kategorie=zylinder#liste');
    for (const boese of ['//fremd.example', '/\\fremd.example', 'https://fremd.example', 'javascript:alert(1)', '/a b', '/a\nb', 42, '']) {
      expect(nav(boese), String(boese)).toBeNull();
    }
    expect(navigationsZiel({ typ: 'anderes', href: '/shop' })).toBeNull();
    expect(navigationsZiel(null)).toBeNull();
    expect(navigationsZiel('/shop')).toBeNull();
  });

  it('erkennt die Bitte zu schließen', () => {
    expect(willSchliessen({ typ: BERATER_NACHRICHT.schliessen })).toBe(true);
    expect(willSchliessen({ typ: BERATER_NACHRICHT.navigation })).toBe(false);
    expect(willSchliessen(undefined)).toBe(false);
  });
});
