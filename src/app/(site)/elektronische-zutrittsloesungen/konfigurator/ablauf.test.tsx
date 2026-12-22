// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ZutrittData } from '@/lib/projektanfrage/zutritt';
import type { SummarySection } from '@/lib/types';
import { ZUTRITT_EINGABE as EINGABE } from '@/test/projektanfrage-eingaben';

/*
 * Zutrittskonfigurator im DOM: Aufmaß-Hinweis an drei Stellen (REQ-54) und die Anrede bis zu den gesendeten Daten
 * (REQ-58). Es wird nichts gesendet; alle Daten sind erfunden (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const gesendet = vi.hoisted(() => ({ letzte: null as null | { contact: { salutation?: string }; summary: SummarySection[] } }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/elektronische-zutrittsloesungen/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/actions/records', () => ({
  submitRecord: async (eingabe: { contact: { salutation?: string }; summary: SummarySection[] }) => {
    gesendet.letzte = eingabe;
    return { ok: true, reference: 'SM24-P-2026-0001', notices: [] };
  },
}));
vi.mock('@/components/forms/formular-schutz', () => ({
  useFormularSchutz: () => ({ daten: async () => ({ start: '', website: '' }), antwortBeachten: () => {} }),
  SchutzFelder: () => null,
}));

const { ZutrittKonfigurator } = await import('./zutritt-konfigurator');

const SPEICHER = 'sm24:flow:zutritt-konfigurator';
const SCHRITTE = ['objekt', 'umfang', 'medien', 'verwaltung', 'berechtigungen', 'standorte', 'integration', 'tueren', 'service', 'unterlagen', 'zusammenfassung'];

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.history.replaceState(null, '');
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  gesendet.letzte = null;
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});
afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
});

function oeffnen(stepId: string, teil: Partial<ZutrittData> = {}) {
  window.localStorage.setItem(SPEICHER, JSON.stringify({ version: 1, stepId, data: { ...EINGABE, ...teil } }));
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<ZutrittKonfigurator retention={{ floorPlans: 30, objectPhotos: 30 }} />);
  });
}
const anrede = () => [...behaelter.querySelectorAll('label')].find((l) => l.textContent === 'Anrede (freiwillig)')?.control as HTMLSelectElement;

describe('Aufmaß-Hinweis im Zutrittskonfigurator (REQ-54)', () => {
  it('steht am Anfang, bei den Türen und vor dem Absenden, sonst nicht', () => {
    const stellen = SCHRITTE.map((schritt) => {
      oeffnen(schritt);
      const gefunden = [...behaelter.querySelectorAll<HTMLElement>('[data-block="aufmass"]')].map((el) => el.dataset.position);
      act(() => wurzel?.unmount());
      wurzel = null;
      return [schritt, gefunden];
    });
    expect(Object.fromEntries(stellen)).toEqual({
      ...Object.fromEntries(SCHRITTE.map((schritt) => [schritt, []])),
      objekt: ['anfang'],
      tueren: ['mitte'],
      zusammenfassung: ['ende'],
    });
  });

  it('liegt in keinem Schritt neben dem Hilfeblock', () => {
    for (const schritt of ['objekt', 'tueren', 'zusammenfassung']) {
      oeffnen(schritt);
      expect(behaelter.querySelector('[data-block="hilfe"]'), schritt).toBeNull();
      act(() => wurzel?.unmount());
      wurzel = null;
    }
  });
});

describe('Anrede im Zutrittskonfigurator (REQ-58)', () => {
  it('sendet „Divers“ als Angabe, die Zusammenfassung nennt nur den Namen', async () => {
    oeffnen('zusammenfassung', { anrede: '' });
    expect(anrede().value).toBe('');
    act(() => {
      anrede().value = 'Divers';
      anrede().dispatchEvent(new Event('change', { bubbles: true }));
    });
    const knopf = [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Kostenlos anfragen');
    await act(async () => knopf?.click());
    expect(gesendet.letzte?.contact.salutation).toBe('Divers');
    expect(gesendet.letzte?.summary.at(-1)?.rows[0]).toEqual({ label: 'Name', value: 'Max Mustermann' });
    expect(behaelter.textContent).not.toContain('Divers');
  });

  it('ohne Anrede geht nichts mit', async () => {
    oeffnen('zusammenfassung', { anrede: '' });
    const knopf = [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Kostenlos anfragen');
    await act(async () => knopf?.click());
    expect(gesendet.letzte?.contact.salutation).toBeUndefined();
  });
});
