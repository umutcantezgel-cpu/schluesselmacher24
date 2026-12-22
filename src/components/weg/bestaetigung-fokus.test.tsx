// @vitest-environment happy-dom
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AnfrageBestaetigung } from '@/components/autoschluessel/anfrage-bestaetigung';
import { Bestaetigung } from '@/components/autoschluessel/bestaetigung';

import { WegBestaetigung } from './bestaetigung';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/* Erfundene Nummer (G4). */
const NUMMER = 'SM24-A-2026-0042';

const ANSICHTEN: Array<[string, string, ReactElement]> = [
  [
    'jeder Anfrage-Weg',
    'Ihre Anfrage liegt uns vor',
    <WegBestaetigung key="weg" marke="Anfrage eingegangen" titel="Ihre Anfrage liegt uns vor" text="Wir prüfen Ihre Fotos." reference={NUMMER} zurueck={{ href: '/', label: 'Zurück' }} />,
  ],
  [
    'Autoschlüssel-Anfrage',
    'Ihre kostenlose Anfrage ist bei uns eingegangen',
    <AnfrageBestaetigung key="anfrage" reference={NUMMER} summary={[]} notices={[]} />,
  ],
  [
    'Terminbuchung',
    'Ihre Terminbuchung ist eingegangen',
    <Bestaetigung
      key="termin"
      titel="Ihre Terminbuchung ist eingegangen"
      reference={NUMMER}
      quote={{ mode: 'fest', depositCents: 5000, requiresVehicleOnSite: true } as never}
      summary={[]}
      notices={[]}
    />,
  ],
];

describe('Bestätigung nach dem Absenden: Blick und Fokus am Anfang (REQ-11)', () => {
  let wurzel: Root;
  let ansicht: HTMLElement;

  afterEach(() => {
    act(() => wurzel.unmount());
    ansicht.remove();
    vi.restoreAllMocks();
  });

  it.each(ANSICHTEN)('%s', (_, titel, element) => {
    const gerollt: Element[] = [];
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element, optionen) {
      gerollt.push(this);
      expect(optionen).toMatchObject({ block: 'start' });
    });
    ansicht = document.body.appendChild(document.createElement('div'));
    wurzel = createRoot(ansicht);
    act(() => wurzel.render(element));

    const ueberschrift = document.activeElement!;
    expect(ueberschrift.tagName).toBe('H2');
    expect(ueberschrift.textContent).toBe(titel);
    // Mit der Überschrift sagen Hilfsmittel auch die Vorgangsnummer an.
    expect(document.getElementById(ueberschrift.getAttribute('aria-describedby')!)?.textContent).toContain(NUMMER);
    // Gerollt wird der Rahmen der ganzen Bestätigung, genau einmal.
    expect(gerollt).toEqual([ansicht.firstElementChild]);
  });
});
