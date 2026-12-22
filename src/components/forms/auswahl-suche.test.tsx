// @vitest-environment happy-dom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AuswahlSuche, passendeEintraege } from './auswahl-suche';

/* Durchsuchbare Auswahl (REQ-14): Bedienung im DOM (happy-dom), nicht am Quelltext. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const NAMEN = ['ABUS', 'ASSA ABLOY', 'BKS', 'BURG-WÄCHTER', 'WILKA', 'Winkhaus'];
const IMMER = 'Anderer Hersteller oder unbekannt';

function Probe({ start = '' }: { start?: string }) {
  const [wert, setWert] = useState(start);
  return (
    <>
      <label htmlFor="hersteller">Hersteller</label>
      <AuswahlSuche id="hersteller" describedBy="hinweis" listenName="Hersteller" optionen={NAMEN} immerAmEnde={IMMER} value={wert} onChange={setWert} />
      <button type="button" data-test="weiter">
        Weiter
      </button>
    </>
  );
}

let behaelter: HTMLDivElement;
let wurzel: Root;

const feld = () => behaelter.querySelector<HTMLInputElement>('#hersteller')!;
const eintraege = () => [...behaelter.querySelectorAll<HTMLElement>('[role="option"]')];
const namen = () => eintraege().map((e) => e.textContent);
const offen = () => feld().getAttribute('aria-expanded') === 'true';
const markiert = () => document.getElementById(feld().getAttribute('aria-activedescendant') ?? '')?.textContent;

function rendern(start?: string) {
  act(() => wurzel.render(<Probe start={start} />));
}

function tippen(text: string) {
  act(() => {
    feld().focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(feld(), text);
    feld().dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function taste(key: string): KeyboardEvent {
  const ereignis = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  act(() => {
    feld().dispatchEvent(ereignis);
  });
  return ereignis;
}

function klicken(el: HTMLElement) {
  act(() => el.click());
}

function verlassen() {
  act(() => {
    feld().focus();
    behaelter.querySelector<HTMLElement>('[data-test="weiter"]')!.focus();
  });
}

beforeEach(() => {
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
});

describe('AuswahlSuche: Aufbau', () => {
  it('ist ohne JavaScript ein normales Eingabefeld ohne Liste und Schalter', () => {
    const html = renderToStaticMarkup(<Probe start="BKS" />);
    expect(html).toMatch(/<input[^>]*id="hersteller"/);
    expect(html).toContain('value="BKS"');
    expect(html).toContain('aria-describedby="hinweis"');
    expect(html).not.toContain('combobox');
    expect(html).not.toContain('listbox');
    expect(html).not.toContain('Liste öffnen');
  });

  it('ist im Browser eine Combobox mit benannter Liste, geschlossen und ohne Markierung', () => {
    rendern();
    expect(feld().getAttribute('role')).toBe('combobox');
    expect(feld().getAttribute('aria-autocomplete')).toBe('list');
    expect(offen()).toBe(false);
    expect(feld().hasAttribute('aria-activedescendant')).toBe(false);
    const liste = document.getElementById(feld().getAttribute('aria-controls')!);
    expect(liste?.getAttribute('role')).toBe('listbox');
    expect(liste?.getAttribute('aria-label')).toBe('Hersteller');
  });

  it('hat Einträge ab 44 px und einen Schalter mit 48 px außerhalb der Tab-Folge', () => {
    rendern();
    const schalter = behaelter.querySelector<HTMLButtonElement>('button[aria-label^="Hersteller: Liste"]')!;
    expect(schalter.className).toContain('size-12');
    expect(schalter.tabIndex).toBe(-1);
    klicken(schalter);
    expect(document.activeElement).toBe(feld());
    for (const eintrag of eintraege()) expect(eintrag.className).toContain('min-h-touch');
    klicken(schalter);
    expect(offen()).toBe(false);
  });
});

describe('AuswahlSuche: Suchen und Wählen', () => {
  it('öffnet beim Klick ins Feld alle Einträge, „Anderer“ steht am Ende', () => {
    rendern();
    klicken(feld());
    expect(namen()).toEqual([...NAMEN, IMMER]);
  });

  it('grenzt beim Tippen ein, der letzte Eintrag bleibt immer sichtbar', () => {
    rendern();
    tippen('wi');
    expect(namen()).toEqual(['WILKA', 'Winkhaus', IMMER]);
    expect(behaelter.querySelector('[aria-live]')?.textContent).toContain('2 Treffer');
    tippen('Musterfirma');
    expect(namen()).toEqual([IMMER]);
    expect(behaelter.textContent).toContain('„Musterfirma“ steht nicht in der Liste.');
  });

  it('findet Umlaute, Bindestriche und Wortteile in jeder Schreibweise', () => {
    for (const text of ['burg wächter', 'Burgwaechter', 'burgwachter', 'WÄCHT']) {
      expect(passendeEintraege(NAMEN, text), text).toEqual(['BURG-WÄCHTER']);
    }
    expect(passendeEintraege(NAMEN, 'abloy')).toEqual(['ASSA ABLOY']);
    expect(passendeEintraege(NAMEN, ' ')).toEqual(NAMEN);
  });

  it('übernimmt per Klick und zeigt beim nächsten Öffnen wieder alle, mit der Wahl als Markierung', () => {
    rendern();
    tippen('wil');
    klicken(eintraege()[0]);
    expect(feld().value).toBe('WILKA');
    expect(offen()).toBe(false);
    klicken(feld());
    expect(namen()).toHaveLength(NAMEN.length + 1);
    expect(markiert()).toBe('WILKA');
  });
});

describe('AuswahlSuche: Tastatur', () => {
  it('Pfeiltasten öffnen und markieren, Enter übernimmt', () => {
    rendern();
    expect(taste('ArrowDown').defaultPrevented).toBe(true);
    expect(markiert()).toBe('ABUS');
    taste('ArrowDown');
    expect(markiert()).toBe('ASSA ABLOY');
    expect(eintraege()[1].getAttribute('aria-selected')).toBe('true');
    expect(taste('Enter').defaultPrevented).toBe(true);
    expect(feld().value).toBe('ASSA ABLOY');
    expect(offen()).toBe(false);
  });

  it('Pfeil nach oben beginnt beim letzten Eintrag', () => {
    rendern();
    taste('ArrowUp');
    expect(markiert()).toBe(IMMER);
  });

  it('Enter nimmt den einzigen Treffer, bei mehreren schließt es nur die Liste', () => {
    rendern();
    tippen('wilk');
    taste('Enter');
    expect(feld().value).toBe('WILKA');
    tippen('w');
    taste('Enter');
    expect(feld().value).toBe('w');
    expect(offen()).toBe(false);
    // Bei geschlossener Liste gehört Enter dem Formular.
    expect(taste('Enter').defaultPrevented).toBe(false);
  });

  it('Tab nimmt die Markierung mit und lässt den Fokus weitergehen', () => {
    rendern();
    tippen('b');
    taste('ArrowDown');
    taste('ArrowDown');
    const gewaehlt = markiert();
    expect(taste('Tab').defaultPrevented).toBe(false);
    expect(feld().value).toBe(gewaehlt);
  });

  it('Escape schließt erst die Liste, dann leert es das Feld', () => {
    rendern();
    tippen('wi');
    taste('Escape');
    expect(offen()).toBe(false);
    expect(feld().value).toBe('wi');
    taste('Escape');
    expect(feld().value).toBe('');
    expect(taste('Escape').defaultPrevented).toBe(false);
  });
});

describe('AuswahlSuche: Verlassen', () => {
  it('schließt die Liste und übernimmt die Schreibweise des gemeinten Eintrags', () => {
    rendern();
    tippen('burg wächter');
    verlassen();
    expect(offen()).toBe(false);
    expect(feld().value).toBe('BURG-WÄCHTER');
  });

  it('lässt eigenen Text stehen', () => {
    rendern();
    tippen('Musterfirma');
    verlassen();
    expect(feld().value).toBe('Musterfirma');
  });
});
