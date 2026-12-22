// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../content/code-lines.json';
import type { CartItem, CodeLine } from '@/lib/types';

/*
 * Antwort zur Sicherungskarte an der Codeposition (REQ-18, E-06, R13). Ein Korb aus der Zeit vor der Pflichtfrage bleibt
 * lesbar, fragt an der Position nach und sperrt bis dahin den Weg zur Kasse. Erfundene Testdaten (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { useCartStore } = await import('@/lib/store/cart');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const LINIE = {
  ...(codeLinesJson as CodeLine[]).find((l) => l.photoUpload === 'optional')!,
  example: false,
  active: true,
  availability: 'lieferbar',
} as CodeLine;

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.getState().clear();
  behaelter = document.body.appendChild(document.createElement('div'));
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  useCartStore.getState().clear();
});

function zeige(teil: Partial<Extract<CartItem, { kind: 'code-schluessel' }>>): string {
  const basis = { kind: 'code-schluessel' as const, uid: 'ck-1', codeLineId: LINIE.id, code: LINIE.codeExample, qty: 1, unitPriceCents: LINIE.priceCents, photoRefs: [] };
  useCartStore.setState({ items: [{ ...basis, ...teil }] });
  act(() =>
    wurzel.render(
      <WarenkorbAnsicht
        shipping={defaults.settings().shipping}
        codeLines={[LINIE]}
        standardArticles={[]}
        catalog={defaults.cylinderCatalog()}
        pz88={defaults.bksPz88()}
      />,
    ),
  );
  return (behaelter.textContent ?? '').replace(/\s+/g, ' ');
}

const zurKasse = () => behaelter.querySelector('a[href="/kasse"]');

const knopf = (name: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
const antworten = (wert: string) => act(() => behaelter.querySelector<HTMLInputElement>(`input[type="radio"][name$="-karte"][value="${wert}"]`)!.click());
const uebernehmen = () => act(async () => knopf('Antwort übernehmen')!.click());
const position = () => useCartStore.getState().items[0] as Extract<CartItem, { kind: 'code-schluessel' }>;

async function ladeHoch(seite: string) {
  const eingabe = behaelter.querySelector<HTMLInputElement>(`input[id$="-karte-${seite}-gallery"]`)!;
  Object.defineProperty(eingabe, 'files', { configurable: true, value: [new File(['test'], `${seite}.jpg`, { type: 'image/jpeg' })] });
  await act(async () => {
    eingabe.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('Warenkorb: Antwort zur Sicherungskarte', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('zeigt die Antwort in Worten und lässt den Weg zur Kasse frei', () => {
    const text = zeige({ sicherungskarte: 'unklar' });
    expect(text).toContain('Sicherungskarte:weiß ich nicht, wir prüfen das vor der Fertigung');
    expect(text).not.toContain('Antwort übernehmen');
    expect(zurKasse()).not.toBeNull();
  });

  it.each([
    ['ohne Antwort', {}],
    ['mit der Antwort als Notiz', { note: 'Sicherungskarte: vorhanden, Foto liegt bei' }],
  ])('ein früherer Korb %s fragt an der Position nach und sperrt die Kasse', (_, teil) => {
    const text = zeige(teil);
    expect(text).toContain('Eine Angabe fehlt noch');
    expect(text).toContain('Gehört zu Ihrem Schlüssel eine Sicherungskarte?');
    expect(text).toContain('Bitte beantworten Sie zuerst die Frage nach der Sicherungskarte an der Position.');
    expect(zurKasse()).toBeNull();
    // Der Schlüssel ist bestellbar: kein Entfernen, kein Umweg über das Kontaktformular.
    expect(text).not.toContain('Kontaktformular');
    act(() => knopf('Zur Frage')!.click());
    expect(document.activeElement).toBe(behaelter.querySelector('input[type="radio"][value="ja"][name$="-karte"]'));
  });

  it('„Nein“ übernimmt die Antwort, löscht die alte Notiz samt Kartenfoto und gibt die Kasse frei', async () => {
    const foto = (id: string, category: 'schluesselfoto' | 'sicherungskarte') => ({ id, fileName: `${id}.jpg`, sizeBytes: 1, mimeType: 'image/jpeg', category, uploadedAt: '2026-12-22T10:00:00.000Z' });
    zeige({ note: 'Sicherungskarte: vorhanden, Foto liegt bei', photoRefs: [foto('a', 'schluesselfoto'), foto('b', 'sicherungskarte')] });
    await uebernehmen();
    expect(behaelter.querySelector('[role="alert"]')?.textContent).toContain('Bitte beantworten Sie die Frage');
    expect(position().sicherungskarte).toBeUndefined();
    antworten('nein');
    await uebernehmen();
    expect(position()).toMatchObject({ sicherungskarte: 'nein', photoRefs: [{ id: 'a' }] });
    expect(position().note).toBeUndefined();
    expect(zurKasse()).not.toBeNull();
    expect(document.activeElement?.tagName).toBe('H3');
  });

  it('„Ja“ verlangt beide Seiten der Karte und legt sie an die Position', async () => {
    let nr = 0;
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ id: String((nr += 1)), uploadToken: `schluessel-${nr}` }), { status: 200 }));
    zeige({});
    antworten('ja');
    await ladeHoch('vorderseite');
    await uebernehmen();
    expect(behaelter.textContent).toContain('Bitte fügen Sie noch die Rückseite Ihrer Sicherungskarte hinzu.');
    expect(position().sicherungskarte).toBeUndefined();
    await ladeHoch('rueckseite');
    await uebernehmen();
    expect(position()).toMatchObject({
      sicherungskarte: 'ja',
      photoRefs: [
        { category: 'sicherungskarte', steckplatz: 'sicherungskarte', storageKey: '1' },
        { category: 'sicherungskarte', steckplatz: 'sicherungskarte', storageKey: '2' },
      ],
    });
    expect(zurKasse()).not.toBeNull();
  });

  it('ist zugleich ein Artikel nicht bestellbar, bleibt der Weg über das Kontaktformular', () => {
    zeige({ note: 'Sicherungskarte: keine' });
    act(() => useCartStore.getState().addStandard({ productId: 'weg', label: 'Testartikel', shippingClass: 'zylinder', qty: 1, unitPriceCents: 100 }));
    expect(behaelter.querySelector('a[href="/service-und-termin/kontakt"]')).not.toBeNull();
  });
});
