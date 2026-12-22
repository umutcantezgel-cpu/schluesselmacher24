// @vitest-environment happy-dom
import { act, StrictMode, type ReactElement } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FlowShell } from '@/components/flow/flow-shell';
import { EINWILLIGUNG_SCHLUESSEL, einwilligungEntfernen, einwilligungSpeichern } from '@/lib/einwilligung';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';

import { EinwilligungHinweis } from './einwilligung-hinweis';
import { GoogleAnalytics } from './google-analytics';

/*
 * REQ-57: Schritte und Abbrüche der Abläufe gehen nur nach Einwilligung an Google Analytics, ohne Eingaben, ohne
 * Vorgangsnummer und nie auf privaten Seiten. Geprüft im DOM mit den echten Bausteinen der Seite (Hinweis, Google
 * Analytics, `useFlow`, `FlowShell`); nur das Netz ist abgefangen.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// Skripte lädt happy-dom nie; ohne diese Angabe schriebe es dazu je Prüfung einen Fehler.
(window as unknown as { happyDOM: { settings: { handleDisabledFileLoadingAsSuccess: boolean } } }).happyDOM.settings.handleDisabledFileLoadingAsSuccess = true;

const ort = vi.hoisted(() => ({ pfad: '/kontakt' }));
vi.mock('next/navigation', () => ({ usePathname: () => ort.pfad }));

const SCHRITTE: FlowStep[] = [
  { id: 'anliegen', title: 'Anliegen', short: 'Anliegen' },
  { id: 'kontakt', title: 'Kontakt', short: 'Kontakt' },
  { id: 'absenden', title: 'Absenden', short: 'Absenden' },
];
const ABLAUF = 'test-messung';
const SPEICHER = `sm24:flow:${ABLAUF}`;

function Formular() {
  const flow = useFlow<{ name: string }>({ id: ABLAUF, steps: SCHRITTE, initial: { name: '' } });
  return (
    <FlowShell flow={flow} title="Test">
      <button type="button" data-test="eingabe" onClick={() => flow.set('name', 'Erika Geheim SM-2026-00042')} />
      <button type="button" data-test="senden" onClick={() => clearFlow(ABLAUF)} />
      <button type="button" data-test="verwerfen" onClick={flow.reset} />
    </FlowShell>
  );
}

/** Seite wie im Layout: Inhalt zuerst, dahinter Google Analytics und der Hinweis (nur mit Mess-ID). */
function Seite({ messId, formular = true }: { messId?: string; formular?: boolean }) {
  return (
    <>
      {formular && <Formular />}
      {messId && (
        <>
          <GoogleAnalytics messId={messId} />
          <EinwilligungHinweis />
        </>
      )}
    </>
  );
}

let behaelter: HTMLDivElement;
let wurzel: Root;
let messId: string;
let nr = 0;
const anfragen = vi.fn();

