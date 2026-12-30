// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PZ88_SPEICHER } from '@/lib/bks-pz88/produkt';
import { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } from '@/lib/festartikel';
import { useCartStore } from '@/lib/store/cart';

import { Pz88Kauf } from './pz88-kauf';

/* Kaufbereich BKS PZ88 im Browser: Zwischenspeicher (REQ-35), Höchstmenge mit Kontaktweg (REQ-30), Wahl der
 * Gefahrenfunktion (Vorgabe vom 30.12.2026). Erfundene Kontaktdaten (G4). */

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
const OHNE = 'Ohne Gefahrenfunktion';
const MIT = 'Mit beidseitiger Gefahrenfunktion';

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
  gefahr: auswahl('3. Gefahrenfunktion').value,
  zusatz: auswahl('4. Zusatzschlüssel').value,
  menge: menge().value,
});
function allesWaehlen() {
  setzen(auswahl('1. Zylindergröße'), GROESSE);
  setzen(auswahl('2. Schließart'), 'Gleichschließend');
  setzen(auswahl('3. Gefahrenfunktion'), MIT);
  setzen(auswahl('4. Zusatzschlüssel'), '2');
  setzen(menge(), '5');
}
const WAHL = { groesse: GROESSE, schliessart: 'Gleichschließend', gefahr: MIT, zusatz: '2', menge: '5' };
const START = { groesse: '', schliessart: 'Verschiedenschließend', gefahr: OHNE, zusatz: '0', menge: '1' };

describe('Pz88Kauf: Zwischenspeicher (REQ-35)', () => {
  it('beginnt ohne Hinweis mit der Startwahl', () => {
    expect(gewaehlt()).toEqual(START);
    expect(text()).not.toContain(WIEDERHERGESTELLT);
  });

  it('behält Größe, Schließart, Gefahrenfunktion, Zusatzschlüssel und Stückzahl beim Neuladen und bei der Rückkehr', () => {
    allesWaehlen();
    const suche = window.location.search;
    expect(suche).toBe('?groesse=31-40&schliessart=2&gefahr=2');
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
    expect(gewaehlt()).toEqual(START);
    expect(text()).not.toContain(WIEDERHERGESTELLT);
    expect(window.localStorage.getItem(PZ88_SPEICHER)).toBeNull();
    expect(window.location.search).toBe('');
  });

  it('die Adresse gewinnt: Ein Link auf eine andere Größe beginnt mit einem Stück ohne Zusatzschlüssel', () => {
    allesWaehlen();
    oeffnen('?groesse=50-50');
    expect(gewaehlt()).toEqual({ ...START, groesse: '50/50 mm (100 mm gesamt)' });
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
    // 31,90 € gleichschließend mit Gefahrenfunktion plus zwei Zusatzschlüssel zu 7,90 €.
    expect(useCartStore.getState().items).toMatchObject([
      { kind: 'standard', variantId: 'pz88-31-40-gs-ngf', qty: 5, zusatzschluessel: 2, unitPriceCents: 4770 },
    ]);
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

describe('Pz88Kauf: Gefahrenfunktion (Vorgabe vom 30.12.2026)', () => {
  const optionen = () => [...auswahl('3. Gefahrenfunktion').options].map((o) => o.value);

  it('ist ab 31/31 mm wählbar und ändert Preis und Ausführung im Warenkorb', () => {
    setzen(auswahl('1. Zylindergröße'), '31/31 mm (62 mm gesamt)');
    setzen(auswahl('2. Schließart'), 'Gleichschließend');
    expect(optionen()).toEqual([OHNE, MIT]);
    expect(text()).toContain('24,90 €');
    setzen(auswahl('3. Gefahrenfunktion'), MIT);
    expect(text()).toContain('26,90 €');
    act(() => knopf('In den Warenkorb').click());
    expect(useCartStore.getState().items).toMatchObject([{ variantId: 'pz88-31-31-gs-ngf', unitPriceCents: 2690 }]);
  });

  it('bietet bei 27 mm nur „Ohne“ an, sagt die Umstellung und nennt den Servicezylinder', () => {
    setzen(auswahl('1. Zylindergröße'), GROESSE);
    setzen(auswahl('3. Gefahrenfunktion'), MIT);
    expect(behaelter.querySelector('a[href="/bks-pz-88/einzelschliessung"]')).toBeNull();
    setzen(auswahl('1. Zylindergröße'), '27/40 mm (67 mm gesamt)');
    expect(optionen()).toEqual([OHNE]);
    expect(text()).toContain('Bei Größen mit 27 mm gibt es nur die Ausführung ohne Gefahrenfunktion. Wir haben das für Sie umgestellt.');
    expect(behaelter.querySelector('a[href="/bks-pz-88/einzelschliessung"]')).not.toBeNull();
    expect(text()).toContain('22,90 €');
  });
});
