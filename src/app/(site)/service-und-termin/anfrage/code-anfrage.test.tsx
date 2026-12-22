// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANDERER_HERSTELLER, SCHLUESSEL_HERSTELLER } from '@/lib/schluessel-hersteller';

/* Code anfragen (REQ-14, REQ-15): Hersteller aus der Auswahl, System freiwillig, keine Frage nach der „Schlossart“. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/service-und-termin/anfrage',
  useSearchParams: () => new URLSearchParams(),
}));
const submitRecord = vi.fn<(eingabe: unknown) => Promise<object>>(async () => ({ ok: true, reference: 'SM-TEST', notices: [] }));
vi.mock('@/lib/actions/records', () => ({ submitRecord: (eingabe: unknown) => submitRecord(eingabe) }));
// Ohne die Mindestdauer des Formularschutzes; er hat eigene Tests.
vi.mock('@/components/forms/formular-schutz', () => ({
  useFormularSchutz: () => ({ daten: async () => ({}), antwortBeachten: () => {} }),
  SchutzFelder: () => null,
}));

const { AllgemeineAnfrage } = await import('./anfrage-formular');

const THEMEN = [{ key: 'schluessel-nach-code' as const, label: 'Schlüssel nach Code', summary: 'Code nennen' }];
const SPEICHER = 'sm24:flow:allgemeine-anfrage';

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  window.history.replaceState(null, '');
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  submitRecord.mockClear();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  window.localStorage.clear();
});

function rendern(schloss?: string) {
  act(() => wurzel.render(<AllgemeineAnfrage themen={THEMEN} vorauswahl="schluessel-nach-code" themaFest codeVorbelegung={{ schloss }} />));
}

function knopf(name: string): HTMLButtonElement {
  return [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim().startsWith(name))!;
}

/** Feld zur sichtbaren Beschriftung. */
function feld(beschriftung: string): HTMLInputElement | HTMLTextAreaElement | null {
  const label = [...behaelter.querySelectorAll('label')].find((l) => l.textContent?.startsWith(beschriftung));
  return label ? (document.getElementById(label.htmlFor) as HTMLInputElement) : null;
}