const warten = () => act(async () => void (await new Promise((fertig) => setTimeout(fertig, 5))));
const zeigen = async (element: ReactElement) => {
  act(() => wurzel.render(element));
  await warten();
};
const druecken = async (auswahl: string | RegExp) => {
  const knoepfe = [...document.querySelectorAll<HTMLButtonElement>('button')];
  const knopf = typeof auswahl === 'string' ? document.querySelector<HTMLButtonElement>(`[data-test="${auswahl}"]`) : knoepfe.find((k) => auswahl.test(k.textContent ?? ''));
  act(() => knopf!.click());
  await warten();
};
const befehle = () => (window.dataLayer ?? []).map((befehl) => Array.from(befehl as ArrayLike<unknown>));
const ereignisse = (name?: string) => befehle().filter(([art, was]) => art === 'event' && (!name || was === name)).map(([, was, werte]) => [was, werte]);
const googleSkripte = () => [...document.querySelectorAll('script[src*="google"], link[href*="google"]')];
const gaCookies = () => document.cookie.split('; ').filter((c) => c.startsWith('_ga'));
const schritt = (id: string, nummer: number) => ['ablauf_schritt', { ablauf: ABLAUF, schritt: id, nummer, anzahl: 3 }];
const abbruch = (id: string, nummer: number) => ['ablauf_abbruch', { ablauf: ABLAUF, schritt: id, nummer, anzahl: 3 }];
const ablaufEreignisse = () => ereignisse().filter(([was]) => String(was).startsWith('ablauf_'));
const gehezu = (pfad: string) => {
  ort.pfad = pfad;
  window.history.replaceState(null, '', pfad);
};

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  delete window.dataLayer;
  delete window.gtag;
  gehezu('/kontakt');
  // next/script lädt dieselbe Adresse nur einmal je Modul: jede Prüfung mit eigener Mess-ID.
  messId = `G-TEST${(nr += 1)}000`;
  anfragen.mockReset();
  vi.stubGlobal('fetch', anfragen);
  vi.spyOn(XMLHttpRequest.prototype, 'open').mockImplementation(anfragen);
  Object.defineProperty(navigator, 'sendBeacon', { value: anfragen, configurable: true });
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  googleSkripte().forEach((el) => el.remove());
  document.cookie = '_ga=; Max-Age=0; path=/';
  document.cookie = '_ga_TEST=; Max-Age=0; path=/';
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('ohne Einwilligung', () => {
  it('vor der Wahl: 0 Skripte, 0 Anfragen, kein Ereignis, nichts vorgemerkt', async () => {
    await zeigen(<Seite messId={messId} />);
    await druecken('eingabe');
    await druecken(/^Weiter/);
    await zeigen(<Seite messId={messId} formular={false} />);
    expect(document.body.textContent).toContain('Statistik erlauben?');
    expect(googleSkripte()).toEqual([]);
    expect(anfragen).not.toHaveBeenCalled();
    expect(gaCookies()).toEqual([]);
    // Einziger Befehl: der Standard „verweigert“, der nur im Speicher der Seite liegt.
    expect(befehle()).toEqual([['consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' }]]);
    // Im Gerät liegt nur der Zwischenstand des Formulars, keine Messung.
    expect(Object.keys(window.localStorage).sort()).toEqual(['sm24-bewegung', SPEICHER].sort());
    expect(window.sessionStorage).toHaveLength(0);
  });

  it('nach „Ablehnen“ ebenso', async () => {
    await zeigen(<Seite messId={messId} />);
    await druecken(/^Ablehnen$/);
    expect(document.body.textContent).not.toContain('Statistik erlauben?');
    await druecken('eingabe');
    await druecken(/^Weiter/);
    await zeigen(<Seite messId={messId} formular={false} />);
    expect(googleSkripte()).toEqual([]);
    expect(anfragen).not.toHaveBeenCalled();
    expect(ereignisse()).toEqual([]);
  });

  it('ohne Mess-ID geschieht auch mit alter Zustimmung nichts', async () => {
    einwilligungSpeichern({ statistik: true, komfort: false });
    await zeigen(<Seite />);
    await druecken('eingabe');
    await druecken(/^Weiter/);
    await zeigen(<Seite formular={false} />);
    expect(window.dataLayer).toBeUndefined();
    expect(googleSkripte()).toEqual([]);
    expect(anfragen).not.toHaveBeenCalled();
  });

  it('der Hinweis nennt vor der Wahl Formularschritte und Abbrüche und bleibt am Telefon kurz', async () => {
    await zeigen(<Seite messId={messId} />);
    const hinweis = document.querySelector('[aria-labelledby="einwilligung-titel"]')!;
    const text = hinweis.querySelector('p')!.textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('wie Sie die Seite nutzen, welche Formularschritte Sie sehen und wo Sie abbrechen.');
    expect(text).toContain('Ohne Einwilligung bleibt die Statistik aus.');
    expect(text.length).toBeLessThanOrEqual(330);
  });

  it('„Ablehnen“ und „Erlauben“ sind gleichwertig gestaltet', async () => {
    await zeigen(<Seite messId={messId} />);
    const [ablehnen, erlauben] = [/^Ablehnen$/, /^Erlauben$/].map((name) => [...document.querySelectorAll('button')].find((k) => name.test(k.textContent ?? ''))!);
    expect(ablehnen.className).toBe(erlauben.className);
    expect(ablehnen.parentElement).toBe(erlauben.parentElement);
  });
});

