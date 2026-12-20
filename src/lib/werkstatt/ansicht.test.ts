// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SCHLUESSEL_WENDE } from '@/components/pixel/figuren';

import { ANSICHT_ATTRIBUT, ansichtSetzen, auftauchen, codePruefen, eintauchen, GEHEIMCODE } from './ansicht';
import { figurZellen, praegestellen } from './praegestellen';

/*
 * Werkstatt-Ansicht (A-191): Geheimcode, Prägestellen des Schlüssels und der Ablauf von Ein- und Auftauchen. Die
 * Inszenierung selbst (Leinwand) ist reines Aussehen; hier zählt, dass die Ansicht in jedem Pfad umschaltet.
 */

const lauf = vi.hoisted(() => ({ schlagzahlen: vi.fn() }));
vi.mock('./schlagzahlen', () => ({ schlagzahlen: lauf.schlagzahlen }));

const ansicht = () => document.documentElement.getAttribute(ANSICHT_ATTRIBUT);

beforeEach(() => {
  document.documentElement.dataset.bewegung = 'an';
  lauf.schlagzahlen.mockReset();
});

afterEach(() => ansichtSetzen(false));

describe('Geheimcode', () => {
  it('erkennt „sm24“ am Ende der getippten Zeichen, groß oder klein', () => {
    let puffer = '';
    let treffer = false;
    for (const taste of 'xxSm24') ({ puffer, treffer } = codePruefen(puffer, taste));
    expect(treffer).toBe(true);
    expect(puffer).toBe(GEHEIMCODE);
    expect(codePruefen('sm2', '5').treffer).toBe(false);
  });
});

describe('Prägestellen des Wendeschlüssels', () => {
  it('sieben Mulden auf dem Schaft, von der Reide zur Spitze, jede Zelle aus der Figur und nur einmal', () => {
    const schluessel = (z: { x: number; y: number; rolle: string }) => `${z.x},${z.y},${z.rolle}`;
    const zellen = new Set(figurZellen(SCHLUESSEL_WENDE).map(schluessel));
    const stellen = praegestellen(SCHLUESSEL_WENDE);
    expect(stellen).toHaveLength(7);
    expect(stellen.map((s) => s.mx)).toEqual([...stellen.map((s) => s.mx)].sort((a, b) => a - b));
    const alle = stellen.flatMap((s) => s.zellen);
    expect(new Set(alle.map(schluessel)).size).toBe(alle.length);
    for (const s of stellen) {
      expect(s.mx).toBeGreaterThan(SCHLUESSEL_WENDE.b / 2);
      expect(s.zellen.some((z) => z.rolle.startsWith('messing'))).toBe(true);
      for (const z of s.zellen) expect(zellen.has(schluessel(z))).toBe(true);
    }
    // Der Anschlag am Schaftbeginn bleibt Teil des Rohlings
    expect(alle.every((z) => z.x >= SCHLUESSEL_WENDE.b / 2)).toBe(true);
  });
});

describe('Eintauchen und Auftauchen', () => {
  it('bei Bewegung „an“ laufen die Schlagzahlen und schalten die Ansicht ein', async () => {
    lauf.schlagzahlen.mockImplementation(async ({ umschalten }: { umschalten: () => void }) => umschalten());
    await eintauchen({ x: 10, y: 20 });
    expect(lauf.schlagzahlen).toHaveBeenCalledTimes(1);
    expect(lauf.schlagzahlen.mock.calls[0][0].ursprung).toEqual({ x: 10, y: 20 });
    expect(ansicht()).toBe('an');
  });

  it('scheitert die Inszenierung, ist die Ansicht trotzdem an', async () => {
    lauf.schlagzahlen.mockRejectedValue(new Error('kein Zeichenkontext'));
    await eintauchen();
    expect(ansicht()).toBe('an');
  });

  it('ein zweiter Auslöser während des Laufs startet nichts Neues', async () => {
    let ende = () => {};
    lauf.schlagzahlen.mockImplementation(({ umschalten }: { umschalten: () => void }) => new Promise<void>((r) => (ende = () => (umschalten(), r()))));
    const erster = eintauchen();
    const zweiter = eintauchen();
    await zweiter;
    await vi.waitFor(() => expect(lauf.schlagzahlen).toHaveBeenCalledTimes(1));
    ende();
    await erster;
    expect(lauf.schlagzahlen).toHaveBeenCalledTimes(1);
    expect(ansicht()).toBe('an');
  });

  it('ruhig ohne Inszenierung: sofort hinein und sofort wieder heraus', async () => {
    document.documentElement.dataset.bewegung = 'ruhig';
    await eintauchen();
    expect(lauf.schlagzahlen).not.toHaveBeenCalled();
    expect(ansicht()).toBe('an');
    await auftauchen();
    expect(ansicht()).toBeNull();
    expect(document.querySelector('.sm24-tauchgang')).toBeNull();
  });
});
