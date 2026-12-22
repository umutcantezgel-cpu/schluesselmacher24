// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Allgemeiner Konfigurator mit der Herstellerangabe ABUS (REQ-24: „nicht 27/30“): 27 mm steht nicht zur Wahl, der Satz
 * nennt den Weg zu 28/32 bis 28/47. Wer erst 27 mm wählt und dann zu ABUS wechselt, liest es und wählt selbst neu.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/gleichschliessende-zylinder/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { ABUS_OHNE_KURZMASS } = await import('@/lib/cylinder-rules');
const { systemeFuerSperrschliessung } = await import('@/lib/konfigurator');
const { Konfigurator } = await import('./konfigurator');

const SYSTEME = systemeFuerSperrschliessung(defaults.hersteller());
const kennung = (name: string) => SYSTEME.find((s) => s.name === name)!.id;
const SPEICHER = 'sm24:flow:zylinder-konfigurator';

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<Konfigurator catalog={defaults.cylinderCatalog()} systeme={SYSTEME} />);
  });
});
afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  window.localStorage.clear();
});

const text = () => (behaelter.textContent ?? '').replace(/\s+/g, ' ');
const knopf = (name: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!;
const klick = (el: HTMLElement) => act(() => el.click());
const hersteller = (name: string) => klick(behaelter.querySelector<HTMLInputElement>(`input[name="hersteller"][value="${kennung(name)}"]`)!);
const radio = (gruppe: string, wert: string) => behaelter.querySelector<HTMLInputElement>(`input[name^="${gruppe}-"][value="${wert}"]`)!;
const masse = () => [...behaelter.querySelectorAll('select')];
const optionen = (el: HTMLSelectElement) => [...el.options].map((o) => Number(o.value));
const gespeichert = () => (JSON.parse(window.localStorage.getItem(SPEICHER)!) as { data: { items: Array<{ measureAMm: number; measureBMm?: number }> } }).data.items[0];
function waehlen(el: HTMLSelectElement, wert: string) {
  act(() => {
    el.value = wert;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('27 mm bei ABUS', () => {
  it('steht in keiner Bauform zur Wahl, der Satz führt zu ABUS Magtec', () => {
    hersteller('ABUS');
    expect(text()).not.toContain('27 mm gibt es bei ABUS nicht');
    klick(knopf('Weiter'));
    for (const form of ['doppelzylinder', 'knaufzylinder', 'halbzylinder']) {
      klick(radio('bauform', form));
      for (const feld of masse()) expect(optionen(feld), form).not.toContain(27);
      expect(text(), form).toContain(ABUS_OHNE_KURZMASS);
    }
    expect([...behaelter.querySelectorAll('a[href="/abus-magtec"]')].map((a) => a.textContent)).toEqual(['Zu ABUS Magtec']);
    expect(knopf('Weiter').disabled).toBe(false);
  });

  it('nach dem Wechsel von BKS zu ABUS: Hinweis, das Maß bleibt stehen, „Weiter“ erst nach neuer Wahl', () => {
    hersteller('BKS');
    klick(knopf('Weiter'));
    expect(text()).not.toContain('Bei ABUS');
    waehlen(masse()[0], '27');
    klick(knopf('Zurück'));

    hersteller('ABUS');
    expect(text()).toContain('27 mm gibt es bei ABUS nicht');
    expect(text()).toContain('Position 1 hat noch 27 mm. Im nächsten Schritt wählen Sie das Maß neu.');
    expect(gespeichert().measureAMm).toBe(27);

    klick(knopf('Weiter'));
    expect(masse()[0].value).toBe('');
    expect(masse()[0].getAttribute('aria-invalid')).toBe('true');
    expect(text()).toContain('Gewählt waren 27 mm. Bitte wählen Sie das Maß neu.');
    expect(knopf('Weiter').disabled).toBe(true);

    // Auch eine andere Bauform macht aus 27 mm nicht still ein anderes Maß.
    klick(radio('bauform', 'knaufzylinder'));
    expect(gespeichert().measureAMm).toBe(27);
    expect(masse()[0].value).toBe('');

    waehlen(masse()[0], '35');
    expect(text()).not.toContain('Gewählt waren');
    expect(knopf('Weiter').disabled).toBe(false);

    // Zurück bei BKS steht 27 mm wieder zur Wahl.
    klick(knopf('Zurück'));
    hersteller('BKS');
    klick(knopf('Weiter'));
    expect(optionen(masse()[0])).toContain(27);
    expect(text()).not.toContain('Bei ABUS');
  });

  it('mit der Gefahrenfunktion steht nur der Satz zu ABUS; ein geändertes Maß wird genannt', () => {
    hersteller('BKS');
    klick(knopf('Weiter'));
    waehlen(masse()[1], '27');
    klick(knopf('Zurück'));
    hersteller('ABUS');
    klick(knopf('Weiter'));
    klick(radio('funktion', 'not-gefahr'));
    expect(text()).toContain(ABUS_OHNE_KURZMASS);
    expect(text()).not.toContain('oder die Standardfunktion');
    expect(text()).toContain('Wir haben das Maß auf 30 mm geändert.');
    expect(gespeichert().measureBMm).toBe(30);
  });
});