describe('nach „Erlauben“', () => {
  it('lädt genau ein Skript und meldet ab dem nächsten Schritt, frühere Schritte nie nach', async () => {
    await zeigen(<Seite messId={messId} />);
    await druecken('eingabe');
    await druecken(/^Weiter/);
    await druecken(/^Erlauben$/);
    expect([...document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]')]).toHaveLength(1);
    expect(ereignisse('page_view')).toHaveLength(1);
    expect(ablaufEreignisse()).toEqual([]);
    await druecken(/^Weiter/);
    expect(ablaufEreignisse()).toEqual([schritt('absenden', 3)]);
    await druecken(/^Zurück/);
    expect(ablaufEreignisse()).toEqual([schritt('absenden', 3), schritt('kontakt', 2)]);
  });

  it('meldet bei bestehender Einwilligung Schritt 1, nach der Einrichtung und dem Seitenaufruf', async () => {
    einwilligungSpeichern({ statistik: true, komfort: false });
    await zeigen(<Seite messId={messId} />);
    expect(befehle().map(([art, was]) => (art === 'event' ? was : art))).toEqual(['consent', 'consent', 'js', 'config', 'page_view', 'ablauf_schritt']);
    expect(ablaufEreignisse()).toEqual([schritt('anliegen', 1)]);
  });

  // Die zweite Adresse ist „Neuen Termin buchen“ aus einer Mail: keine private Seite, die Nummer bleibt trotzdem hier.
  it.each([
    ['/kontakt', 't=geheimer-schluessel'],
    ['/autoschluessel/anfrage', 'marke=volkswagen&vorher=SM24-T-2026-0042'],
  ])('überträgt weder Eingaben noch Vorgangsnummern, auch nicht aus der Adresse %s?%s', async (pfad, abfrage) => {
    gehezu(`${pfad}?${abfrage}`);
    ort.pfad = pfad;
    einwilligungSpeichern({ statistik: true, komfort: false });
    await zeigen(<Seite messId={messId} />);
    await druecken('eingabe');
    await druecken(/^Weiter/);
    await zeigen(<Seite messId={messId} formular={false} />);
    expect(ablaufEreignisse()).toHaveLength(3);
    expect(ereignisse('page_view')).toEqual([['page_view', expect.objectContaining({ page_location: `${window.location.origin}${pfad}`, page_path: pfad })]]);
    expect(JSON.stringify(befehle())).not.toMatch(/Erika|Geheim|SM-2026|SM24|vorher|geheimer/);
  });

  it('meldet auf privaten Seiten nichts', async () => {
    einwilligungSpeichern({ statistik: true, komfort: false });
    gehezu('/bestellung/SM-2026-00042');
    await zeigen(<Seite messId={messId} />);
    await druecken('eingabe');
    await druecken(/^Weiter/);
    await zeigen(<Seite messId={messId} formular={false} />);
    expect(ereignisse()).toEqual([]);
  });

  it('meldet beim Laden mit Zwischenstand nur den wiederhergestellten Schritt', async () => {
    einwilligungSpeichern({ statistik: true, komfort: false });
    window.localStorage.setItem(SPEICHER, JSON.stringify({ version: 1, data: { name: 'x' }, stepId: 'kontakt' }));
    act(() => wurzel.unmount());
    behaelter.innerHTML = renderToString(<Seite messId={messId} />);
    expect(behaelter.textContent).toContain('Schritt 1 von 3');
    await act(async () => {
      wurzel = hydrateRoot(behaelter, <Seite messId={messId} />);
    });
    await warten();
    expect(ablaufEreignisse()).toEqual([schritt('kontakt', 2)]);
  });
});

describe('Abbruch', () => {
  beforeEach(() => void einwilligungSpeichern({ statistik: true, komfort: false }));

  it('beim Wechsel auf eine andere Seite: einmal, mit dem letzten Schritt', async () => {
    await zeigen(<Seite messId={messId} />);
    await druecken(/^Weiter/);
    await zeigen(<Seite messId={messId} formular={false} />);
    expect(ablaufEreignisse()).toEqual([schritt('anliegen', 1), schritt('kontakt', 2), abbruch('kontakt', 2)]);
  });

  it('beim Schließen oder Neuladen: einmal, auch wenn danach abgebaut wird', async () => {
    await zeigen(<Seite messId={messId} />);
    await druecken('eingabe');
    act(() => void window.dispatchEvent(new Event('pagehide')));
    await zeigen(<Seite messId={messId} formular={false} />);
    expect(ablaufEreignisse()).toEqual([schritt('anliegen', 1), abbruch('anliegen', 1)]);
  });

  it('nicht nach dem Absenden, nicht nach „Neu beginnen“ und nicht, wenn nur geschaut wurde', async () => {
    for (const ende of ['senden', 'verwerfen']) {
      await zeigen(<Seite messId={messId} />);
      await druecken('eingabe');
      await druecken(ende);
      await zeigen(<Seite messId={messId} formular={false} />);
      expect(ereignisse('ablauf_abbruch'), ende).toEqual([]);
    }
    await zeigen(<Seite messId={messId} />);
    await zeigen(<Seite messId={messId} formular={false} />);
    expect(ereignisse('ablauf_abbruch')).toEqual([]);
  });

  it('nicht durch den doppelten Aufbau in der Entwicklung (StrictMode)', async () => {
    window.localStorage.setItem(SPEICHER, JSON.stringify({ version: 1, data: { name: 'x' }, stepId: 'anliegen' }));
    await zeigen(<StrictMode><Seite messId={messId} /></StrictMode>);
    expect(ablaufEreignisse()).toEqual([schritt('anliegen', 1)]);
  });
});

describe('nach dem Widerruf', () => {
  it('endet die Messung sofort: kein Schritt, kein Abbruch, Cookies gelöscht', async () => {
    einwilligungSpeichern({ statistik: true, komfort: false });
    await zeigen(<Seite messId={messId} />);
    await druecken('eingabe');
    document.cookie = '_ga=GA1.1.1.1; path=/';
    document.cookie = '_ga_TEST=GS1.1.1; path=/';
    expect(gaCookies()).toHaveLength(2);

    const vorher = ablaufEreignisse();
    act(() => einwilligungEntfernen());
    await warten();
    expect(gaCookies()).toEqual([]);
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${messId}`]).toBe(true);
    await druecken(/^Weiter/);
    await zeigen(<Seite messId={messId} formular={false} />);
    expect(vorher).toEqual([schritt('anliegen', 1)]);
    expect(ablaufEreignisse()).toEqual(vorher);
    expect(window.localStorage.getItem(EINWILLIGUNG_SCHLUESSEL)).toBeNull();
  });
});
