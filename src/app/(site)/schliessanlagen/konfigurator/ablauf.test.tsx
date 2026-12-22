// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { formatCents } from '@/lib/format';
import { defaults } from '@/lib/data/defaults';
import {
  HAUPTSCHLUESSEL,
  INITIAL,
  LIEFERZEIT_KURZ,
  LIEFERZEIT_LANG,
  bauformenAusKatalog,
  neueTuer,
  schliessanlageVorgang,
  tuerenFuerWohnungen,
  type Lieferprofil,
  type ProjectData,
} from '@/lib/projektanfrage/schliessanlage';
import { SCHLIESSANLAGE_EINGABE as EINGABE } from '@/test/projektanfrage-eingaben';

/*
 * Bedienung des Projektkonfigurators im DOM (REQ-37, REQ-42 bis REQ-45): Die Tests klicken und tippen wie ein Kunde,
 * die Nutzlast läuft am Ende durch die echte Prüfung des Servers. Es wird nichts gesendet; alle Daten sind erfunden (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const gesendet = vi.hoisted(() => ({ letzte: null as null | { payload: Record<string, unknown>; uploads: unknown[] } }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schliessanlagen/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/actions/records', () => ({
  submitRecord: async (eingabe: { payload: Record<string, unknown>; uploads: unknown[] }) => {
    gesendet.letzte = eingabe;
    return { ok: true, reference: 'SM24-P-2026-0001', notices: [] };
  },
}));
vi.mock('@/components/forms/formular-schutz', () => ({
  useFormularSchutz: () => ({ daten: async () => ({ start: '', website: '' }), antwortBeachten: () => {} }),
  SchutzFelder: () => null,
}));

const { ProjektKonfigurator } = await import('./projekt-konfigurator');
const { STEPS } = await import('./schritte/liste');

const KATALOG = defaults.cylinderCatalog();
const BAUFORMEN = bauformenAusKatalog(KATALOG);
const SPEICHER = 'sm24:flow:schliessanlagen-projekt';
const ANFAHRT = { zeilen: ['Testweg 1', '00000 Testort'], href: 'https://www.google.com/maps/search/?api=1&query=Testweg' };

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.history.replaceState(null, '');
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  gesendet.letzte = null;
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});
afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
});

/** Konfigurator mit gespeichertem Zwischenstand auf einem Schritt öffnen; ohne Schritt leer von vorn. */
function oeffnen(stepId?: string, teil: Partial<ProjectData> = {}, version = 2, lieferprofil?: Lieferprofil) {
  if (stepId) window.localStorage.setItem(SPEICHER, JSON.stringify({ version, stepId, data: { ...INITIAL, ...teil } }));
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<ProjektKonfigurator doorTypes={BAUFORMEN} measuringInfo={KATALOG.measuringInfo} anfahrt={ANFAHRT} lieferprofil={lieferprofil} />);
  });
}

const alleKnoepfe = (name: string) => [...behaelter.querySelectorAll('button')].filter((b) => b.textContent?.trim().startsWith(name));
function knopf(name: string): HTMLButtonElement {
  const treffer = alleKnoepfe(name)[0];
  if (!treffer) throw new Error(`Knopf „${name}“ fehlt`);
  return treffer;
}
const klick = (el: HTMLElement) => act(() => el.click());
const text = () => behaelter.textContent ?? '';
const titel = () => behaelter.querySelector('[data-schritt-titel]')?.textContent;
const hinweis = () => behaelter.querySelector('[data-gesperrt-hinweis]')?.textContent ?? '';
const zeilen = () => [...behaelter.querySelectorAll('ul > li[id]')] as HTMLLIElement[];
const stand = () => (JSON.parse(window.localStorage.getItem(SPEICHER) ?? '{}') as { data: ProjectData }).data;

/** Feld über seine Beschriftung; `in` begrenzt auf eine Zeile der Liste. */
function feld<T extends HTMLElement = HTMLInputElement>(beschriftung: string, bereich: ParentNode = behaelter): T {
  const label = [...bereich.querySelectorAll('label[for]')].find((l) => l.textContent?.startsWith(beschriftung));
  const el = label && document.getElementById(label.getAttribute('for')!);
  if (!el) throw new Error(`Feld „${beschriftung}“ fehlt`);
  return el as unknown as T;
}
function fuellen(el: HTMLInputElement | HTMLSelectElement, wert: string) {
  act(() => {
    const prototyp = el instanceof window.HTMLSelectElement ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototyp, 'value')!.set!.call(el, wert);
    el.dispatchEvent(new window.Event(el instanceof window.HTMLSelectElement ? 'change' : 'input', { bubbles: true }) as unknown as Event);
  });
}
function waehlen(name: string, wert: string) {
  const el = behaelter.querySelector<HTMLInputElement>(`input[name="${name}"][value="${wert}"]`);
  if (!el) throw new Error(`Auswahl ${name}=${wert} fehlt`);
  klick(el);
}
const optionen = (el: HTMLSelectElement) => [...el.options].map((o) => o.textContent);

