// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import lexikon from '../../../../../content/lexikon.json';
import { ARTIKEL_ANFRAGE_LAENGE } from '@/lib/artikel';
import { PANIKFUNKTIONEN, PANIKSCHLOSS_SLUG, panikschlossAnfrage } from '@/lib/shop/panikfunktionen';
import { vorbelegungAusAdresse } from '@/lib/wege/code-anfrage';

/*
 * Panikschloss auf Anfrage (REQ-52): Auswahl E, B, D, C und „Weiß ich nicht“ mit kurzer Erklärung; die Wahl geht mit in die
 * Anfrage und steht dort unter „Objekt oder Fahrzeug“, also auch in der Zusammenfassung des Vorgangs. Gesendet wird hier
 * nichts (G5).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.stubEnv('SM24_DATA', 'json');
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => `/artikel/${PANIKSCHLOSS_SLUG}`,
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }),
  cookies: async () => ({ get: () => undefined }),
}));
vi.mock('@/lib/data/payload-adapter', () => ({
  PayloadAdapter: class {},
  payloadInstanz: async () => {
    throw new Error('Keine Datenbank in diesem Test.');
  },
}));
vi.mock('@/lib/actions/records', () => ({ submitRecord: vi.fn() }));
vi.mock('@/lib/actions/formular', () => ({ formularStarten: async () => ({ start: 'test' }) }));

const { PanikfunktionWahl } = await import('./panikfunktion-wahl');
const { default: ArtikelSeite } = await import('./page');
const { AllgemeineAnfrage } = await import('../../service-und-termin/anfrage/anfrage-formular');

const NAME = 'Panikschloss auf Anfrage';
const UEBERSICHT = { href: '/artikel/kategorie/panikschloesser', label: 'Panikschlösser' };

let wurzel: Root;
let kasten: HTMLElement;

beforeEach(() => {
  window.localStorage.clear();
  kasten = document.createElement('div');
  document.body.append(kasten);
  wurzel = createRoot(kasten);
});

afterEach(async () => {
  await act(async () => wurzel.unmount());
  kasten.remove();
});

const optionen = () => [...kasten.querySelectorAll<HTMLInputElement>('input[name="panikfunktion"]')];
const anfrage = () => {
  const link = kasten.querySelector<HTMLAnchorElement>('a[href*="/service-und-termin/anfrage"]')!;
  return vorbelegungAusAdresse(new URL(link.getAttribute('href')!, 'https://beispiel.test').searchParams.get('artikel'), ARTIKEL_ANFRAGE_LAENGE);
};

describe('Auswahl der Panikfunktion (REQ-52)', () => {
  it('bietet E, B, D, C und „Weiß ich nicht“ mit je einem Satz, C zusätzlich mit dem Hinweis des Fachberaters', () => {
    expect(PANIKFUNKTIONEN.map((f) => f.titel)).toEqual([
      'E: Wechselfunktion',
      'B: Umschaltfunktion',
      'D: Durchgangsfunktion',
      'C: Schließzwang',
      'Weiß ich nicht',
    ]);
    for (const f of PANIKFUNKTIONEN) expect(f.satz.match(/[.!?](\s|$)/g), f.id).toHaveLength(f.id === 'c' ? 2 : 1);
    // C erklärt wie E, B und D das Verhalten von außen, sonst liest es sich wie ein Türschließer.
    expect(PANIKFUNKTIONEN.find((f) => f.id === 'c')!.satz).toBe(
      'Der Drücker außen öffnet nur, solange Sie den Schlüssel gedreht halten. Sehr selten verwendet, die Tür wird zwangsläufig geschlossen.',
    );
  });

  it('nennt E, B, D und C so wie das Lexikon', () => {
    const eintrag = lexikon.find((e) => e.id === 'panikfunktion')!.text.join(' ');
    for (const id of ['e', 'b', 'd']) {
      const [buchstabe, name] = PANIKFUNKTIONEN.find((f) => f.id === id)!.titel.split(': ');
      expect(eintrag, id).toContain(`Bei ${buchstabe}, der ${name},`);
    }
    expect(eintrag).toContain('Bei C, dem Schließzwang, öffnet der Außendrücker nur, solange Sie den Schlüssel in Öffnungsstellung halten.');
  });

  it('wählt „Weiß ich nicht“ vor und nimmt jede Wahl in die Anfrage mit', async () => {
    await act(async () => wurzel.render(<PanikfunktionWahl artikel={NAME} uebersicht={UEBERSICHT} />));
    expect(optionen().map((o) => o.value)).toEqual(['e', 'b', 'd', 'c', 'unklar']);
    expect(optionen().filter((o) => o.checked).map((o) => o.value)).toEqual(['unklar']);
    expect(anfrage()).toBe('Panikschloss auf Anfrage - Panikfunktion noch unklar');

    for (const f of PANIKFUNKTIONEN) {
      await act(async () => optionen().find((o) => o.value === f.id)!.click());
      expect(optionen().filter((o) => o.checked).map((o) => o.value), f.id).toEqual([f.id]);
      // Nichts geht beim Bereinigen der Adresse oder an der Höchstlänge verloren.
      expect(anfrage(), f.id).toBe(panikschlossAnfrage(NAME, f.id));
    }
  });

  it('beschriftet die Gruppe und verknüpft die Erklärung', async () => {
    await act(async () => wurzel.render(<PanikfunktionWahl artikel={NAME} uebersicht={UEBERSICHT} />));
    const gruppe = kasten.querySelector('fieldset')!;
    expect(gruppe.querySelector('legend')?.textContent).toBe('Welche Panikfunktion brauchen Sie?');
    expect(document.getElementById(gruppe.getAttribute('aria-describedby')!)?.textContent).toContain('Von innen öffnet die Tür immer.');
  });

  it('steht in der Zusammenfassung der Anfrage, die an den Vorgang geht', async () => {
    const gewaehlt = panikschlossAnfrage(NAME, 'b');
    // Zwischenstand auf dem letzten Schritt: Die Seite zeigt dieselbe Zusammenfassung, die sie absendet.
    window.localStorage.setItem('sm24:flow:allgemeine-anfrage', JSON.stringify({ version: 1, stepId: 'pruefen', data: { thema: 'tuer-und-schliesstechnik' } }));
    await act(async () =>
      wurzel.render(
        <AllgemeineAnfrage
          themen={[{ key: 'tuer-und-schliesstechnik', label: 'Tür- und Schließtechnik', summary: 'Test' }]}
          fahrzeug={gewaehlt}
        />,
      ),
    );
    expect(kasten.textContent).toContain('Objekt oder Fahrzeug');
    expect(kasten.textContent).toContain('Panikschloss auf Anfrage - Panikfunktion B Umschaltfunktion');
  });
});

describe('Seite „Panikschloss auf Anfrage“ (REQ-52)', () => {
  it('zeigt Auswahl und Anfrage ohne Preis und ohne Warenkorb; andere Artikel auf Anfrage bekommen keine Auswahl', async () => {
    const seite = async (slug: string) => renderToStaticMarkup(await ArtikelSeite({ params: Promise.resolve({ slug }) }));
    const panik = await seite(PANIKSCHLOSS_SLUG);
    for (const f of PANIKFUNKTIONEN) expect(panik, f.id).toContain(f.satz);
    expect(panik).toContain(`artikel=${encodeURIComponent(panikschlossAnfrage(NAME, 'unklar'))}`);
    expect(panik).not.toContain('In den Warenkorb');
    expect(panik).not.toContain('application/ld+json">{"@context":"https://schema.org","@type":"Product"');
    expect(await seite('paniktuerverschluss-mit-stange')).not.toContain('Welche Panikfunktion brauchen Sie?');
  });
});
