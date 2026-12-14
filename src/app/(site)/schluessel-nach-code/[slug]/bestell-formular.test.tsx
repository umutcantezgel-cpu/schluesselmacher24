// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../../content/code-lines.json';
import type { CodeLine } from '@/lib/types';
import { useCartStore } from '@/lib/store/cart';

import { BestellFormular, type BestellFormularProps } from './bestell-formular';

/*
 * Bestellbox einer Codelinie (A-110, Plan E1-06, E1-07 Codeteil, E2-05 Codeteil): Reihenfolge der Box, Sperrgrund
 * am Knopf, Berechtigungsnachweis vor dem Knopf (R13), Pflichtzusatz an der Zwischensumme (R9) und die Kaufleiste.
 * Erfundene Testdaten aus der Musterlinie (G4). Der Foto-Upload ist ersetzt; die Absendefunktion des Warenkorbs
 * wird beobachtet und nicht ausgeführt.
 */

vi.mock('@/components/forms/photo-upload-voll', async () => {
  const { createElement } = await import('react');
  return {
    // Ersatz für das Foto-Feld: ein Knopf, der eine fertig hochgeladene Testdatei meldet (G4, G5).
    PhotoUploadAlleZeichnungen: ({ label, onChange }: { label: string; onChange: (next: unknown[]) => void }) =>
      createElement(
        'button',
        {
          type: 'button',
          onClick: () =>
            onChange([
              {
                id: 'foto-test',
                name: 'karte.jpg',
                sizeBytes: 2048,
                mimeType: 'image/jpeg',
                previewUrl: 'blob:test',
                status: 'fertig',
                storageKey: 'testablage',
                uploadToken: 'testtoken',
              },
            ]),
        },
        `Foto wählen (${label})`,
      ),
  };
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const MUSTER = (codeLinesJson as CodeLine[])[0];
/** Pflichtkarte und Staffel, damit Staffel, Nachweis und Zwischensumme auf der Seite stehen. */
const LINIE: CodeLine = {
  ...MUSTER,
  photoUpload: 'pflicht',
  priceCents: 800,
  bulkPrices: [{ minQty: 5, priceCents: 700 }],
  maxQty: 20,
};

type CodeEingabe = Parameters<ReturnType<typeof useCartStore.getState>['addCodeKey']>[0];

const ORIGINAL_ADD_CODE_KEY = useCartStore.getState().addCodeKey;
const ORIGINAL_IO = globalThis.IntersectionObserver;
const ORIGINAL_MATCH_MEDIA = window.matchMedia;
const ORIGINAL_SCROLL_INTO_VIEW = Element.prototype.scrollIntoView;

/** Rückrufe der Beobachter; der Test löst sie aus, als wäre der Kaufknopf aus dem Bild gescrollt. */
let beobachterRueckrufe: IntersectionObserverCallback[] = [];

class BeobachterProbe {
  constructor(rueckruf: IntersectionObserverCallback) {
    beobachterRueckrufe.push(rueckruf);
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;
let spy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  beobachterRueckrufe = [];
  globalThis.IntersectionObserver = BeobachterProbe as unknown as typeof IntersectionObserver;
  window.matchMedia = ((abfrage: string) => ({
    matches: false,
    media: abfrage,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  Element.prototype.scrollIntoView = vi.fn();
  spy = vi.fn<(eingabe: CodeEingabe) => void>();
  useCartStore.setState({ addCodeKey: spy as unknown as typeof ORIGINAL_ADD_CODE_KEY });
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  globalThis.IntersectionObserver = ORIGINAL_IO;
  window.matchMedia = ORIGINAL_MATCH_MEDIA;
  Element.prototype.scrollIntoView = ORIGINAL_SCROLL_INTO_VIEW;
  useCartStore.setState({ addCodeKey: ORIGINAL_ADD_CODE_KEY });
  useCartStore.getState().clear();
});

function rendern(extra: Partial<BestellFormularProps> = {}) {
  act(() => {
    wurzel ??= createRoot(behaelter);
    wurzel.render(<BestellFormular line={LINIE} {...extra} />);
  });
}

/** Schreibt einen Wert in ein Eingabefeld, so wie es der Browser für React tut. */
function tippe(feld: HTMLInputElement, wert: string) {
  const setzen = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  act(() => {
    setzen?.call(feld, wert);
    feld.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

/** Die Kaufbox meldet, dass der Kaufknopf aus dem Bild ist; dann erscheint die Kaufleiste. */
function kaufknopfAusDemBild() {
  act(() => {
    for (const rueckruf of beobachterRueckrufe) {
      rueckruf([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver);
    }
  });
}

function knopfMitText(text: string, bereich: ParentNode | null = behaelter): HTMLButtonElement | undefined {
  return Array.from(bereich?.querySelectorAll('button') ?? []).find((knopf) =>
    knopf.textContent?.trim().startsWith(text),
  );
}

function codeFeld(): HTMLInputElement {
  const feld = behaelter.querySelector<HTMLInputElement>(`input[placeholder="${LINIE.codeExample}"]`);
  if (!feld) throw new Error('Codefeld nicht gefunden');
  return feld;
}

function fotoWaehlen() {
  const knopf = knopfMitText('Foto wählen');
  if (!knopf) throw new Error('Foto-Ersatz nicht gefunden');
  act(() => knopf.click());
}

describe('Bestellbox: Sperrgrund, Nachweis und Reihenfolge (A-110, R13)', () => {
  it('Knopf ist gesperrt, und der Sperrgrund steht über aria-describedby am Knopf', () => {
    rendern();
    const knopf = knopfMitText('In den Warenkorb');
    expect(knopf).toBeDefined();
    expect(knopf?.disabled).toBe(true);
    const sperrId = knopf?.getAttribute('aria-describedby');
    expect(sperrId).toBeTruthy();
    expect(document.getElementById(sperrId ?? '')?.textContent).toContain(
      'Bitte tragen Sie zuerst den Schlüsselcode ein.',
    );
  });

  it('die Stückzahl hat ein sichtbares Label und die Höchstmenge direkt über dem Mengenwähler (A-110)', () => {
    rendern();
    const feld = behaelter.querySelector<HTMLInputElement>('input[inputmode="numeric"]');
    expect(feld).not.toBeNull();
    const label = behaelter.querySelector<HTMLLabelElement>(`label[for="${feld?.id}"]`);
    expect(label?.textContent?.trim()).toBe('Stückzahl');
    const hinweis = document.getElementById(feld?.getAttribute('aria-describedby') ?? '');
    expect(hinweis?.textContent).toBe('Höchstens 20 Stück je Bestellung.');
    // Label und Hinweis stehen vor dem Mengenwähler, die Zwischensumme danach.
    const gruppe = behaelter.querySelector('[aria-label="Mengenwähler"]');
    expect(label && gruppe && label.compareDocumentPosition(gruppe) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(hinweis && gruppe && hinweis.compareDocumentPosition(gruppe) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const summe = Array.from(behaelter.querySelectorAll('dt')).find((dt) => dt.textContent === 'Zwischensumme');
    expect(gruppe && summe && gruppe.compareDocumentPosition(summe) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('der Berechtigungsnachweis steht vor dem Knopf (R13)', () => {
    rendern();
    const ueberschrift = Array.from(behaelter.querySelectorAll('h3')).find(
      (h) => h.textContent === 'Berechtigungsnachweis',
    );
    const knopf = knopfMitText('In den Warenkorb');
    expect(ueberschrift).toBeDefined();
    expect(knopf).toBeDefined();
    expect(ueberschrift!.compareDocumentPosition(knopf!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('mit gültigem Code, aber ohne Foto nennt der Sperrgrund das Foto und der Knopf bleibt gesperrt', () => {
    rendern();
    tippe(codeFeld(), LINIE.codeExample);
    const knopf = knopfMitText('In den Warenkorb');
    expect(knopf?.disabled).toBe(true);
    const sperrId = knopf?.getAttribute('aria-describedby');
    expect(document.getElementById(sperrId ?? '')?.textContent).toContain(
      'Bitte fügen Sie noch das Foto Ihrer Sicherungskarte hinzu.',
    );
  });

  it('der Pflichtzusatz steht direkt nach der Zwischensumme (R9)', () => {
    rendern();
    const zwischensumme = Array.from(behaelter.querySelectorAll('dt')).find(
      (dt) => dt.textContent === 'Zwischensumme',
    );
    const liste = zwischensumme?.closest('dl');
    expect(liste?.nextElementSibling?.textContent).toContain('19\u00a0% USt.');
  });

  it('Lieferzeit erscheint nur, wenn sie übergeben wird', () => {
    rendern();
    expect(behaelter.textContent).not.toContain('Lieferzeit');
    rendern({ lieferzeit: '3 bis 5 Werktage' });
    expect(behaelter.textContent).toContain('Lieferzeit 3 bis 5 Werktage');
  });

  it('Zahlarten erscheinen aus den übergebenen Angaben', () => {
    rendern({ zahlarten: ['Kreditkarte', 'PayPal'] });
    expect(behaelter.textContent).toContain('Online bezahlen mit: Kreditkarte · PayPal');
  });
});

describe('Bestellbox: Knopf und Warenkorb (A-110)', () => {
  it('mit gültigem Code und Foto legt der Knopf der Box die Position genau einmal hinein', async () => {
    rendern();
    tippe(codeFeld(), LINIE.codeExample);
    fotoWaehlen();
    const knopf = knopfMitText('In den Warenkorb');
    expect(knopf?.disabled).toBe(false);
    await act(async () => {
      knopf?.click();
      await new Promise((weiter) => setTimeout(weiter, 0));
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toMatchObject({ codeLineId: LINIE.id, code: LINIE.codeExample, qty: 1 });
  });
});

describe('Kaufleiste am Smartphone (A-110, E1-07)', () => {
  it('ohne Code: „Code eingeben“ springt zur Box und setzt den Fokus auf das Codefeld', () => {
    rendern();
    kaufknopfAusDemBild();
    const leiste = behaelter.querySelector<HTMLElement>('.sm24-eigene-leiste');
    const sprung = leiste ? knopfMitText('Code eingeben', leiste) : undefined;
    expect(sprung).toBeDefined();
    act(() => sprung?.click());
    expect(document.activeElement).toBe(codeFeld());
  });

  it('gültiger Code ohne Pflichtfoto: „Nachweis ergänzen“ springt zum Nachweis und setzt dort den Fokus (R13)', () => {
    rendern();
    kaufknopfAusDemBild();
    tippe(codeFeld(), LINIE.codeExample);
    const leiste = behaelter.querySelector<HTMLElement>('.sm24-eigene-leiste');
    expect(leiste ? knopfMitText('Code eingeben', leiste) : undefined).toBeUndefined();
    expect(leiste ? knopfMitText('In den Warenkorb', leiste) : undefined).toBeUndefined();
    const sprung = leiste ? knopfMitText('Nachweis ergänzen', leiste) : undefined;
    expect(sprung).toBeDefined();
    const scrollen = Element.prototype.scrollIntoView as unknown as ReturnType<typeof vi.fn>;
    scrollen.mockClear();
    act(() => sprung?.click());
    const bereich = document.activeElement as HTMLElement | null;
    expect(bereich?.tagName).toBe('SECTION');
    expect(bereich?.querySelector('h3')?.textContent).toBe('Berechtigungsnachweis');
    expect(scrollen.mock.instances[0]).toBe(bereich);
    // Mit Foto wird aus dem Sprung die direkte Handlung.
    fotoWaehlen();
    const nachher = behaelter.querySelector<HTMLElement>('.sm24-eigene-leiste');
    expect(nachher ? knopfMitText('Nachweis ergänzen', nachher) : undefined).toBeUndefined();
    expect(nachher ? knopfMitText('In den Warenkorb', nachher) : undefined).toBeDefined();
  });

  it('mit gültigem Code und Foto ruft „In den Warenkorb“ dieselbe Aktion auf, ohne Bestätigung im Knopf', async () => {
    rendern();
    kaufknopfAusDemBild();
    tippe(codeFeld(), LINIE.codeExample);
    fotoWaehlen();
    const leiste = behaelter.querySelector<HTMLElement>('.sm24-eigene-leiste');
    const knopf = leiste ? knopfMitText('In den Warenkorb', leiste) : undefined;
    expect(knopf).toBeDefined();
    await act(async () => {
      knopf?.click();
      await new Promise((weiter) => setTimeout(weiter, 0));
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toMatchObject({ codeLineId: LINIE.id, code: LINIE.codeExample, qty: 1 });
    // ausfuehren() meldet false; die Bestätigung kommt aus dem Formular, nicht aus dem Knopf der Leiste.
    const leisteNachher = behaelter.querySelector<HTMLElement>('.sm24-eigene-leiste');
    expect(leisteNachher).not.toBeNull();
    expect(knopfMitText('In den Warenkorb', leisteNachher)).toBeDefined();
    expect(leisteNachher?.textContent).not.toContain('Im Warenkorb');
  });
});