const ZWEI_TUEREN: Partial<ProjectData> = {
  doors: [neueTuer('t1', 'Haustür'), neueTuer('t2', 'Büro')],
  access: { [HAUPTSCHLUESSEL]: ['t1', 't2'] },
};

describe('Projektkonfigurator Schließanlage: Bedienung (REQ-43)', () => {
  it('führt in neun Schritten bis zum Absenden, und der Server nimmt die Nutzlast an', async () => {
    oeffnen();
    expect(titel()).toBe('Wer plant das Projekt?');
    waehlen('kundentyp', 'privat');
    waehlen('marke', 'bks');
    klick(knopf('Weiter'));
    waehlen('objektart', 'einfamilienhaus');
    fuellen(feld('Standort des Objekts'), '35576 Testort');
    klick(knopf('Weiter'));
    waehlen('bestand', 'nein');
    klick(knopf('Weiter'));
    waehlen('horizont', 'keine');
    klick(knopf('Weiter'));
    fuellen(feld('Bezeichnung'), 'Haustür');
    fuellen(feld<HTMLSelectElement>('Bauform'), 'doppelzylinder');
    fuellen(feld<HTMLSelectElement>('Maß außen'), '30');
    fuellen(feld<HTMLSelectElement>('Maß innen'), '35');
    klick(knopf('Fertig, weiter'));
    expect(titel()).toBe('Wer öffnet welche Türen?');
    klick(knopf('Fertig, weiter'));
    expect(titel()).toBe('Unterlagen hochladen');
    klick(knopf('Weiter'));
    waehlen('montage', 'ja');
    waehlen('beratung', 'telefon');
    waehlen('zeitraum', 'sofort');
    klick(knopf('Weiter'));
    fuellen(feld('Vorname'), 'Erika');
    fuellen(feld('Nachname'), 'Muster');
    fuellen(feld('E-Mail'), 'erika@example.org');
    fuellen(feld('Telefon'), '0301234567');
    expect(knopf('Projekt absenden').disabled).toBe(true);
    // REQ-37: Der Plan kommt nach dem Absenden auch per E-Mail (Anhang der Eingangsbestätigung).
    expect(text()).toContain('Danach bekommen Sie den Plan auch mit der Eingangsbestätigung per E-Mail.');
    klick([...behaelter.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].at(-1)!);
    await act(async () => knopf('Projekt absenden').click());
    expect(text()).toContain('SM24-P-2026-0001');
    const vorgang = schliessanlageVorgang(gesendet.letzte!.payload, { contact: EINGABE.contact, doorTypes: BAUFORMEN, uploads: [] });
    expect(vorgang.ok).toBe(true);
  });

  it('REQ-43a: Mehrfamilienhaus mit 0 bis 48 Wohnungen füllt Türen und Schlüssel, Eingetragenes bleibt', () => {
    oeffnen('objekt', { customerType: 'privat', objektart: 'mehrfamilienhaus', standort: 'Testort' });
    const wohnungen = feld('Wie viele Wohnungen?');
    expect([wohnungen.value, wohnungen.min, wohnungen.max]).toEqual(['0', '0', '48']);
    expect(alleKnoepfe('Türen für die Wohnungen eintragen')).toHaveLength(0);
    expect(text()).toContain('Größere Häuser tragen Sie bitte als Türliste im Schritt Unterlagen ein.');
    fuellen(wohnungen, '4');
    klick(knopf('Türen für die Wohnungen eintragen'));
    expect(stand().doors.map((door) => door.label)).toEqual(['Haustür', 'Keller', 'Wohnung 1', 'Wohnung 2', 'Wohnung 3', 'Wohnung 4']);
    expect(stand().doorCount).toBe(6);
    // Danach steht etwas in der Liste: Der Knopf kann nichts mehr überschreiben.
    expect(alleKnoepfe('Türen für die Wohnungen eintragen')).toHaveLength(0);
    for (const weg of ['Leerer Plan', 'Ein Schlüssel für alle Türen', 'Einfamilienhaus mit Gartenhaus']) expect(text()).not.toContain(weg);
  });

  it('REQ-43a: ändert sich die Zahl der Wohnungen, zieht der Knopf die unveränderte Liste nach, von 4 auf 6 und auf 0', () => {
    oeffnen('objekt', { customerType: 'privat', objektart: 'mehrfamilienhaus', standort: 'Testort' });
    const wohnungen = feld('Wie viele Wohnungen?');
    fuellen(wohnungen, '4');
    klick(knopf('Türen für die Wohnungen eintragen'));
    expect(alleKnoepfe('Auf ')).toHaveLength(0);
    fuellen(wohnungen, '6');
    expect(text()).toContain('In der Türliste stehen 4 Wohnungen, angegeben sind 6.');
    klick(knopf('Auf 6 Wohnungen anpassen'));
    expect(stand().doors).toHaveLength(8);
    expect(stand().groups).toHaveLength(7);
    expect(stand()).toMatchObject({ doorCount: 8, lockPoints: 8 });
    expect(text()).toContain('Ihre Türen und Schlüssel sind eingetragen.');
    fuellen(wohnungen, '0');
    klick(knopf('Wohnungen entfernen'));
    expect(stand().doors.map((door) => door.label)).toEqual(['Haustür', 'Keller']);
    expect(stand().groups.map((group) => group.name)).toEqual(['Hauptschlüssel']);
    expect(stand().doorCount).toBe(2);
    fuellen(wohnungen, '1');
    klick(knopf('Auf 1 Wohnung anpassen'));
    expect(stand().doors).toHaveLength(3);
  });

  it('REQ-43a: eine bearbeitete Liste überschreibt der Knopf nie, die Abweichung steht sichtbar da', () => {
    const plan = tuerenFuerWohnungen(4);
    plan.doors[2].label = 'Erdgeschoss links';
    oeffnen('objekt', { customerType: 'privat', objektart: 'mehrfamilienhaus', standort: 'Testort', wohnungen: 4, ...plan });
    for (const [zahl, satz] of [['6', 'Bitte ergänzen Sie die Türen im Schritt Türen'], ['0', 'Bitte entfernen Sie überzählige Türen und Schlüssel']]) {
      fuellen(feld('Wie viele Wohnungen?'), zahl);
      expect(text()).toContain(`In der Türliste stehen 4 Wohnungen, angegeben sind ${zahl}. ${satz}`);
      expect(alleKnoepfe('Auf ')).toHaveLength(0);
      expect(alleKnoepfe('Wohnungen entfernen')).toHaveLength(0);
      expect(knopf('Weiter').disabled).toBe(false);
    }
    expect(stand().doors).toHaveLength(6);
  });

  it('REQ-43b: jeder Zähler geht auf 0, „Weiter“ bleibt frei', () => {
    oeffnen('objekt', { customerType: 'privat', objektart: 'mehrfamilienhaus', standort: 'Testort' });
    const zaehler = [...behaelter.querySelectorAll<HTMLInputElement>('input[type="number"]')];
    expect(zaehler).toHaveLength(7);
    for (const el of zaehler) {
      expect(el.min, el.getAttribute('aria-label') ?? '').toBe('0');
      fuellen(el, '0');
    }
    expect(stand()).toMatchObject({ wohnungen: 0, buildings: 0, properties: 0, areas: 0, doorCount: 0, lockPoints: 0, userCount: 0 });
    expect(knopf('Weiter').disabled).toBe(false);
    // Nur ganze Zahlen: Der Server nähme 1,5 nicht an.
    fuellen(feld('Anzahl Gebäude'), '1.5');
    expect(stand().buildings).toBe(1);
    expect(feld('Anzahl Gebäude').value).toBe('1');
  });

  it('REQ-43b: auch Türen und Schlüssel lassen sich mit 0 vormerken', () => {
    oeffnen('tueren', ZWEI_TUEREN);
    klick([...zeilen()[0].querySelectorAll('button')].find((b) => b.textContent?.includes('verringern'))!);
    expect(stand().doors[0].qty).toBe(0);
    klick(knopf('Fertig, weiter'));
    fuellen(feld('Anzahl Schlüssel'), '0');
    expect(stand().groups[0].schluessel).toBe(0);
    expect(knopf('Fertig, weiter').disabled).toBe(false);
  });

  it('REQ-43c: kein Schritt „Nutzer und Rollen“, je Schlüssel nur Name und Anzahl, kein Freitext', () => {
    expect(STEPS.map((s) => s.id)).not.toContain('nutzer');
    oeffnen('objekt', { customerType: 'privat' });
    expect(feld('Wie viele Personen bekommen einen Schlüssel?').value).toBe('1');
    act(() => wurzel!.unmount());
    oeffnen('berechtigungen', ZWEI_TUEREN);
    expect([...zeilen()[0].querySelectorAll('label[for]')].map((l) => l.textContent?.replace(/\s*\*.*$/, ''))).toEqual(['Name des Schlüssels', 'Anzahl Schlüssel']);
    expect(behaelter.querySelectorAll('textarea')).toHaveLength(0);
    for (const alt of ['Rollen und Abteilungen', 'Rangfolge', 'Personen in dieser Gruppe', 'Weitere Türen oder Bereiche']) expect(text()).not.toContain(alt);
  });

  it('REQ-43d: „Tür hinzufügen“ steht über der Liste, die neue Zeile bekommt den Fokus', () => {
    oeffnen('tueren', ZWEI_TUEREN);
    const oben = knopf('Tür hinzufügen');
    expect(oben.compareDocumentPosition(zeilen()[0]) & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    klick(oben);
    expect(zeilen()).toHaveLength(3);
    expect(text()).toContain('Ihre Türen (3)');
    expect(document.activeElement).toBe(feld('Bezeichnung', zeilen()[2]));
  });

  it('REQ-37: mit ausgefüllter PDF-Vorlage genügt eine Zeile, der Schritt sagt es und lässt weiter', () => {
    oeffnen('tueren');
    expect(text()).toContain('Sie haben unseren Schließplan schon ausgefüllt? Dann genügt hier eine Zeile, zum Beispiel „siehe Plan“.');
    fuellen(feld('Bezeichnung'), 'siehe Plan');
    klick(knopf('Fertig, weiter'));
    klick(knopf('Fertig, weiter'));
    expect(titel()).toBe('Unterlagen hochladen');
  });

  it('REQ-43e: Bauform mit Vorhangschloss, Maße nur als Auswahl ohne 32', () => {
    oeffnen('tueren', ZWEI_TUEREN);
    const zeile = zeilen()[0];
    const bauform = feld<HTMLSelectElement>('Bauform', zeile);
    expect(optionen(bauform)).toEqual(['Weiß ich noch nicht', ...KATALOG.forms.filter((f) => f.active).map((f) => f.label), 'Vorhangschloss']);
    const aussen = feld<HTMLSelectElement>('Maß außen', zeile);
    const innen = feld<HTMLSelectElement>('Maß innen', zeile);
    for (const el of [aussen, innen]) {
      expect(el.tagName).toBe('SELECT');
      expect(optionen(el)).toEqual(expect.arrayContaining(['Noch nicht gemessen', '30 mm', '35 mm', '80 mm']));
      expect(optionen(el)).not.toContain('32 mm');
    }
    fuellen(aussen, '30');
    fuellen(bauform, 'vorhangschloss');
    expect(zeile.textContent).toContain('Beim Vorhangschloss klären wir Größe und Bügel im Angebot.');
    expect(zeile.querySelectorAll('select')).toHaveLength(1);
    expect(stand().doors[0]).toMatchObject({ type: 'vorhangschloss', measureA: '', measureB: '' });
    expect(text()).toContain('Wir prüfen jedes Maß vor dem Angebot.');
  });

  it('REQ-43f: Not- und Gefahrenfunktion je Doppelzylinder, mit Hinweis bei BKS und 27 mm', () => {
    oeffnen('tueren', { ...ZWEI_TUEREN, desiredSystem: 'bks' });
    const [erste, zweite] = zeilen();
    expect(erste.textContent).not.toContain('Gefahrenfunktion');
    fuellen(feld<HTMLSelectElement>('Bauform', erste), 'doppelzylinder');
    expect(zweite.textContent).not.toContain('Gefahrenfunktion');
    klick(erste.querySelector<HTMLInputElement>('input[type="checkbox"]')!);
    expect(stand().doors.map((door) => door.gefahrenfunktion)).toEqual([true, false]);
    expect(erste.textContent).not.toContain('nur einseitig von außen');
    fuellen(feld<HTMLSelectElement>('Maß innen', erste), '27');
    expect(erste.textContent).toContain('Bei 27 mm gibt es diese Funktion bei BKS nur einseitig von außen.');
    // Die kurze Seite liegt immer außen (REQ-23): 27 mm innen ist meist vertauscht gemessen.
    const vertauscht = 'Die kurze Seite mit 27 mm liegt dabei immer außen, nicht innen. Bitte prüfen Sie Ihre Maße.';
    expect(erste.textContent).toContain(vertauscht);
    fuellen(feld<HTMLSelectElement>('Maß innen', erste), '35');
    fuellen(feld<HTMLSelectElement>('Maß außen', erste), '27');
    expect(erste.textContent).toContain('nur einseitig von außen');
    expect(erste.textContent).not.toContain(vertauscht);
    fuellen(feld<HTMLSelectElement>('Bauform', erste), 'halbzylinder');
    expect(stand().doors[0].gefahrenfunktion).toBe(false);
  });

  it('REQ-24: bei ABUS nennt der Hinweis am Maß die verkürzten Maße; andere Marken und das Vorhangschloss haben keinen', () => {
    const satz = 'ABUS führt 27 mm nicht. Die verkürzten Maße 28/32 bis 28/47 mm tragen Sie bitte unter „Bemerkung“ ein.';
    oeffnen('tueren', { ...ZWEI_TUEREN, desiredSystem: 'abus' });
    const [erste] = zeilen();
    expect(erste.textContent).toContain(satz);
    for (const name of ['Maß außen', 'Maß innen']) {
      const hinweisId = feld<HTMLSelectElement>(name, erste).getAttribute('aria-describedby')!;
      expect(document.getElementById(hinweisId)?.textContent, name).toBe(satz);
    }
    // Hinweis, keine Sperre: Die Maßreihen je Marke sind noch offen.
    expect(optionen(feld<HTMLSelectElement>('Maß außen', erste))).toContain('27 mm');
    fuellen(feld<HTMLSelectElement>('Bauform', erste), 'vorhangschloss');
    expect(erste.textContent).not.toContain(satz);
  });

  it('REQ-24: bei BKS und ohne Vorgabe steht kein ABUS-Hinweis am Maß', () => {
    oeffnen('tueren', { ...ZWEI_TUEREN, desiredSystem: 'bks' });
    expect(text()).not.toContain('ABUS führt');
    expect(feld('Maß außen', zeilen()[0]).getAttribute('aria-describedby')).toBeNull();
  });

  it('REQ-43g: „Fertig, weiter“ und „Weitere … hinzufügen“ sind klar getrennt', () => {
    oeffnen('tueren', ZWEI_TUEREN);
    expect(knopf('Fertig, weiter').textContent).toBe('Fertig, weiter zu den Schlüsseln');
    expect(knopf('Fertig, weiter').className).toContain('bg-primary');
    expect(knopf('Weitere Tür hinzufügen').className).toContain('border-accent');
    klick(knopf('Fertig, weiter'));
    expect(knopf('Fertig, weiter').textContent).toBe('Fertig, weiter');
    expect(knopf('Weiteren Schlüssel hinzufügen').className).toContain('border-accent');
  });

  it('REQ-43h: Hauptschlüssel vorbelegt, wächst mit und ist abwählbar; keine Frage nach „alle öffnen alles“', () => {
    oeffnen('tueren');
    fuellen(feld('Bezeichnung'), 'Haustür');
    klick(knopf('Weitere Tür hinzufügen'));
    fuellen(feld('Bezeichnung', zeilen()[1]), 'Keller');
    klick(knopf('Fertig, weiter'));
    const haken = () => [...behaelter.querySelectorAll<HTMLInputElement>('table input[type="checkbox"]')];
    expect(haken().map((h) => [h.getAttribute('aria-label'), h.checked])).toEqual([
      ['„Hauptschlüssel“ öffnet „Haustür“', true],
      ['„Hauptschlüssel“ öffnet „Keller“', true],
    ]);
    expect(behaelter.querySelector('caption')?.textContent).toBe('Schließmatrix: welcher Schlüssel welche Tür öffnet');
    klick(haken()[1]);
    expect(haken()[1].checked).toBe(false);
    expect(knopf('Fertig, weiter').disabled).toBe(false);
    for (const alt of ['Nein, alle Schlüssel', 'Noch nicht entschieden', 'Zentralschloss']) expect(text()).not.toContain(alt);
    expect(behaelter.querySelector('a[href="/gleichschliessende-zylinder"]')?.textContent).toBe('gleichschließende Zylinder');
    // Ganz ohne übergeordneten Schlüssel geht es auch; der Weg zurück steht daneben.
    klick(knopf('Schlüssel hinzufügen'));
    klick(knopf('Entfernen'));
    expect(stand().groups.some((group) => group.uid === HAUPTSCHLUESSEL)).toBe(false);
    klick(knopf('Hauptschlüssel wieder hinzufügen'));
    expect(stand().access[HAUPTSCHLUESSEL]).toHaveLength(2);
  });

  it('REQ-43h: am Telefon steht je Schlüssel eine Liste, zugeklappt mit den Türen in einem Satz', () => {
    oeffnen('berechtigungen', tuerenFuerWohnungen(2));
    const wohnung = zeilen()[1];
    expect(wohnung.textContent).toContain('Öffnet: Haustür, Keller, Wohnung 1');
    klick([...wohnung.querySelectorAll('button')].find((b) => b.textContent === 'Türen ändern')!);
    const liste = wohnung.querySelector('fieldset')!;
    expect(liste.className).toContain('md:hidden');
    expect(liste.textContent).toContain('Dieser Schlüssel öffnet');
    const haken = [...liste.querySelectorAll<HTMLInputElement>('input')];
    expect(haken.map((h) => h.checked)).toEqual([false, true, true, true, false]);
    klick(haken[0]);
    expect(stand().access['schluessel-wohnung-1']).toHaveLength(4);
  });

  it('REQ-43i: kein Schritt „Anzahl der Schlüssel“; ein alter Zwischenstand darauf beginnt sauber von vorn', () => {
    expect(STEPS.map((s) => s.id)).toEqual(['kundentyp', 'objekt', 'bestand', 'erweiterung', 'tueren', 'berechtigungen', 'dokumente', 'service', 'abschluss']);
    oeffnen('schluessel', { customerType: 'privat' }, 1);
    expect(titel()).toBe('Wer plant das Projekt?');
    expect(text()).not.toContain('Zwischenstand von zuletzt');
  });

  it('REQ-43i: mehrmals „Weitere Tür hinzufügen“ ist keine Falle: Hinweis mit Zeilennummer, Entfernen führt hinaus', () => {
    oeffnen('tueren', ZWEI_TUEREN);
    expect(knopf('Fertig, weiter').disabled).toBe(false);
    for (let i = 0; i < 3; i++) klick(knopf('Weitere Tür hinzufügen'));
    expect(zeilen()).toHaveLength(5);
    expect(knopf('Fertig, weiter').disabled).toBe(true);
    expect(hinweis()).toBe('Tür 3 hat noch keine Bezeichnung. Tragen Sie eine ein oder entfernen Sie die Zeile.');
    fuellen(feld('Bezeichnung', zeilen()[2]), 'Lager');
    expect(hinweis()).toBe('Tür 4 hat noch keine Bezeichnung. Tragen Sie eine ein oder entfernen Sie die Zeile.');
    for (let i = 0; i < 2; i++) klick([...zeilen()[3].querySelectorAll('button')].find((b) => b.textContent?.startsWith('Entfernen'))!);
    expect(document.activeElement?.textContent).toBe('Ihre Türen (3)');
    expect(hinweis()).toBe('');
    klick(knopf('Fertig, weiter'));
    expect(titel()).toBe('Wer öffnet welche Türen?');
  });

  it('REQ-43i: dieselbe Probe bei den Schlüsseln, auch ein Schlüssel ohne Tür nennt seine Nummer', () => {
    oeffnen('berechtigungen', ZWEI_TUEREN);
    for (let i = 0; i < 3; i++) klick(knopf('Weiteren Schlüssel hinzufügen'));
    expect(document.activeElement).toBe(feld('Name des Schlüssels', zeilen()[3]));
    expect(hinweis()).toBe('Schlüssel 2 hat noch keinen Namen. Tragen Sie einen ein oder entfernen Sie die Zeile.');
    fuellen(feld('Name des Schlüssels', zeilen()[1]), 'Büro');
    expect(hinweis()).toBe('Schlüssel 2 („Büro“) öffnet noch keine Tür. Haken Sie mindestens eine an oder entfernen Sie die Zeile.');
    klick([...behaelter.querySelectorAll<HTMLInputElement>('table input')].find((h) => h.getAttribute('aria-label') === '„Büro“ öffnet „Haustür“')!);
    for (let i = 0; i < 2; i++) klick([...zeilen()[2].querySelectorAll('button')].find((b) => b.textContent?.startsWith('Entfernen'))!);
    expect(hinweis()).toBe('');
    expect(knopf('Fertig, weiter').disabled).toBe(false);
  });

  it('REQ-43i: die einzige Zeile hat kein Entfernen, der Hinweis verspricht es auch nicht', () => {
    oeffnen('tueren');
    expect(hinweis()).toBe('Tür 1 hat noch keine Bezeichnung. Tragen Sie eine ein.');
    expect(alleKnoepfe('Entfernen')).toHaveLength(0);
  });

  it('REQ-43j: zwei freiwillige Uploads, keine Fotos von Türen und Zylindern', () => {
    oeffnen('dokumente');
    expect(text()).toContain('Alter oder ausgefüllter Schließplan');
    expect(text()).toContain('Skizze, Grundriss oder Türliste');
    expect(behaelter.querySelectorAll('input[type="file"]').length).toBeGreaterThanOrEqual(2);
    expect(text()).not.toMatch(/Fotos von Türen|eingebauten Zylinder/);
    expect(knopf('Weiter').disabled).toBe(false);
    act(() => wurzel!.unmount());
    oeffnen('bestand', { hasExisting: 'ja' });
    expect(text()).toContain('Den alten Schließplan laden Sie später im Schritt Unterlagen hoch.');
    expect(behaelter.querySelectorAll('input[type="file"]')).toHaveLength(0);
  });

  it('REQ-43k, REQ-43l: Erweiterung ohne „Weitere Immobilien“, mit der Frage nach der Sicherheit und dem richtigen Satz', () => {
    oeffnen('erweiterung');
    expect(text()).not.toContain('Immobilien');
    expect(text()).toContain('Wie sicher ist diese Erweiterung?');
    expect(behaelter.querySelectorAll('input[name="horizont"]')).toHaveLength(4);
    expect(text()).toContain('Die Schließanlage kann immer nach System bis zu einem gewissen Grad erweitert werden.');
    expect(text()).not.toContain('nur zu Beginn');
  });

  it('REQ-43m, REQ-43n: Service ohne Budget und Einbautermin, zwei Zeiträume und die Lieferzeit', () => {
    oeffnen('service');
    expect([...behaelter.querySelectorAll<HTMLInputElement>('input[name="zeitraum"]')].map((el) => el.value)).toEqual(['sofort', 'naechste-monate']);
    expect(text()).toContain('Sobald wie möglich, zeitnah');
    for (const alt of ['Budget', 'Einbautermin', 'laufenden Jahr', 'Zeitraum noch offen']) expect(text()).not.toContain(alt);
    expect(text()).toContain(LIEFERZEIT_KURZ);
    expect(text()).toContain(LIEFERZEIT_LANG);
  });
});

describe('Projektkonfigurator Schließanlage: Marke, Beratung und Abschluss', () => {
  it('REQ-42: Marke in Schritt 1, Werksprofil und Verlusthinweis ohne Versprechen eines Eigenprofils', () => {
    oeffnen();
    expect([...behaelter.querySelectorAll<HTMLInputElement>('input[name="marke"]')].map((el) => el.value)).toEqual(['bks', 'abus', 'offen']);
    waehlen('kundentyp', 'privat');
    expect(knopf('Weiter').disabled).toBe(true);
    expect(hinweis()).toContain('welche Marke');
    waehlen('marke', 'offen');
    expect(knopf('Weiter').disabled).toBe(false);
    expect(text()).toContain('Ihre Anlage liefern wir zurzeit im Werksprofil des Herstellers. Ein Eigenprofil bieten wir derzeit nicht an.');
    expect(text()).toContain('Bei Schlüsselverlust ist ein Ersatz der Schließung auf Anfrage möglich.');
  });

  it('REQ-42: Eigenprofil vom Server mit gepflegtem Text in Schritt 1 und im Überblick, der Verlusthinweis bleibt', () => {
    const eigen: Lieferprofil = { profil: 'eigenprofil', text: 'Ihre Anlage liefern wir in einem erfundenen Testprofil.' };
    oeffnen('kundentyp', {}, 2, eigen);
    expect(text()).toContain('Lieferung im Eigenprofil');
    expect(text()).toContain(`${eigen.text} Bei Schlüsselverlust ist ein Ersatz der Schließung auf Anfrage möglich.`);
    expect(text()).not.toContain('Werksprofil');
    act(() => wurzel?.unmount());
    oeffnen('abschluss', EINGABE, 2, eigen);
    expect(text()).toContain(`Eigenprofil. ${eigen.text}`);
    expect(text()).not.toContain('Werksprofil');
  });

  it('REQ-45: Beratungswege mit klarem Hinweis am Telefon, Anfahrt nur als Link, kein Video', () => {
    oeffnen('service');
    expect(text()).toContain('Nur ein allgemeiner Überblick über die Systeme, keine ausführliche Planung.');
    expect(text()).toContain('Ausführliches Beratungsgespräch, kostenpflichtig');
    expect(text()).not.toMatch(/video/i);
    expect(behaelter.querySelector('a[href*="google"]')).toBeNull();
    waehlen('beratung', 'werkstatt');
    const karte = behaelter.querySelector<HTMLAnchorElement>('a[href*="google"]')!;
    expect([karte.target, karte.rel]).toEqual(['_blank', 'noopener noreferrer']);
    expect(text()).toContain('Testweg 1');
    expect(behaelter.querySelector('iframe')).toBeNull();
  });

  it('REQ-37: der eigene Schließplan steht vor dem Absenden als Tabelle und geht per POST ohne Kontaktdaten ins PDF', () => {
    oeffnen('abschluss', { ...EINGABE, consent: false });
    const abschnitt = behaelter.querySelector('section[aria-labelledby="eigener-plan"]')!;
    expect(abschnitt.querySelector('h3')?.textContent).toBe('Ihr Schließplan');
    expect(abschnitt.querySelectorAll('tbody tr')).toHaveLength(2);
    // Erster Inhalt des Schritts, vor Vorschlag und Kontakt.
    expect(text().indexOf('Ihr Schließplan')).toBeLessThan(text().indexOf('Vorschlag aus Ihren Angaben'));
    const formular = abschnitt.querySelector('form')!;
    expect([formular.method, formular.getAttribute('action'), formular.target]).toEqual(['post', '/schliessanlagen/konfigurator/schliessplan.pdf', '_blank']);
    const plan = formular.querySelector<HTMLInputElement>('input[name="plan"]')!.value;
    expect(Object.keys(JSON.parse(plan) as object).sort()).toEqual(['access', 'desiredSystem', 'doors', 'groups']);
    for (const privat of ['erika', 'Muster', 'Testgenossenschaft', 'Testviertel', 'Brandschutz']) expect(plan).not.toContain(privat);
  });

  it('REQ-54: Aufmaß vor Ort am Anfang, bei den Maßen und vor dem Absenden, sonst nirgends', () => {
    const stellen: Record<string, string[]> = {};
    for (const schritt of ['kundentyp', 'objekt', 'bestand', 'erweiterung', 'tueren', 'berechtigungen', 'dokumente', 'service', 'abschluss']) {
      oeffnen(schritt, ZWEI_TUEREN);
      const boxen = [...behaelter.querySelectorAll('[data-block="aufmass"]')];
      stellen[schritt] = boxen.map((el) => el.getAttribute('data-position') ?? '');
      for (const box of boxen) {
        expect(box.querySelector('a')?.getAttribute('href')).toBe('/service-und-termin/vor-ort#einsatz');
        expect(box.closest('.sm24-ablauf-leiste')).toBeNull();
      }
      act(() => wurzel?.unmount());
      wurzel = null;
    }
    expect(stellen).toEqual({
      kundentyp: ['anfang'], objekt: [], bestand: [], erweiterung: [], tueren: ['mitte'], berechtigungen: [], dokumente: [], service: [], abschluss: ['ende'],
    });
  });

  it('REQ-54: im Schritt Türen ersetzt sie den Hilfeblock; dass Maße offen bleiben dürfen, steht weiter da', () => {
    oeffnen('tueren', ZWEI_TUEREN);
    expect(behaelter.querySelector('[data-block="hilfe"]')).toBeNull();
    expect(text()).toContain('Bauform und Maß dürfen offen');
  });

  it('REQ-44, REQ-43n: Sicherungskarte ohne Aufpreis und Lieferzeit im Abschluss, kein Betrag über 0', () => {
    oeffnen('abschluss', EINGABE);
    expect(text()).toContain('Die Sicherungskarte ist bei Ihrer Schließanlage inklusive.');
    expect(text()).toContain(LIEFERZEIT_LANG);
    const betraege = text().match(/\d[\d.]*,\d{2}\s*€/g) ?? [];
    expect(new Set(betraege)).toEqual(new Set([formatCents(0)]));
  });
});
