// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../../content/code-lines.json';
import lexikonJson from '../../../../../content/lexikon.json';
import type { CodeLine } from '@/lib/types';
import { useCartStore } from '@/lib/store/cart';
import { contrastRatio } from '@/lib/visual/area-theme';
import type { SchluesselFotoFelderProps } from '@/components/autoschluessel/schluessel-fotos';
import type { PhotoUploadProps, PickedFile } from '@/components/forms/photo-upload';

import { istBriefkastenLinie } from '@/components/recht/briefkasten-hinweis';
import { KARTE_ERKLAERUNG } from '@/components/forms/karten-nachweis';
import { BestellFormular, type BestellFormularProps } from './bestell-formular';

/*
 * Bestellbox einer Codelinie (A-110, Plan E1-06, E1-07 Codeteil, E2-05 Codeteil): Reihenfolge der Box, Sperrgrund
 * am Knopf, Berechtigungsnachweis vor dem Knopf (R13), Pflichtzusatz an der Zwischensumme (R9) und die Kaufleiste.
 * Dazu Foto-Hinweis und Fotostation (REQ-16), Sicherungskarte von beiden Seiten (REQ-18) und der Haftungshinweis
 * bei Briefkästen (REQ-21). Erfundene Testdaten aus der Musterlinie (G4). Der Foto-Upload ist ersetzt; die
 * Absendefunktion des Warenkorbs wird beobachtet und nicht ausgeführt.
 */

/** Fertig hochgeladene Testdatei (G4, G5). */
function testdatei(id: string): PickedFile {
  return {
    id,
    name: `${id}.jpg`,
    sizeBytes: 2048,
    mimeType: 'image/jpeg',
    previewUrl: 'blob:test',
    status: 'fertig',
    storageKey: `ablage-${id}`,
    uploadToken: 'testtoken',
  };
}

// Ersatz für das Foto-Feld: Knöpfe, die eine fertige, eine gescheiterte oder keine Datei melden.
vi.mock('@/components/forms/photo-upload', async (original) => {
  const { createElement } = await import('react');
  return {
    ...(await original<typeof import('@/components/forms/photo-upload')>()),
    PhotoUpload: ({ id, label, schritt, error, onChange }: PhotoUploadProps) =>
      createElement(
        'div',
        null,
        createElement('button', { type: 'button', onClick: () => onChange([testdatei(id)]) }, `Foto wählen (${schritt}. ${label})`),
        createElement(
          'button',
          { type: 'button', onClick: () => onChange([{ ...testdatei(id), status: 'fehler', storageKey: undefined, uploadToken: undefined }]) },
          `Upload scheitert (${schritt}. ${label})`,
        ),
        createElement('button', { type: 'button', onClick: () => onChange([]) }, `Foto entfernen (${schritt}. ${label})`),
        error ? createElement('p', { role: 'alert' }, error) : null,
      ),
  };
});

