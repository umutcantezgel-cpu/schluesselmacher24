// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FUNKEN } from '@/components/pixel/figuren';
import { RAETSEL, RAETSEL_IDS, TEIL_NAMEN, type RaetselId } from '@/lib/werkstatt/plan';
import { ANSICHT_ATTRIBUT, ansichtSetzen } from '@/lib/werkstatt/ansicht';
import { loesen, sammlungLeeren } from '@/lib/werkstatt/sammlung';

import { huelle } from './teile';
import { WerkstattRaetsel } from './werkstatt-raetsel';
import { WerkstattRegal, regalErlaubt } from './werkstatt-regal';

/*
 * Werkstatt-Spiel (A-190) im DOM (happy-dom): Rätselbrett im Kopf und Regal im Fuß teilen die Sammlung. Falsch
 * gewählt bleibt markiert und gibt den Tipp, richtig legt das Fundstück ins Regal; alle sechs öffnen das Schloss.
 */

vi.mock('next/navigation', () => ({ usePathname: () => '/informationsportal' }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

function zeige(id: RaetselId) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(
      <>
        <WerkstattRaetsel id={id} />
        <WerkstattRegal />
      </>,
    );
  });
}

const knopf = (name: string) =>
  [...behaelter.querySelectorAll('button')].find((b) => b.querySelector('span')?.textContent?.replace(/\u00ad/g, '') === name) as HTMLButtonElement;
const tafel = () => behaelter.querySelector('[aria-live]')!.textContent!;
const regalText = () => behaelter.querySelector('.sm24-regal')!.textContent!;

beforeEach(() => {
  document.documentElement.dataset.bewegung = 'ruhig';
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  act(() => sammlungLeeren());
  act(() => ansichtSetzen(false));
});

describe('Rätselbrett', () => {
  it('beginnt offen: drei Namen, Anleitung, Teil mit Alt-Text, Regal leer', () => {
    zeige('ratgeber');
    expect(behaelter.querySelectorAll('fieldset button')).toHaveLength(3);
    expect(tafel()).toContain('Werkstattregal');
    expect(behaelter.querySelector('svg[role="img"]')!.getAttribute('aria-label')).toMatch(/^Teil auf dem Brett: /);
    expect(regalText()).toContain('0 von 6');
    expect(behaelter.querySelector('#werkstatt-raetsel')).not.toBeNull();
  });

  it('falsch: Knopf bleibt markiert, Tipp ohne Namen, nichts gesammelt', () => {
    zeige('ratgeber');
    act(() => knopf('Buntbartschlüssel').click());
    expect(knopf('Buntbartschlüssel').getAttribute('aria-disabled')).toBe('true');
    expect(tafel()).toContain('Nicht ganz, das ist kein Buntbartschlüssel. Tipp: Ein … lässt sich in beiden Lagen');
    expect(tafel()).not.toContain('Wendeschlüssel');
    // Der zweite Fehlversuch ändert den Text der Live-Region, damit er angesagt wird.
    act(() => knopf('Schlüsselrohling').click());
    expect(tafel()).toContain('Nicht ganz, das ist kein Schlüsselrohling.');
    expect(regalText()).toContain('0 von 6');
  });

  it('richtig: Lexikonsatz, Fundstück im Regal, Schloss in der Leiste offen', () => {
    zeige('ratgeber');
    act(() => knopf('Wendeschlüssel').click());
    expect(tafel()).toContain('Richtig: Wendeschlüssel. Ein Wendeschlüssel lässt sich in beiden Lagen in den Zylinder stecken.');
    expect(tafel()).toContain('Schild');
    expect(regalText()).toContain('1 von 6');
    expect(regalText()).toContain('Schild: gefunden');
    expect(behaelter.querySelector('a[href="/informationsportal/lexikon#begriff-wendeschluessel"]')).not.toBeNull();
    // Ruhig: Schloss sofort in Phase 3 (offen); die übrigen Knöpfe gesperrt.
    for (const b of behaelter.querySelectorAll('fieldset button')) expect(b.getAttribute('aria-disabled')).toBe('true');
  });

  it('schon gelöst (Seitenwechsel im Besuch): steht gelöst da, ohne Funken', () => {
    act(() => loesen('branchen'));
    zeige('branchen');
    expect(tafel()).toContain('Richtig: Wandleser.');
    expect(behaelter.querySelector('.sm24-spiel-funken')).toBeNull();
  });

  it('alle sechs: Finale im Kopf und im Regal', () => {
    for (const id of RAETSEL_IDS.filter((r) => r !== 'ki-berater')) act(() => loesen(id));
    zeige('ki-berater');
    act(() => knopf(TEIL_NAMEN[RAETSEL['ki-berater'].teil]).click());
    expect(tafel()).toContain('Alle sechs Fundstücke gesammelt');
    expect(behaelter.querySelector('.sm24-regal-eingang')!.getAttribute('aria-label')).toBe('Werkstattschloss offen: in die Werkstatt eintauchen');
    expect(behaelter.querySelector('a[href="/informationsportal/schluesselarten-erkennen"]')).not.toBeNull();
  });

  it('auf dem Server ohne Sammlung: Startzustand (gleiches HTML beim Hydrieren)', () => {
    act(() => loesen('informationsportal'));
    const html = renderToString(<WerkstattRaetsel id="informationsportal" />);
    expect(html).toContain('Erkennen Sie das Teil');
    expect(html).not.toContain('Richtig');
  });
});

