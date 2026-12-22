// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Allgemeiner Konfigurator über der Höchstzahl des Katalogs (REQ-30): Eingabe, Plus und „Weitere Tür hinzufügen“ enden
 * nicht still, sondern öffnen den Dialog der Zylindersysteme mit E-Mail und WhatsApp. Die Zahl kommt aus dem Katalog.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/gleichschliessende-zylinder/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { VERSANDPARTNER_SATZ } = await import('@/lib/versand/versandpartner');
const { Konfigurator } = await import('./konfigurator');
const { auswahlZeilen } = await import('./kern');

// Erfundene Kontaktdaten (G4); 12 statt der heutigen Zahl, damit eine feste 30 im Code auffiele.
const KONTAKT = { email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' };
const KATALOG = { ...defaults.cylinderCatalog(), maxCylinders: 12 };

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<Konfigurator catalog={KATALOG} sonderanfrage={KONTAKT} />);
  });
});
afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  window.localStorage.clear();
});

const leer = (t: string | null | undefined) => (t ?? '').replace(/\s+/g, ' ');
const text = () => leer(behaelter.textContent);
const knopf = (name: string) => [...behaelter.querySelectorAll('button')].find((b) => leer(b.textContent).trim() === name)!;
const klick = (el: HTMLElement) => act(() => el.click());
const dialog = () => behaelter.querySelector('dialog')!;
const stueckzahl = (nr = 1) => behaelter.querySelector<HTMLInputElement>(`input[aria-label="Stückzahl Position ${nr}"]`)!;
function tippen(el: HTMLInputElement, wert: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, wert);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('Höchstzahl des Katalogs', () => {
  it('200 getippt: Feld auf 12, Dialog mit Rückfrage und beiden Wegen, danach die Zeile unter der Liste', () => {
    expect(text()).toContain('Bisher 1 von 12 möglichen Zylindern.');
    tippen(stueckzahl(), '200');
    expect(stueckzahl().value).toBe('12');
    expect(dialog().open).toBe(true);
    expect(leer(dialog().textContent)).toContain('Mehr als 12 Stück?');
    expect(leer(dialog().textContent)).toContain('Sie haben 200 eingegeben. War das ein Tippfehler? Wir haben die Stückzahl auf 12 gesetzt.');
    expect(leer(dialog().textContent)).toContain('Schreiben Sie uns kurz per E-Mail oder WhatsApp.');
    const ziele = [...dialog().querySelectorAll('a')].map((a) => leer(decodeURIComponent(a.href)));
    const nachricht =
      'Hallo SCHLÜSSELMACHER24, ich brauche mehr als 12 Zylinder mit gleicher Schließung und hätte gern ein Angebot. '
      + 'Meine Auswahl bisher: 200 × Doppelzylinder, Standardfunktion, außen 35 mm, innen 35 mm';
    expect(ziele).toEqual([
      `mailto:werkstatt@example.org?subject=Angebot für mehr als 12 Zylinder mit gleicher Schließung&body=${nachricht}`,
      expect.stringContaining(`phone=4915123456789&text=${nachricht}`),
    ]);
    klick(knopf('Weiter mit 12 Stück'));
    expect(dialog().open).toBe(false);
    expect(behaelter.querySelectorAll('[data-mengen-hinweis]')).toHaveLength(1);
    expect(knopf('Weiter').disabled).toBe(false);
  });

  it('genau 12 öffnet nichts; Plus und „Weitere Tür hinzufügen“ führen dann in den Dialog', () => {
    tippen(stueckzahl(), '12');
    expect(dialog().open).toBe(false);
    klick(knopf('Stückzahl Position 1 erhöhen'));
    expect(dialog().open).toBe(true);
    expect(text()).not.toContain('War das ein Tippfehler?');
    klick(knopf('Weiter mit 12 Stück'));
    klick(knopf('Weitere Tür hinzufügen'));
    expect(dialog().open).toBe(true);
    expect(stueckzahl(2)).toBeNull();
  });

  it('mit zwei Türen rechnet der Dialog die übrigen Zylinder mit', () => {
    klick(knopf('Weitere Tür hinzufügen'));
    tippen(stueckzahl(1), '5');
    expect(behaelter.querySelector('[data-mengen-hinweis]')).toBeNull();
    tippen(stueckzahl(2), '40');
    expect(stueckzahl(2).value).toBe('7');
    expect(leer(dialog().textContent)).toContain('Wir haben die Stückzahl auf 7 gesetzt, zusammen mit den übrigen sind das 12 Zylinder.');
  });

  it('nennt den Versandpartner bei der Summe (REQ-49)', () => {
    expect(text()).toContain(`${VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb.`);
  });
});

describe('Auswahl für die Nachricht', () => {
  it('nennt Hersteller, Bauform, Funktion und Maße, Gleiches zusammengefasst', () => {
    const position = { uid: 'a', form: 'doppelzylinder' as const, measureAMm: 30, measureBMm: 35, functionId: 'standard' };
    const entwurf = {
      items: [{ ...position, qty: 2 }, { ...position, uid: 'b', qty: 3 }, { uid: 'c', form: 'halbzylinder' as const, measureAMm: 40, qty: 1 }],
      keyCount: 3,
      extraIds: [],
      expandable: false,
      herstellerAngabe: 'BKS',
    };
    expect(auswahlZeilen(entwurf, KATALOG).map(leer)).toEqual([
      'Hersteller: BKS',
      '5 × Doppelzylinder, Standardfunktion, außen 30 mm, innen 35 mm',
      '1 × Halbzylinder, Schlüsselseite 40 mm',
    ]);
  });
});
