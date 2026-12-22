// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PZ88_SPEICHER } from '@/lib/bks-pz88/produkt';
import { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } from '@/lib/festartikel';
import { useCartStore } from '@/lib/store/cart';

import { Pz88Kauf } from './pz88-kauf';

/* Kaufbereich BKS PZ88 im Browser: Zwischenspeicher (REQ-35), Höchstmenge mit Kontaktweg (REQ-30), feste
 * Gefahrenfunktion (REQ-23). Erfundene Kontaktdaten (G4). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/bks-pz-88',
  useSearchParams: () => new URLSearchParams(),
}));

const artikel = FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;
const KONTAKT = { email: 'test@example.org', whatsapp: '+49 170 0000000' };
const WIEDERHERGESTELLT = 'Zuletzt gespeicherte Auswahl wiederhergestellt.';
const GROESSE = '31/40 mm (71 mm gesamt)';

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

function abbauen() {
  act(() => wurzel?.unmount());
  wurzel = null;
}
function oeffnen(suche = '') {
  abbauen();
  window.history.replaceState(null, '', `/bks-pz-88${suche}`);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<Pz88Kauf artikel={artikel} sonderanfrage={KONTAKT} />);
  });
}

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.getState().clear();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  oeffnen();
});

afterEach(() => {
  abbauen();
  behaelter.remove();
});

const text = () => (behaelter.textContent ?? '').replace(/\u00a0/g, ' ');
const auswahl = (name: string) => {
  const label = [...behaelter.querySelectorAll('label')].find((l) => l.textContent?.includes(name))!;
  return behaelter.querySelector<HTMLSelectElement>(`#${CSS.escape(label.htmlFor)}`)!;
};
const menge = () => behaelter.querySelector<HTMLInputElement>('input[aria-label="Stückzahl"]')!;
function setzen(feld: HTMLInputElement | HTMLSelectElement, wert: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(feld), 'value')!.set!.call(feld, wert);
    feld.dispatchEvent(new Event(feld instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  });
}
const knopf = (name: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!;
const gewaehlt = () => ({
  groesse: auswahl('1. Zylindergröße').value,
  schliessart: auswahl('2. Schließart').value,
  zusatz: auswahl('3. Zusatzschlüssel').value,
  menge: menge().value,
});
function allesWaehlen() {
  setzen(auswahl('1. Zylindergröße'), GROESSE);
  setzen(auswahl('2. Schließart'), 'Gleichschließend');
  setzen(auswahl('3. Zusatzschlüssel'), '2');
  setzen(menge(), '5');
}
const WAHL = { groesse: GROESSE, schliessart: 'Gleichschließend', zusatz: '2', menge: '5' };

describe('Pz88Kauf: Zwischenspeicher (REQ-35)', () => {
  it('beginnt ohne Hinweis mit der Startwahl', () => {
    expect(gewaehlt()).toEqual({ groesse: '', schliessart: 'Verschiedenschließend', zusatz: '0', menge: '1' });
    expect(text()).not.toContain(WIEDERHERGESTELLT);
  });

  it('behält Größe, Schließart, Zusatzschlüssel und Stückzahl beim Neuladen und bei der Rückkehr', () => {
    allesWaehlen();
    const suche = window.location.search;
    expect(suche).toBe('?groesse=31-40&schliessart=2');
    // Neuladen mit der Adresse, dann Rückkehr über einen Link ohne Parameter.
    for (const adresse of [suche, '']) {
      oeffnen(adresse);
      expect(gewaehlt()).toEqual(WAHL);
      expect(text()).toContain(WIEDERHERGESTELLT);
    }
  });

  it('„Neu wählen“ setzt alles zurück und leert den Speicher', () => {
    allesWaehlen();
    oeffnen();
    act(() => knopf('Neu wählen').click());
    expect(gewaehlt()).toEqual({ groesse: '', schliessart: 'Verschiedenschließend', zusatz: '0', menge: '1' });
    expect(text()).not.toContain(WIEDERHERGESTELLT);
    expect(window.localStorage.getItem(PZ88_SPEICHER)).toBeNull();
    expect(window.location.search).toBe('');
  });

  it('die Adresse gewinnt: Ein Link auf eine andere Größe beginnt mit einem Stück ohne Zusatzschlüssel', () => {
    allesWaehlen();
    oeffnen('?groesse=50-50');
    expect(gewaehlt()).toEqual({ groesse: '50/50 mm (100 mm gesamt)', schliessart: 'Verschiedenschließend', zusatz: '0', menge: '1' });
    expect(text()).not.toContain(WIEDERHERGESTELLT);
  });

  it('kaputter Speicher führt zur Startwahl', () => {
    window.localStorage.setItem(PZ88_SPEICHER, '{kaputt');
    oeffnen();
    expect(gewaehlt().groesse).toBe('');
    expect(text()).not.toContain(WIEDERHERGESTELLT);
  });

  it('leert den Speicher nach dem Hinzufügen; die Wahl bleibt bis dahin sichtbar', () => {
    allesWaehlen();
    oeffnen();
    act(() => knopf('In den Warenkorb').click());
    expect(useCartStore.getState().items).toMatchObject([{ kind: 'standard', variantId: 'pz88-31-40-gs-ngf', qty: 5, zusatzschluessel: 2 }]);
    expect(window.localStorage.getItem(PZ88_SPEICHER)).toBeNull();
    expect(gewaehlt()).toMatchObject({ groesse: GROESSE, schliessart: 'Gleichschließend' });
    oeffnen();
    expect(gewaehlt().groesse).toBe('');
  });
});

describe('Pz88Kauf: Höchstmenge (REQ-30)', () => {
  it('nennt erst bei 20 Stück den Weg zum Angebot, mit E-Mail und WhatsApp; 200 getippt ergibt 20', () => {
    setzen(auswahl('1. Zylindergröße'), GROESSE);
    setzen(menge(), '19');
    expect(text()).not.toContain('Benötigen Sie mehr als 20 Stück?');
    setzen(menge(), '200');
    act(() => menge().dispatchEvent(new Event('focusout', { bubbles: true })));
    expect(menge().value).toBe('20');
    expect(text()).toContain('Benötigen Sie mehr als 20 Stück? Schreiben Sie uns kurz per E-Mail oder WhatsApp.');
    expect(behaelter.querySelector('a[href^="mailto:test@example.org"]')).not.toBeNull();
    expect(behaelter.querySelector('a[href*="phone=491700000000"]')).not.toBeNull();
  });
});

describe('Pz88Kauf: Gefahrenfunktion (REQ-23)', () => {
  it('ist eine feste Zeile, keine Auswahl; der Warenkorb bekommt nur Ausführungen mit Gefahrenfunktion', () => {
    expect(text()).toContain('Gefahrenfunktion: beidseitig, immer dabei');
    expect(behaelter.querySelectorAll('select')).toHaveLength(3);
    for (const option of auswahl('1. Zylindergröße').options) expect(option.value).not.toContain('27/');
    expect(behaelter.querySelector('a[href="/bks-pz-88/einzelschliessung"]')).not.toBeNull();
  });
});