function tippen(el: HTMLInputElement | HTMLTextAreaElement, text: string) {
  act(() => {
    el.focus();
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')!.set!.call(el, text);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function waehlen(name: string) {
  act(() => feld('Hersteller')!.click());
  act(() => [...behaelter.querySelectorAll<HTMLElement>('[role="option"]')].find((e) => e.textContent === name)!.click());
}

function zumAnliegen(schloss?: string) {
  rendern(schloss);
  act(() => knopf('Weiter').click());
}

describe('Code anfragen: Hersteller und System (REQ-14, REQ-15)', () => {
  it('bietet alle Hersteller und am Ende „Anderer Hersteller oder unbekannt“, das System ist freiwillig', () => {
    zumAnliegen();
    act(() => feld('Hersteller')!.click());
    expect([...behaelter.querySelectorAll('[role="option"]')].map((e) => e.textContent)).toEqual([...SCHLUESSEL_HERSTELLER, ANDERER_HERSTELLER]);
    expect(feld('System (freiwillig)')).not.toBeNull();
    expect(behaelter.textContent?.replace(/\u00a0/g, ' ')).toContain('zum Beispiel BKS PZ 88 oder WILKA 3600');
    expect(behaelter.textContent).not.toMatch(/Schlossart/i);
  });

  it('gibt „Weiter“ ohne System frei, aber nicht ohne Hersteller', () => {
    zumAnliegen();
    tippen(feld('Code wie aufgedruckt')!, 'B1042');
    act(() => behaelter.querySelector<HTMLInputElement>('input[name="berechtigung"]')!.click());
    expect(knopf('Weiter').disabled).toBe(true);
    expect(behaelter.querySelector('[data-gesperrt-hinweis]')?.textContent).toContain('Bitte wählen Sie den Hersteller');
    waehlen('WILKA');
    expect(knopf('Weiter').disabled).toBe(false);
  });

  it('zeigt das freie Feld nur bei „Anderer Hersteller oder unbekannt“ und übernimmt den schon getippten Namen', () => {
    zumAnliegen();
    waehlen('BKS');
    expect(feld('Name des Herstellers')).toBeNull();
    tippen(feld('Hersteller')!, 'Musterfirma');
    waehlen(ANDERER_HERSTELLER);
    expect(feld('Name des Herstellers')?.value).toBe('Musterfirma');
  });

  it('übernimmt angefangene oder gelistete Namen nicht in das freie Feld', () => {
    zumAnliegen();
    for (const text of ['wi', 'BKS', 'unbekannt']) {
      tippen(feld('Hersteller')!, text);
      waehlen(ANDERER_HERSTELLER);
      expect(feld('Name des Herstellers')?.value, text).toBe('');
    }
  });

  it('wählt den Hersteller aus der Adresse vor; ein Produktname steht in der Beschreibung', () => {
    zumAnliegen('ABUS');
    expect(feld('Hersteller')?.value).toBe('ABUS');
    expect(feld('Was sollten wir noch wissen?')?.value).toBe('');
    act(() => wurzel.unmount());
    window.localStorage.clear();
    window.history.replaceState(null, '');
    wurzel = createRoot(behaelter);
    zumAnliegen('Einzelbriefkasten Hauswand');
    expect(feld('Hersteller')?.value).toBe('');
    expect(feld('Was sollten wir noch wissen?')?.value).toBe('Es geht um: Einzelbriefkasten Hauswand.');
  });

  it('sendet Hersteller und System getrennt, im Vorgang und in der Zusammenfassung', async () => {
    window.localStorage.setItem(
      SPEICHER,
      JSON.stringify({
        version: 2,
        stepId: 'pruefen',
        data: {
          thema: 'schluessel-nach-code',
          hersteller: ANDERER_HERSTELLER,
          herstellerAngabe: 'Musterfirma',
          system: 'M 12',
          code: 'B1042',
          stueckzahl: 2,
          berechtigt: true,
          sicherungskarte: 'nein',
          vorname: 'Erika',
          nachname: 'Muster',
          email: 'erika@example.org',
          telefon: '06441 000000',
        },
      }),
    );
    rendern();
    await act(async () => knopf('Anfrage absenden').click());
    expect(submitRecord).toHaveBeenCalledOnce();
    const eingabe = submitRecord.mock.calls[0][0] as { payload: object; summary: Array<{ title: string; rows: object[] }> };
    expect(eingabe.payload).toMatchObject({ hersteller: ANDERER_HERSTELLER, herstellerAngabe: 'Musterfirma', system: 'M 12' });
    expect(eingabe.payload).not.toHaveProperty('schloss');
    expect(eingabe.summary[0].rows.slice(0, 2)).toEqual([
      { label: 'Hersteller', value: 'Anderer Hersteller: Musterfirma' },
      { label: 'System', value: 'M 12' },
    ]);
  });
});

describe('Code anfragen: Briefkasten, Fotos und Sicherungskarte (REQ-16, REQ-18, REQ-21)', () => {
  const stand = (stepId: string, mehr: object = {}) =>
    window.localStorage.setItem(
      SPEICHER,
      JSON.stringify({
        version: 2,
        stepId,
        data: {
          thema: 'schluessel-nach-code', hersteller: 'BKS', code: 'B1042', stueckzahl: 1, berechtigt: true,
          vorname: 'Erika', nachname: 'Muster', email: 'erika@example.org', telefon: '06441 000000', ...mehr,
        },
      }),
    );
  const hinweis = () => behaelter.querySelector('[data-gesperrt-hinweis]')?.textContent ?? '';

  async function ladeHoch(kennung: string) {
    const eingabe = document.getElementById(`${kennung}-gallery`) as HTMLInputElement;
    Object.defineProperty(eingabe, 'files', { configurable: true, value: [new File(['test'], `${kennung}.jpg`, { type: 'image/jpeg' })] });
    await act(async () => {
      eingabe.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  beforeEach(() => {
    let nr = 0;
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ id: String((nr += 1)), uploadToken: `schluessel-${nr}` }), { status: 200 }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('nennt als Beispiele die vier Schlösser der Codeseite, nicht mehr „Möbel“ (REQ-12)', () => {
    zumAnliegen();
    expect(behaelter.textContent).toContain('ob er zu Haustür, Briefkasten, Vorhangschloss oder Spind gehört.');
    expect(behaelter.textContent).not.toContain('Möbel');
  });

  it('zeigt den roten Haftungshinweis direkt unter dem Codefeld, also vor dem Absenden', () => {
    zumAnliegen();
    const text = behaelter.textContent ?? '';
    const stelle = text.indexOf('Wir haften nicht, wenn der Code auf dem Aufkleber im Briefkasten nicht passt.');
    expect(stelle).toBeGreaterThan(text.indexOf('Code wie aufgedruckt'));
    expect(stelle).toBeLessThan(text.indexOf('Stückzahl'));
    expect(feld('Code wie aufgedruckt')?.getAttribute('aria-describedby')).toContain('anfrage-briefkasten');
    expect(document.getElementById('anfrage-briefkasten')?.innerHTML).toMatch(/bg-danger-soft[^"]*text-danger/);
  });

  it('bittet um drei Fotos in der gemeinsamen Station, freiwillig und mit einem einfachen Schlüssel als Beispiel', () => {
    stand('unterlagen');
    rendern();
    // Derselbe Warnkasten mit Ausrufezeichen wie im Bestellformular einer Codelinie (REQ-16).
    const kasten = [...behaelter.querySelectorAll('[role="note"]')].find((e) => e.textContent?.startsWith('Bitte Bild machen:'));
    expect(kasten?.textContent).toBe(
      'Bitte Bild machen: Mit drei Fotos prüfen wir, ob Code und Schlüssel zusammenpassen. Haben Sie keinen Schlüssel mehr? Dann genügt der Code.',
    );
    expect(kasten?.className).toContain('border-l-warning');
    expect(kasten?.querySelector('svg')).toBeTruthy();
    expect([...behaelter.querySelectorAll('ol [id$="-titel"]')].map((e) => e.textContent)).toEqual([
      'Schritt 1: Seite 1',
      'Schritt 2: Schlüssel wenden: Seite 2',
      'Schritt 3: Spitze von vorn',
    ]);
    expect(behaelter.textContent).not.toMatch(/Klappschlüssel|Smart Key|Tasten/);
    // Ohne Fotos geht es weiter, sobald die Kartenfrage beantwortet ist (E-06).
    act(() => behaelter.querySelector<HTMLInputElement>('input[name="anfrage-karte"][value="unklar"]')!.click());
    act(() => knopf('Weiter').click());
    expect(feld('Vorname')).not.toBeNull();
  });

  it('ohne Antwort zur Karte bleibt „Weiter“ stehen: Meldung an der Frage, Fokus auf die erste Antwort (E-06)', () => {
    stand('unterlagen');
    rendern();
    expect(behaelter.textContent).toContain('Die Fotos sind freiwillig. Bitte beantworten Sie die Frage nach der Sicherungskarte.');
    expect(hinweis()).toContain('Bitte beantworten Sie die Frage nach der Sicherungskarte.');
    act(() => knopf('Weitermachen').click());
    act(() => knopf('Weiter').click());
    expect(feld('Vorname')).toBeNull();
    const frage = behaelter.querySelector('fieldset[role="radiogroup"]')!;
    expect(frage.querySelector('[role="alert"]')?.textContent).toContain('wählen Sie „Weiß ich nicht“');
    expect(document.activeElement).toBe(frage.querySelector('input[value="ja"]'));
  });

  it('ein alter Zwischenstand ohne Antwort wird vor dem Absenden angehalten und führt zur Frage (E-06)', () => {
    stand('pruefen');
    rendern();
    expect(knopf('Anfrage absenden').disabled).toBe(true);
    act(() => knopf('Zum Schritt „Unterlagen“').click());
    expect(behaelter.querySelector('fieldset[role="radiogroup"] [role="alert"]')).not.toBeNull();
  });

  it('verlangt bei „Ja“ beide Seiten der Karte und sendet alle Dateien mit Steckplatz', async () => {
    stand('unterlagen');
    rendern();
    act(() => behaelter.querySelector<HTMLInputElement>('input[name="anfrage-karte"][value="ja"]')!.click());
    expect(behaelter.textContent).toContain('Sicherungskarte (Vorder- und Rückseite)');
    expect(knopf('Weiter').disabled).toBe(true);
    expect(hinweis()).toBe('Bitte fügen Sie noch Vorder- und Rückseite Ihrer Sicherungskarte hinzu.');
    await ladeHoch('anfrage-karte-vorderseite');
    expect(hinweis()).toBe('Bitte fügen Sie noch die Rückseite Ihrer Sicherungskarte hinzu.');
    await ladeHoch('anfrage-karte-rueckseite');
    await ladeHoch('anfrage-foto-schluessel-spitze');
    await ladeHoch('anfrage-schloss');
    await act(async () => knopf('Weiter').click());
    await act(async () => knopf('Weiter').click());
    await act(async () => knopf('Anfrage absenden').click());
    const eingabe = submitRecord.mock.calls[0][0] as { payload: object; uploads: object[]; summary: Array<{ rows: object[] }> };
    expect(eingabe.payload).toMatchObject({ sicherungskarte: 'ja' });
    expect(eingabe.uploads).toMatchObject([
      { category: 'schluesselfoto', steckplatz: 'schluessel-spitze', storageKey: '3' },
      { category: 'schluesselfoto', steckplatz: 'sonstiges', storageKey: '4' },
      { category: 'sicherungskarte', steckplatz: 'sicherungskarte', storageKey: '1' },
      { category: 'sicherungskarte', steckplatz: 'sicherungskarte', storageKey: '2' },
    ]);
    expect(eingabe.summary[0].rows.at(-1)).toEqual({ label: 'Sicherungskarte', value: 'vorhanden, Foto liegt bei' });
  });

  it('führt nach einem Neuladen vom Absenden zurück zur fehlenden Karte', () => {
    stand('pruefen', { sicherungskarte: 'ja' });
    rendern();
    expect(knopf('Anfrage absenden').disabled).toBe(true);
    expect(behaelter.textContent).toContain('Es fehlt noch etwas');
    act(() => knopf('Zum Schritt „Unterlagen“').click());
    expect(document.getElementById('anfrage-karte-rueckseite-gallery')).not.toBeNull();
  });

  it('wählt „Ja“ vor, wenn der Weg von einer Schließung mit Sicherungskarte kommt', () => {
    window.localStorage.clear();
    rendern('Schließung mit Sicherungskarte');
    act(() => knopf('Weiter').click());
    waehlen('BKS');
    tippen(feld('Code wie aufgedruckt')!, 'B1042');
    act(() => behaelter.querySelector<HTMLInputElement>('input[name="berechtigung"]')!.click());
    act(() => knopf('Weiter').click());
    expect(behaelter.querySelector<HTMLInputElement>('input[name="anfrage-karte"][value="ja"]')?.checked).toBe(true);
  });
});

describe('„Schlossart“ kommt im Code- und Anfrageweg nicht mehr vor (REQ-15)', () => {
  const app = path.join(process.cwd(), 'src', 'app', '(site)');
  it.each([
    'service-und-termin/anfrage/anfrage-formular.tsx',
    'service-und-termin/anfrage/page.tsx',
    'service-und-termin/anfrage/code-unterlagen.tsx',
    'schluessel-nach-code/page.tsx',
    'schluessel-nach-code/ablauf.ts',
    'schluessel-nach-code/[slug]/bestell-formular.tsx',
    'schluessel-nach-vorlage/page.tsx',
    'schluessel-nach-vorlage/anfrage/anfrage-formular.tsx',
    'elektronische-zutrittsloesungen/page.tsx',
    '../../lib/fahrzeuge/anfrage-klassen.ts',
  ])('%s', (datei) => {
    expect(readFileSync(path.join(app, datei), 'utf8')).not.toMatch(/Schlossart/i);
  });
});
