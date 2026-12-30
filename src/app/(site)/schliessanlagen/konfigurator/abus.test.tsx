// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ABUS_MODELLE } from '@/lib/abus/systeme';
import { MESS_ANLEITUNG } from '@/lib/abus/texte';
import { defaults } from '@/lib/data/defaults';
import { HAUPTSCHLUESSEL, INITIAL, bauformenAusKatalog, neueTuer, type ProjectData } from '@/lib/projektanfrage/schliessanlage';
import { SCHLIESSANLAGE_EINGABE as EINGABE } from '@/test/projektanfrage-eingaben';

/*
 * ABUS im Projektkonfigurator, bedient wie von einem Kunden (A-202, Abnahme Seite 24, Fälle 01, 02, 06, 07 und 09 im
 * Teil Schließanlage). Regeln und Server prüft `schliessanlage-abus.test.ts`. Alle Daten sind erfunden (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schliessanlagen/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/actions/records', () => ({ submitRecord: async () => ({ ok: true, reference: 'SM24-P-2026-0001', notices: [] }) }));
vi.mock('@/components/forms/formular-schutz', () => ({
  useFormularSchutz: () => ({ daten: async () => ({ start: '', website: '' }), antwortBeachten: () => {} }),
  SchutzFelder: () => null,
}));

const { ProjektKonfigurator } = await import('./projekt-konfigurator');

const KATALOG = defaults.cylinderCatalog();
const SPEICHER = 'sm24:flow:schliessanlagen-projekt';
let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});
afterEach(schliessen);

function schliessen() {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.innerHTML = '';
}
function oeffnen(stepId: string, teil: Partial<ProjectData> = {}) {
  window.localStorage.setItem(SPEICHER, JSON.stringify({ version: 2, stepId, data: { ...INITIAL, ...teil } }));
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<ProjektKonfigurator doorTypes={bauformenAusKatalog(KATALOG)} measuringInfo={KATALOG.measuringInfo} />);
  });
}

const text = () => behaelter.textContent ?? '';
const klick = (el: HTMLElement) => act(() => el.click());
const knoepfe = (name: string) => [...behaelter.querySelectorAll('button')].filter((b) => b.textContent?.trim().startsWith(name));
const knopf = (name: string) => knoepfe(name)[0] ?? (() => { throw new Error(`Knopf „${name}“ fehlt`); })();
const hinweis = () => behaelter.querySelector('[data-gesperrt-hinweis]')?.textContent ?? '';
const zeilen = () => [...behaelter.querySelectorAll('ul > li[id]')] as HTMLLIElement[];
const stand = () => (JSON.parse(window.localStorage.getItem(SPEICHER) ?? '{}') as { data: ProjectData }).data;
const optionen = (el: HTMLSelectElement) => [...el.options].map((o) => o.textContent);

function suche<T extends HTMLElement>(beschriftung: string, bereich: ParentNode = behaelter): T | null {
  const label = [...bereich.querySelectorAll('label[for]')].find((l) => l.textContent?.startsWith(beschriftung));
  return label ? (document.getElementById(label.getAttribute('for')!) as T | null) : null;
}
function feld<T extends HTMLElement = HTMLSelectElement>(beschriftung: string, bereich: ParentNode = behaelter): T {
  const el = suche<T>(beschriftung, bereich);
  if (!el) throw new Error(`Feld „${beschriftung}“ fehlt`);
  return el;
}
function fuellen(el: HTMLInputElement | HTMLSelectElement, wert: string) {
  act(() => {
    const auswahl = el instanceof window.HTMLSelectElement;
    const prototyp = auswahl ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototyp, 'value')!.set!.call(el, wert);
    el.dispatchEvent(new window.Event(auswahl ? 'change' : 'input', { bubbles: true }) as unknown as Event);
  });
}
const marke = (wert: string) => klick(behaelter.querySelector<HTMLInputElement>(`input[name="marke"][value="${wert}"]`)!);

const mitTueren = (abusModell: ProjectData['abusModell'], ...doors: ProjectData['doors']): Partial<ProjectData> => ({
  customerType: 'privat',
  desiredSystem: 'abus',
  abusModell,
  doors,
  access: { [HAUPTSCHLUESSEL]: doors.map((door) => door.uid) },
});
const HAUSTUER = neueTuer('t1', 'Haustür');

describe('Marke und Modell (Abnahme 01 und 02)', () => {
  it('zeigt bei ABUS sieben Modelle in der vorgegebenen Reihenfolge, mit Technik und Richtwert', () => {
    oeffnen('kundentyp', { customerType: 'privat' });
    expect(suche('Welches Modell von ABUS?')).toBeNull();
    marke('abus');
    const modell = feld('Welches Modell von ABUS?');
    expect(optionen(modell)).toEqual([
      'Bitte wählen', 'ABUS Vitess 1000', 'ABUS Vitess 2000', 'ABUS Vitess 4000', 'ABUS Bravus 2000', 'ABUS Bravus 3000', 'ABUS Magtec 1500', 'ABUS Magtec 2500',
    ]);
    const tabelle = [...behaelter.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((zelle) => zelle.textContent?.replace(/\s/g, ' ')));
    expect(tabelle).toHaveLength(ABUS_MODELLE.length);
    expect(tabelle[0]).toEqual(['Vitess 1000', 'Intop, 6 Zuhaltungen', '42,90 €']);
    expect(tabelle[4]).toEqual(['Bravus 3000', 'Wendeschlüssel, 3 Ebenen', '64,90 €']);
    expect(text()).toContain('kein Festpreis. Sie bekommen Ihr eigenes Angebot.');
    expect(knopf('Weiter').disabled).toBe(true);
    expect(hinweis()).toBe('Bitte wählen Sie das ABUS-Modell.');
    fuellen(modell, 'magtec-2500');
    expect(knopf('Weiter').disabled).toBe(false);
    expect(suche('Ausführung der Zylinder')).toBeNull();
    fuellen(feld('Welches Modell von ABUS?'), 'vitess-2000');
    expect(suche('Ausführung der Zylinder')).not.toBeNull();
  });

  it('BKS danach geht ohne Modell, kein früheres ABUS-Modell bleibt; der Kunde sieht, was zu prüfen ist', () => {
    oeffnen('kundentyp', mitTueren('bravus-2000', { ...HAUSTUER, type: 'doppelzylinder', measureA: '28', measureB: '32' }, { ...neueTuer('t2', 'Hoftor'), type: 'schloss-86ti45' }));
    marke('bks');
    expect(stand()).toMatchObject({ desiredSystem: 'bks', abusModell: '' });
    expect(stand().doors.map((door) => [door.label, door.type, door.measureA, door.measureB])).toEqual([['Haustür', 'doppelzylinder', '', ''], ['Hoftor', '', '', '']]);
    expect(stand().access[HAUPTSCHLUESSEL]).toEqual(['t1', 't2']);
    expect(knopf('Weiter').disabled).toBe(false);
    expect(text()).toContain('Bitte prüfen Sie Ihre Türen');
    expect(text()).toContain('Haustür: 28 mm außen gibt es bei BKS nicht. Bitte wählen Sie das Maß neu.');
    expect(text()).toContain('Hoftor: Bitte wählen Sie die Bauform neu.');
    marke('abus');
    expect(feld('Welches Modell von ABUS?').value).toBe('');
  });

  it('steht im Abschluss an jeder Position des Plans und in der Übersicht', () => {
    oeffnen('abschluss', {
      ...EINGABE,
      ...mitTueren('bravus-2000', { ...HAUSTUER, type: 'doppelzylinder', measureA: '35', measureB: '40' }, { ...neueTuer('t2', 'Hoftor'), type: 'schloss-86ti45' }),
      groups: [{ uid: HAUPTSCHLUESSEL, name: 'Leitung', schluessel: 3 }],
    });
    const plan = behaelter.querySelector('section[aria-labelledby="eigener-plan"]')!;
    expect([...plan.querySelectorAll('ol > li')].map((li) => li.textContent)).toEqual([
      '1. HaustürDoppelzylinder · ABUS Bravus 2000 · außen 35 / innen 40 mm · 1 Stück',
      '2. HoftorVorhängeschloss 86TI/45 als Set · ABUS Bravus 2000 · 30/10 mm im Set · 1 Stück',
    ]);
    expect(plan.textContent).toContain('2 Schließpositionen, 3 Schlüssel, Sicherungskarte inklusive');
    expect(text().split('ABUS Bravus 2000').length).toBeGreaterThan(5);
  });
});

describe('Maße (Abnahme 04, 05 und 09)', () => {
  it('fragt erst außen, dann innen, mit der Messanleitung einmal direkt an der Auswahl', () => {
    oeffnen('tueren', mitTueren('magtec-1500', HAUSTUER, neueTuer('t2', 'Büro')));
    const [erste, zweite] = zeilen();
    const aussen = feld('Maß außen', erste);
    expect(aussen.compareDocumentPosition(feld('Maß innen', erste)) & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(optionen(aussen)).toEqual(['Noch nicht gemessen', ...[30, 35, 40, 45, 50, 55, 60, 65, 70].map((mm) => `${mm} mm`)]);
    expect(text().split(MESS_ANLEITUNG)).toHaveLength(2);
    expect(erste.textContent).toContain(MESS_ANLEITUNG);
    for (const zeile of [erste, zweite]) {
      expect(document.getElementById(feld('Maß außen', zeile).getAttribute('aria-describedby')!)?.textContent).toBe(MESS_ANLEITUNG);
    }
    fuellen(aussen, '30');
    fuellen(feld('Maß innen', erste), '55');
    fuellen(feld('Maß außen', erste), '55');
    expect(stand().doors[0]).toMatchObject({ measureA: '55', measureB: '55' });
  });

  it('bietet verkürzte Paare nur bei Vitess und Bravus; das Innenmaß springt nie', () => {
    oeffnen('tueren', mitTueren('vitess-1000', { ...HAUSTUER, measureA: '30', measureB: '35' }));
    fuellen(feld('Maß außen'), '28');
    expect(stand().doors[0]).toMatchObject({ measureA: '28', measureB: '' });
    expect(optionen(feld('Maß innen'))).toEqual(['Noch nicht gemessen', '32 mm', '37 mm', '42 mm', '47 mm']);
    fuellen(feld('Maß innen'), '42');
    expect(knopf('Fertig, weiter').disabled).toBe(false);
  });

  it('nimmt 28 oder 75 mm bei Magtec über „Anderes Maß anfragen“ genau so auf, der Rest der Liste bleibt', () => {
    oeffnen('tueren', mitTueren('magtec-1500', HAUSTUER, { ...neueTuer('t2', 'Büro'), type: 'knaufzylinder', measureA: '40', measureB: '30' }));
    const [erste] = zeilen();
    klick([...erste.querySelectorAll('button')].find((b) => b.textContent === 'Anderes Maß anfragen')!);
    fuellen(feld<HTMLInputElement>('Maß außen in mm', erste), '75');
    expect(knopf('Fertig, weiter').disabled).toBe(true);
    expect(hinweis()).toBe('Tür 1: Tragen Sie auch das Maß innen ein.');
    fuellen(feld<HTMLInputElement>('Maß innen in mm', erste), '40');
    expect(erste.textContent).toContain('Preis auf Anfrage. Wir übernehmen Ihr Maß genau so.');
    expect(knopf('Fertig, weiter').disabled).toBe(false);
    fuellen(feld<HTMLInputElement>('Maß außen in mm', erste), '28');
    expect(stand().doors.map((door) => [door.measureA, door.measureB])).toEqual([['28', '40'], ['40', '30']]);
    // Zurück zur Liste: kein Nachbarmaß, der Kunde wählt neu.
    klick([...erste.querySelectorAll('button')].find((b) => b.textContent === 'Maß aus der Liste wählen')!);
    expect(stand().doors[0]).toMatchObject({ measureA: '', measureB: '' });
    expect(feld('Maß außen', erste).tagName).toBe('SELECT');
  });

  it('beim Halbzylinder ist nur außen wählbar, innen steht fest 10 mm', () => {
    oeffnen('tueren', mitTueren('magtec-2500', { ...HAUSTUER, type: 'halbzylinder' }));
    fuellen(feld('Maß außen'), '70');
    expect(suche('Maß innen')).toBeNull();
    expect(zeilen()[0].textContent).toContain('Maß innenfest 10 mm');
  });
});

describe('Vorhängeschlösser und Sonderformen (Abnahme 06 und 07)', () => {
  it('legt ein Vorhängeschloss als eigene Position an, als Set ohne Zylinderlänge', () => {
    oeffnen('tueren', mitTueren('magtec-1500', HAUSTUER));
    klick(knopf('Vorhängeschloss hinzufügen'));
    const zeile = zeilen()[1];
    fuellen(feld<HTMLInputElement>('Bezeichnung', zeile), 'Hoftor');
    expect(stand().doors[1]).toMatchObject({ label: 'Hoftor', type: 'schloss-86ti45' });
    expect(stand().access[HAUPTSCHLUESSEL]).toHaveLength(2);
    expect(zeile.textContent).toContain('Preis auf Anfrage. Vorhängeschloss mit passendem Halbzylinder 30/10 mm.');
    expect(suche('Maß außen', zeile)).toBeNull();
    expect(optionen(feld('Bauform', zeile))).toEqual([
      'Weiß ich noch nicht', 'Doppelzylinder', 'Knaufzylinder', 'Halbzylinder', 'Vorhängeschloss 86TI/45 als Set', 'Vorhängeschloss TITALIUM 480-TI45',
      'Hebelzylinder Ø 24 mm', 'Außenrundzylinder Typ A, Ø 28 mm',
    ]);
    klick(knopf('Fertig, weiter'));
    expect(behaelter.querySelector('table')?.textContent).toContain('Hoftor');
  });

  it('480-TI45 fehlt bei Magtec 2500; nach dem Wechsel schlägt der Konfigurator das 86TI/45 vor, der Kunde bestätigt', () => {
    const tor = { ...neueTuer('t2', 'Hoftor'), type: 'schloss-480ti45' };
    oeffnen('kundentyp', mitTueren('magtec-1500', HAUSTUER, tor));
    fuellen(feld('Welches Modell von ABUS?'), 'magtec-2500');
    expect(text()).toContain('Hoftor: anderes Schloss nötig');
    expect(stand().doors[1].type).toBe('schloss-480ti45');
    klick(knopf('86TI/45 anfragen'));
    expect(stand().doors[1].type).toBe('schloss-86ti45');
    expect(text()).not.toContain('anderes Schloss nötig');
    schliessen();
    // Wer im ersten Schritt nicht entscheidet, tut es bei den Türen.
    oeffnen('tueren', mitTueren('magtec-2500', HAUSTUER, tor));
    expect(knopf('Fertig, weiter').disabled).toBe(true);
    expect(optionen(feld('Bauform', zeilen()[0])).join()).not.toContain('480-TI45');
    klick(knopf('Ohne Schloss weiterplanen'));
    expect(stand().doors[1].type).toBe('');
    expect(knopf('Fertig, weiter').disabled).toBe(false);
  });

  it('fragt beim Schließeinsatz V83 nach dem vorhandenen Schloss und bietet dann den Fotoplatz an', () => {
    oeffnen('tueren', mitTueren('bravus-2000', { ...neueTuer('t1', 'Lager'), type: 'schloss-v83' }));
    expect(feld('Bauform').selectedOptions[0].textContent).toBe('Schließeinsatz V83 für die Serie 83');
    expect(knopf('Fertig, weiter').disabled).toBe(true);
    fuellen(feld('Ist schon ein Schloss der Serie 83 vorhanden?'), 'nein');
    expect(suche('Gewünschter Schlosskörper')).not.toBeNull();
    fuellen(feld('Ist schon ein Schloss der Serie 83 vorhanden?'), 'ja');
    fuellen(feld<HTMLInputElement>('Genaue Bezeichnung des Schlosses'), 'Testschloss');
    klick(knopf('Fertig, weiter'));
    klick(knopf('Fertig, weiter'));
    expect(text()).toContain('Fotos zu Schloss, Hebel oder Zusatzschloss');
  });

  it('zeigt zum Hebelzylinder nur dessen Angaben und Teile zugeklappt auf Anfrage', () => {
    oeffnen('tueren', mitTueren('bravus-3000', HAUSTUER));
    fuellen(feld('Bauform'), 'hebelzylinder');
    for (const name of ['Einsatzort', 'Öffnungsrichtung', 'Vorhandener Hebel']) expect(suche(name), name).not.toBeNull();
    expect(suche('Maß außen')).toBeNull();
    expect(text()).toContain('Bei Bravus prüfen wir die Einbaumaße gesondert.');
    const teile = behaelter.querySelector('details')!;
    expect(teile.open).toBe(false);
    klick(teile.querySelector<HTMLInputElement>('input[type="checkbox"]')!);
    expect(stand().teile).toEqual(['modulstege']);
    expect(suche('Angaben zu den Teilen')).not.toBeNull();
  });

  it('bei BKS gibt es weder ABUS-Schlösser noch „Anderes Maß“ noch Teile', () => {
    oeffnen('tueren', { desiredSystem: 'bks', doors: [HAUSTUER] });
    expect(knoepfe('Vorhängeschloss hinzufügen')).toHaveLength(0);
    expect(knoepfe('Anderes Maß anfragen')).toHaveLength(0);
    expect(behaelter.querySelector('details')).toBeNull();
    expect(optionen(feld('Bauform'))).toContain('Vorhangschloss');
    expect(text()).toContain(MESS_ANLEITUNG);
  });
});