// Die Fotostation prüft ihr eigener Test; hier zählt nur ihre Schnittstelle (fotos, onChange, pflicht, idVorsilbe).
vi.mock('@/components/autoschluessel/schluessel-fotos', async (original) => {
  const { createElement } = await import('react');
  const { SCHLUESSEL_STECKPLAETZE } = await import('@/lib/wege/nachweis');
  return {
    ...(await original<typeof import('@/components/autoschluessel/schluessel-fotos')>()),
    SchluesselFotoFelder: ({ onChange, pflicht, idVorsilbe }: SchluesselFotoFelderProps) =>
      createElement(
        'div',
        { 'data-station': idVorsilbe, 'data-pflicht': String(pflicht) },
        SCHLUESSEL_STECKPLAETZE.map((platz) =>
          createElement('button', { key: platz, type: 'button', onClick: () => onChange(platz, [testdatei(platz)]) }, `Schlüsselfoto ${platz}`),
        ),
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
/** Linie ohne Kartenpflicht: Fotos empfohlen, Karte nur auf Nachfrage. */
const FREIWILLIG: CodeLine = { ...LINIE, photoUpload: 'optional' };
const BRIEFKASTEN = (codeLinesJson as CodeLine[]).find((linie) => linie.id === 'bk-02')!;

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

function klicke(text: string) {
  const knopf = knopfMitText(text);
  if (!knopf) throw new Error(`Knopf „${text}“ nicht gefunden`);
  act(() => knopf.click());
}

/** Beide Seiten der Sicherungskarte. */
function karteWaehlen() {
  klicke('Foto wählen (1. Vorderseite');
  klicke('Foto wählen (2. Rückseite');
}

function antworte(wert: 'ja' | 'nein' | 'unklar') {
  act(() => behaelter.querySelector<HTMLInputElement>(`input[type="radio"][value="${wert}"]`)!.click());
}

/** Text des Sperrgrunds am Knopf der Box; ohne Sperre leer. */
function sperrgrund(): string {
  const ids = knopfMitText('In den Warenkorb')?.getAttribute('aria-describedby')?.split(' ') ?? [];
  return ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
}

async function inDenWarenkorb() {
  await act(async () => {
    knopfMitText('In den Warenkorb')?.click();
    await new Promise((weiter) => setTimeout(weiter, 0));
  });
}

const folgtAuf = (vorher: Element | null | undefined, nachher: Element | null | undefined) =>
  Boolean(vorher && nachher && vorher.compareDocumentPosition(nachher) & Node.DOCUMENT_POSITION_FOLLOWING);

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

  it('mit gültigem Code, aber ohne Foto nennt der Sperrgrund beide Seiten der Karte und der Knopf bleibt gesperrt', () => {
    rendern();
    tippe(codeFeld(), LINIE.codeExample);
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(true);
    expect(sperrgrund()).toContain('Bitte fügen Sie noch Vorder- und Rückseite Ihrer Sicherungskarte hinzu.');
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
    karteWaehlen();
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
    karteWaehlen();
    const nachher = behaelter.querySelector<HTMLElement>('.sm24-eigene-leiste');
    expect(nachher ? knopfMitText('Nachweis ergänzen', nachher) : undefined).toBeUndefined();
    expect(nachher ? knopfMitText('In den Warenkorb', nachher) : undefined).toBeDefined();
  });

  it('mit gültigem Code und Foto ruft „In den Warenkorb“ dieselbe Aktion auf, ohne Bestätigung im Knopf', async () => {
    rendern();
    kaufknopfAusDemBild();
    tippe(codeFeld(), LINIE.codeExample);
    karteWaehlen();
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

describe('Drei Schlüsselfotos im Code-Weg (REQ-16)', () => {
  const HINWEIS = 'Bitte Bild machen: Mit drei Fotos prüfen wir, ob Code und Schlüssel zusammenpassen.';
  const hinweis = () => Array.from(behaelter.querySelectorAll('[role="note"]')).find((e) => e.textContent?.trim() === HINWEIS);

  it('der Hinweis erscheint mit Zeichen, sobald ein Code steht, und beschreibt das Codefeld', () => {
    rendern({ line: FREIWILLIG });
    expect(hinweis()).toBeUndefined();
    tippe(codeFeld(), LINIE.codeExample);
    expect(hinweis()?.querySelector('svg')).toBeTruthy();
    const beschreibung = codeFeld().getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent);
    expect(beschreibung).toContain(HINWEIS);
    // Der Bereich steht schon vorher da, damit der Hinweis angesagt wird.
    expect(hinweis()?.closest('[aria-live="polite"]')).toBeTruthy();
  });

  it('mit einem Foto verschwindet der Hinweis samt Verweis', () => {
    rendern({ line: FREIWILLIG });
    tippe(codeFeld(), LINIE.codeExample);
    klicke('Schlüsselfoto schluessel-vorderseite');
    expect(hinweis()).toBeUndefined();
    for (const id of codeFeld().getAttribute('aria-describedby')!.split(' ')) expect(document.getElementById(id)).not.toBeNull();
  });

  it('die Station ist empfohlen, nicht Pflicht: Ohne Schlüssel genügt der Code', async () => {
    rendern({ line: FREIWILLIG });
    expect(behaelter.querySelector('[data-station]')?.getAttribute('data-pflicht')).toBe('false');
    expect(behaelter.textContent).toContain('Haben Sie keinen Schlüssel mehr? Dann genügt der Code.');
    tippe(codeFeld(), LINIE.codeExample);
    antworte('nein');
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(false);
    await inDenWarenkorb();
    expect(spy.mock.calls[0][0]).toMatchObject({ photoRefs: [], sicherungskarte: 'nein' });
  });

  it('die Fotos landen mit Steckplatz, Kennung und Einmal-Schlüssel im Warenkorb', async () => {
    rendern({ line: FREIWILLIG });
    tippe(codeFeld(), LINIE.codeExample);
    for (const platz of ['schluessel-spitze', 'schluessel-vorderseite', 'schluessel-rueckseite']) klicke(`Schlüsselfoto ${platz}`);
    antworte('nein');
    await inDenWarenkorb();
    const refs = (spy.mock.calls[0][0] as CodeEingabe).photoRefs!;
    expect(refs.map((ref) => ref.steckplatz)).toEqual(['schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']);
    for (const ref of refs) {
      expect(ref).toMatchObject({ category: 'schluesselfoto', storageKey: `ablage-${ref.steckplatz}`, uploadToken: 'testtoken' });
    }
  });

  it('Linie ohne Foto-Upload: weder Hinweis noch Station noch Kartenfrage', () => {
    rendern({ line: { ...LINIE, photoUpload: 'nein' } });
    tippe(codeFeld(), LINIE.codeExample);
    expect(hinweis()).toBeUndefined();
    expect(behaelter.querySelector('[data-station]')).toBeNull();
    expect(behaelter.querySelector('input[type="radio"]')).toBeNull();
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(false);
  });

  it('kein Videofeld ohne hinterlegtes Video', () => {
    rendern({ line: FREIWILLIG });
    expect(behaelter.querySelector('video, iframe')).toBeNull();
    expect(behaelter.textContent).not.toMatch(/video/i);
  });
});

describe('Sicherungskarte von beiden Seiten (REQ-18, R13)', () => {
  const TITEL = 'Sicherungskarte (Vorder- und Rückseite)';

  it('die Erklärung steht wörtlich im Lexikon', () => {
    const eintrag = (lexikonJson as Array<{ id: string; text: string[] }>).find((e) => e.id === 'sicherungskarte')!;
    expect(eintrag.text.join(' ').startsWith(KARTE_ERKLAERUNG)).toBe(true);
  });

  it('Linie mit Kartenpflicht: keine Frage, zwei nummerierte Plätze und die Erklärung', () => {
    rendern();
    expect(behaelter.querySelector('input[type="radio"]')).toBeNull();
    expect(behaelter.textContent).toContain(TITEL);
    expect(behaelter.textContent).toContain(KARTE_ERKLAERUNG);
    // Wie eine Karte aussieht, zeigt ein Bild daneben, als Symbolbild benannt (REQ-64).
    const kartenbild = behaelter.querySelector('section[aria-labelledby$="-titel"] figure:has(img)');
    expect(kartenbild?.querySelector('img')?.getAttribute('alt')).toMatch(/karte/i);
    expect(kartenbild?.querySelector('figcaption')?.textContent).toBe('Symbolbild');
    expect(knopfMitText('Foto wählen (1. Vorderseite der Karte)')).toBeDefined();
    expect(knopfMitText('Foto wählen (2. Rückseite der Karte)')).toBeDefined();
    expect(behaelter.textContent).toContain('Dann genügen der Code und die Sicherungskarte.');
    // Die Pflicht steht vor den freiwilligen Fotos.
    expect(folgtAuf(knopfMitText('Foto wählen (2. Rückseite der Karte)'), behaelter.querySelector('[data-station]'))).toBe(true);
  });

  it('eine Seite genügt nicht: der Sperrgrund nennt die fehlende, ohne Fehler am unberührten Platz', () => {
    rendern();
    tippe(codeFeld(), LINIE.codeExample);
    klicke('Foto wählen (1. Vorderseite');
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(true);
    expect(sperrgrund()).toContain('Bitte fügen Sie noch die Rückseite Ihrer Sicherungskarte hinzu.');
    expect(behaelter.querySelector('[role="alert"]')).toBeNull();
    klicke('Foto entfernen (1. Vorderseite');
    klicke('Foto wählen (2. Rückseite');
    expect(sperrgrund()).toContain('Bitte fügen Sie noch die Vorderseite Ihrer Sicherungskarte hinzu.');
    expect(behaelter.querySelector('[role="alert"]')?.textContent).toContain('Die Vorderseite der Sicherungskarte fehlt.');
  });

  it('ein gescheiterter Upload zählt nicht als Seite, und der Sperrgrund sagt warum (FA-QA-01-UPLOAD)', () => {
    rendern();
    tippe(codeFeld(), LINIE.codeExample);
    klicke('Foto wählen (1. Vorderseite');
    klicke('Upload scheitert (2. Rückseite');
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(true);
    expect(sperrgrund()).toContain('die Rückseite Ihrer Sicherungskarte');
    expect(sperrgrund()).toContain('konnte nicht hochgeladen werden');
  });

  it('ohne Kartenpflicht: Frage mit drei Antworten, Plätze erst bei „Ja“, dann beide Pflicht', async () => {
    rendern({ line: FREIWILLIG });
    const frage = Array.from(behaelter.querySelectorAll('legend')).find((l) => l.textContent?.startsWith('Gehört zu Ihrem Schlüssel eine Sicherungskarte?'));
    expect(frage?.textContent).toContain('(Pflichtangabe)');
    expect(frage?.closest('fieldset')?.getAttribute('aria-required')).toBe('true');
    expect(frage?.closest('fieldset')?.querySelectorAll('input[type="radio"]')).toHaveLength(3);
    expect(folgtAuf(behaelter.querySelector('[data-station]'), frage)).toBe(true);
    expect(behaelter.textContent).not.toContain(TITEL);
    tippe(codeFeld(), LINIE.codeExample);
    antworte('ja');
    expect(behaelter.textContent).toContain(TITEL);
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(true);
    karteWaehlen();
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(false);
    await inDenWarenkorb();
    const eingabe = spy.mock.calls[0][0] as CodeEingabe;
    expect(eingabe.photoRefs!.map((ref) => `${ref.category}:${ref.steckplatz}`)).toEqual(['sicherungskarte:sicherungskarte', 'sicherungskarte:sicherungskarte']);
    expect(new Set(eingabe.photoRefs!.map((ref) => ref.storageKey)).size).toBe(2);
    // Die Antwort geht als eigenes Feld mit; den Satz für die Werkstatt bildet der Server.
    expect(eingabe.sicherungskarte).toBe('ja');
  });

  it('ohne Antwort kommt nichts in den Warenkorb: Meldung an der Frage und Fokus auf die erste Antwort (E-06)', async () => {
    rendern({ line: FREIWILLIG });
    // Ohne gültigen Code bleibt der Knopf gesperrt und nennt zuerst den Code.
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(true);
    tippe(codeFeld(), LINIE.codeExample);
    expect(knopfMitText('In den Warenkorb')?.disabled).toBe(false);
    expect(sperrgrund()).toContain('Bitte beantworten Sie die Frage nach der Sicherungskarte.');
    expect(behaelter.querySelector('[role="alert"]')).toBeNull();
    await inDenWarenkorb();
    expect(spy).not.toHaveBeenCalled();
    const frage = behaelter.querySelector('fieldset[role="radiogroup"]')!;
    expect(frage.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(frage.getAttribute('aria-describedby')!)?.textContent).toContain('wählen Sie „Weiß ich nicht“');
    expect(document.activeElement).toBe(frage.querySelector('input[type="radio"]'));
    antworte('unklar');
    expect(behaelter.querySelector('[role="alert"]')).toBeNull();
    expect(sperrgrund()).toBe('');
    await inDenWarenkorb();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('die Kaufleiste führt ohne Antwort zur Frage (E-06)', () => {
    rendern({ line: FREIWILLIG });
    kaufknopfAusDemBild();
    tippe(codeFeld(), LINIE.codeExample);
    const leiste = behaelter.querySelector<HTMLElement>('.sm24-eigene-leiste');
    expect(knopfMitText('In den Warenkorb', leiste)).toBeUndefined();
    act(() => knopfMitText('Frage beantworten', leiste)?.click());
    expect(document.activeElement).toBe(behaelter.querySelector('fieldset[role="radiogroup"]'));
  });

  it('„Weiß ich nicht“ hält nicht auf und geht als Antwort mit; Kartenfotos eines früheren „Ja“ bleiben draußen', async () => {
    rendern({ line: FREIWILLIG });
    tippe(codeFeld(), LINIE.codeExample);
    antworte('ja');
    karteWaehlen();
    antworte('unklar');
    expect(behaelter.textContent).not.toContain(TITEL);
    await inDenWarenkorb();
    expect(spy.mock.calls[0][0]).toMatchObject({ photoRefs: [], sicherungskarte: 'unklar' });
  });
});

describe('Haftungshinweis bei Briefkasten-Aufklebern (REQ-21)', () => {
  const TEXT =
    'Wir haften nicht, wenn der Code auf dem Aufkleber im Briefkasten nicht passt. In älteren Anlagen wurden über die Jahre '
    + 'oft ein oder mehrere Schlösser getauscht. Prüfen Sie den Code bitte selbst, die Verantwortung dafür liegt bei Ihnen.';
  const hinweis = () => Array.from(behaelter.querySelectorAll<HTMLElement>('[role="note"]')).find((e) => e.textContent?.includes(TEXT));

  it('steht bei Briefkasten-Linien schon vor der Eingabe rot und mit Warnzeichen direkt am Codefeld, vor dem Knopf', () => {
    rendern({ line: BRIEFKASTEN });
    const kasten = hinweis();
    expect(kasten?.className.split(' ')).toEqual(expect.arrayContaining(['border-danger', 'bg-danger-soft', 'text-danger']));
    expect(kasten?.className).not.toMatch(/\b(?:text-foreground|bg-surface)\b/);
    expect(kasten?.querySelector('svg')).toBeTruthy();
    const feld = behaelter.querySelector(`input[placeholder="${BRIEFKASTEN.codeExample}"]`);
    const knopf = knopfMitText('In den Warenkorb');
    expect(folgtAuf(feld, kasten)).toBe(true);
    expect(folgtAuf(kasten, behaelter.querySelector('[data-station]'))).toBe(true);
    expect(folgtAuf(kasten, knopf)).toBe(true);
    // Vorleseprogramme hören ihn auch am Knopf, wenn nichts mehr gesperrt ist.
    act(() => tippe(feld as HTMLInputElement, BRIEFKASTEN.codeExample));
    antworte('nein');
    expect(knopf?.disabled).toBe(false);
    expect(sperrgrund()).toContain(TEXT);
  });

  it('nur bei Briefkasten-Linien', () => {
    rendern({ line: FREIWILLIG });
    expect(hinweis()).toBeUndefined();
    const linien = codeLinesJson as CodeLine[];
    expect(linien.filter(istBriefkastenLinie).map((linie) => linie.id)).toEqual(['bk-01', 'bk-02', 'bk-03', 'bk-04', 'bk-05']);
    expect(istBriefkastenLinie({ name: 'Schlüssel Serie X', application: 'Briefkästen', keyType: 'Flachschlüssel' })).toBe(true);
    expect(istBriefkastenLinie({ name: 'Schlüssel Serie X', application: 'Spind', keyType: 'Flachschlüssel' })).toBe(false);
  });

  it('Text, Rahmen und Zeichen erreichen auf dem hellroten Grund mindestens 4,5:1', () => {
    const css = readFileSync('src/app/(site)/globals.css', 'utf8');
    // Erste Angabe je Name ist der helle Grundwert in :root.
    const token = (name: string) => new RegExp(`--${name}: ([\\d.]+ [\\d.]+ [\\d.]+);`).exec(css)![1];
    expect(contrastRatio(token('danger'), token('danger-soft'))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(token('danger'), token('surface'))).toBeGreaterThanOrEqual(4.5);
  });
});
