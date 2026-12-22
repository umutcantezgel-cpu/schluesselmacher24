// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { NachweisAntwort, NachweisEingabe } from '@/lib/nachweis/aktion';
import { NACHWEIS_MELDUNG, type NachweisArt } from '@/lib/nachweis/arten';

/* Nachweis auf der Vorgangsseite hochladen (E-07): Meldung am Feld, Fokus, Weitergabe an den Server. Erfundene Testdaten (G4). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
const nachreichen = vi.fn<(eingabe: NachweisEingabe) => Promise<NachweisAntwort>>();
vi.mock('@/lib/nachweis/aktion', () => ({ nachweisNachreichen: (eingabe: NachweisEingabe) => nachreichen(eingabe) }));

const { NachweisFormular } = await import('./nachweis-formular');

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  refresh.mockClear();
  nachreichen.mockReset();
  nachreichen.mockResolvedValue({ ok: true, meldung: NACHWEIS_MELDUNG.gespeichert });
  let nr = 70;
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ id: String((nr += 1)), uploadToken: `schluessel-${nr}` }), { status: 200 }));
  behaelter = document.body.appendChild(document.createElement('div'));
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  vi.unstubAllGlobals();
});

const zeige = (arten: NachweisArt[], eingeklappt = false) =>
  act(() => wurzel.render(<NachweisFormular recordId="42" token="link-schluessel" arten={arten} eingeklappt={eingeklappt} />));
const knopf = (name: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!;
const warten = () => act(async () => void (await new Promise((fertig) => setTimeout(fertig, 40))));

async function waehleDatei(name: string) {
  const eingabe = behaelter.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(eingabe, 'files', { configurable: true, value: [new File(['test'], name, { type: 'image/jpeg' })] });
  await act(async () => void eingabe.dispatchEvent(new Event('change', { bubbles: true })));
  await warten();
}

async function absenden() {
  await act(async () => knopf('Nachweis absenden').click());
  await warten();
}

describe('NachweisFormular', () => {
  it('meldet eine fehlende Datei am Feld und setzt den Fokus dorthin, ohne den Server zu fragen', async () => {
    zeige(['fahrzeugschein', 'berechtigung']);
    await absenden();
    expect(behaelter.textContent).toContain(NACHWEIS_MELDUNG.auswahl);
    expect(document.activeElement?.closest('form')).not.toBeNull();
    expect(document.activeElement).not.toBe(knopf('Nachweis absenden'));
    expect(nachreichen).not.toHaveBeenCalled();
  });

  it('schickt Art, Link-Schlüssel und Dateikennung und lädt die Seite danach neu', async () => {
    zeige(['fahrzeugschein', 'berechtigung']);
    await waehleDatei('schein.jpg');
    await absenden();
    expect(nachreichen).toHaveBeenCalledOnce();
    expect(nachreichen.mock.calls[0][0]).toMatchObject({
      recordId: '42',
      token: 'link-schluessel',
      art: 'fahrzeugschein',
      uploads: [{ category: 'fahrzeugschein', steckplatz: 'fahrzeugschein', storageKey: '71', uploadToken: 'schluessel-71' }],
    });
    expect(behaelter.querySelector('[role="status"]')?.textContent).toContain(NACHWEIS_MELDUNG.gespeichert);
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('verlangt bei der Sicherungskarte beide Seiten', async () => {
    zeige(['sicherungskarte']);
    await waehleDatei('vorne.jpg');
    await absenden();
    expect(behaelter.textContent).toContain(NACHWEIS_MELDUNG.karte);
    await waehleDatei('hinten.jpg');
    await absenden();
    expect(nachreichen.mock.calls[0][0].uploads).toHaveLength(2);
  });

  it('zeigt eine Ablehnung des Servers als Warnung und behält die Dateien', async () => {
    nachreichen.mockResolvedValue({ ok: false, meldung: NACHWEIS_MELDUNG.zugang });
    zeige(['fahrzeugschein']);
    await waehleDatei('schein.jpg');
    await absenden();
    expect(behaelter.querySelector('[role="alert"]')?.textContent).toContain(NACHWEIS_MELDUNG.zugang);
    expect(behaelter.textContent).toContain('schein.jpg');
    expect(refresh).not.toHaveBeenCalled();
  });

  it('liegt der Nachweis schon vor, öffnet das Formular erst auf Wunsch', () => {
    zeige(['fahrzeugschein'], true);
    expect(knopf('Nachweis absenden')).toBeUndefined();
    act(() => knopf('Weitere Datei hochladen').click());
    expect(knopf('Nachweis absenden')).toBeDefined();
  });
});