describe('Werkstattregal', () => {
  it('sechs Fächer und das Schloss in der Mitte; offene Fundstücke nennen ihre Seite', () => {
    zeige('informationsportal');
    const faecher = behaelter.querySelectorAll('.sm24-regal-faecher > li');
    expect(faecher).toHaveLength(7);
    expect(faecher[3].classList.contains('sm24-regal-mitte')).toBe(true);
    expect(regalText()).toContain('Lupe: noch offen, Rätsel auf der Seite Informationsportal');
    expect(behaelter.querySelector('.sm24-regal a')!.getAttribute('href')).toBe('/informationsportal#werkstatt-raetsel');
  });

  it('steht auf Start-, Leistungs- und Übersichtsseiten, nicht auf Kasse, Warenkorb, Bestätigungen, Rechtstexten', () => {
    for (const pfad of ['/', '/informationsportal', '/autoschluessel/vw', '/shop', '/kassenhinweise', null]) {
      expect(regalErlaubt(pfad), String(pfad)).toBe(true);
    }
    for (const pfad of ['/kasse', '/kasse/zahlung', '/warenkorb', '/bestellung/abc', '/auftrag-bestaetigen/abc', '/konto', '/konto/vorgang/abc', '/rechtliches/impressum']) {
      expect(regalErlaubt(pfad), pfad).toBe(false);
    }
  });
});

describe('Hülle einer Figur', () => {
  it('schneidet leere Ränder ab', () => {
    expect(huelle({ b: 10, h: 10, ebenen: [['kontur', 'M2 3h4v1h-4zM3 4h1v5h-1z']] })).toEqual({ x: 2, y: 3, b: 4, h: 6 });
    const funke = huelle(FUNKEN[0]);
    expect(funke.b).toBeLessThanOrEqual(FUNKEN[0].b);
  });
});

describe('Werkstatt-Ansicht (A-191)', () => {
  const textKnopf = (name: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent === name) as HTMLButtonElement;
  const html = () => document.documentElement.getAttribute(ANSICHT_ATTRIBUT);

  it('erst nach sechs Fundstücken: das offene Schloss und der Knopf im Regal führen hinein und wieder heraus', async () => {
    zeige('informationsportal');
    expect(behaelter.querySelector('.sm24-regal-eingang')).toBeNull();
    expect(textKnopf('In die Werkstatt eintauchen')).toBeUndefined();
    for (const id of RAETSEL_IDS) act(() => loesen(id));
    await act(async () => textKnopf('In die Werkstatt eintauchen').click());
    expect(html()).toBe('an');
    expect(document.querySelector('.sm24-tauchgang')).toBeNull();
    expect(regalText()).toContain('Sie sehen die Werkstatt-Ansicht.');
    const eingang = behaelter.querySelector('.sm24-regal-eingang') as HTMLButtonElement;
    expect(eingang.getAttribute('aria-label')).toBe('Werkstattschloss offen: zur gewohnten Ansicht');
    await act(async () => textKnopf('Zur gewohnten Ansicht').click());
    expect(html()).toBeNull();
    expect(eingang.getAttribute('aria-label')).toBe('Werkstattschloss offen: in die Werkstatt eintauchen');
    await act(async () => eingang.click());
    expect(html()).toBe('an');
    await act(async () => eingang.click());
    expect(html()).toBeNull();
  });

  it('geheimer Einstieg: „sm24“ wirkt nur mit dem Fokus im Regal, nicht auf der ganzen Seite', async () => {
    zeige('informationsportal');
    const regal = behaelter.querySelector('.sm24-regal') as HTMLElement;
    const tippe = (ziel: EventTarget, text: string) => {
      for (const key of text) ziel.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    };
    await act(async () => tippe(document.body, 'sm24'));
    expect(html()).toBeNull();
    expect(regal.tabIndex).toBe(-1);
    await act(async () => tippe(regal, 'xsM24'));
    expect(html()).toBe('an');
    // Auch vor dem sechsten Fundstück bleibt der Weg zurück sichtbar
    expect(regalText()).toContain('Sie sehen die Werkstatt-Ansicht.');
    expect(textKnopf('Zur gewohnten Ansicht')).toBeDefined();
  });
});

