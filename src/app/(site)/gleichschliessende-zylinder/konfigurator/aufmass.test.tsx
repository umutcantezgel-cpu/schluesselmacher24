// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

/* Allgemeiner Konfigurator (REQ-54): Aufmaß vor Ort am Anfang, bei den Maßen und vor dem letzten Knopf. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/gleichschliessende-zylinder/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { Konfigurator } = await import('./konfigurator');

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<Konfigurator catalog={defaults.cylinderCatalog()} />);
  });
});
afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  window.localStorage.clear();
});

const stellen = () => [...behaelter.querySelectorAll('[data-block="aufmass"]')].map((el) => el.getAttribute('data-position'));
const hilfe = () => [...behaelter.querySelectorAll('[data-block="hilfe"]')].map((el) => el.getAttribute('data-stelle'));
const knopf = (name: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!;
const klick = (el: HTMLElement) => act(() => el.click());

it('steht an drei Stellen und ersetzt den Hilfeblock bei den Maßen; der zum Preis bleibt', () => {
  // Ohne Herstellerschritt sind die Zylinder der erste Schritt: Anfang und Maße stehen dort untereinander.
  expect(stellen()).toEqual(['anfang', 'mitte']);
  expect(hilfe()).toEqual([]);
  expect(behaelter.querySelector('a[href="/gleichschliessende-zylinder#messen"]')).not.toBeNull();
  expect(behaelter.textContent).toContain('Anfrage mit Foto Ihres Zylinders');
  // Ohne veröffentlichte Nummer keine Telefonzeile.
  expect(behaelter.textContent).not.toContain('Fragen zum Maß?');

  klick(knopf('Weiter'));
  expect(stellen()).toEqual([]);
  klick(knopf('Weiter'));
  klick(knopf('Weiter'));
  klick(behaelter.querySelector<HTMLInputElement>('input[name="erweiterbar"][value="nein"]')!);
  klick(knopf('Weiter'));
  expect(stellen()).toEqual(['ende']);
  expect(hilfe()).toEqual(['preis']);
  // Zwischen den beiden Kästen stehen die Knöpfe zum Prüfen und Verwerfen.
  const bloecke = [...behaelter.querySelectorAll('[data-block], button')].map((el) => el.getAttribute('data-block') ?? el.textContent?.trim());
  const ab = bloecke.indexOf('aufmass');
  expect(bloecke.slice(ab, ab + 4)).toEqual(['aufmass', 'Maße noch einmal prüfen', 'Zusammenstellung verwerfen', 'hilfe']);
  expect(behaelter.querySelector('[data-block="aufmass"]')!.compareDocumentPosition(knopf('In den Warenkorb')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
