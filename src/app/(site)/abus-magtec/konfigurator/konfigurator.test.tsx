// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Konfiguratoren ABUS Magtec.1500 im DOM (Paket B28-MAGTEC-01), in beiden Zuständen des Schalters
 * `preiseBestaetigt`:
 * - false: gleiche Bedienung wie BKS PZ 88, Preise sichtbar mit „Preise in Abstimmung, Bestellung bald möglich“;
 *   am Ende statt „In den Warenkorb“ die kostenlose Anfrage mit der vollständigen Zusammenstellung.
 * - true: derselbe Weg wie BKS PZ 88 bis in den Warenkorb.
 * Die enthaltenen Schlüssel folgen der Zylinderzahl (drei je Zylinder). Seit dem Meeting vom 21.12.2026: verkürzte
 * Zylinder 28/32 bis 28/47 als Anfrage (REQ-24), Sondermaß (REQ-25), Schlüssel ohne Sprung (REQ-27), Hinweis zum Preis
 * einer Nachbestellung (REQ-28), Schraube liegt bei (REQ-31), Vorhängeschloss nur zum Halbzylinder 30 mm (REQ-32).
 * Seit dem Wettbewerbs-Check (REQ-62): Maße ohne Vorbelegung, Aufpreis an jedem Maß, Sicherungskarte neben der
 * Schlüsselzahl.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/abus-magtec',
  useSearchParams: () => new URLSearchParams(),
}));

const senden = vi.hoisted(() => vi.fn<(eingabe: unknown) => Promise<{ ok: boolean; reference: string; notices: string[] }>>(async () => ({ ok: true, reference: 'SM24-A-2026-0042', notices: [] })));
vi.mock('@/lib/actions/records', () => ({ submitRecord: (eingabe: unknown) => senden(eingabe) }));
// Bot-Schutz ohne Wartezeit: Der echte Schutz wartet einige Sekunden und fragt den Server.
vi.mock('@/components/forms/formular-schutz', () => ({
  useFormularSchutz: () => ({
    ids: { start: 's', honigtopf: 'h' },
    bereit: () => true,
    vorbereiten: async () => {},
    felderFuellen: () => {},
    daten: async () => ({ start: 'test', website: '' }),
    antwortBeachten: () => {},
  }),
  SchutzFelder: () => null,
}));

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { useCartStore } = await import('@/lib/store/cart');
const { VERSANDPARTNER_SATZ } = await import('@/lib/versand/versandpartner');
const { SYSTEM_ANFRAGE_QUELLE } = await import('@/lib/zylindersystem/anfrage');
const { PREISE_IN_ABSTIMMUNG } = await import('@/lib/zylindersystem/kern');
const { nachbestellHinweis } = await import('@/lib/abus-magtec/fragen');
const { MagtecGleichKonfigurator } = await import('./gleich');
const { MagtecEinzelKonfigurator } = await import('./einzel');

const messhilfe = defaults.cylinderCatalog().measuringInfo;

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.history.replaceState(null, '');
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  useCartStore.getState().clear();
  push.mockClear();
  senden.mockClear();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  window.localStorage.clear();
});

function rendern(element: React.ReactElement) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(element);
  });
}

const leer = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const euro = (cents: number) => leer(formatCents(cents));
const text = () => leer(behaelter.textContent);

function knopf(name: string): HTMLButtonElement {
  const k = [...behaelter.querySelectorAll('button')].find((b) => leer(b.textContent) === name);
  if (!k) throw new Error(`Knopf „${name}“ fehlt`);
  return k;
}

function klicken(el: HTMLElement, mal = 1) {
  for (let i = 0; i < mal; i += 1) {
    act(() => {
      el.click();
    });
  }
}

/** Eingabefeld zu seiner Beschriftung. */
function feld<T extends HTMLElement = HTMLInputElement>(beschriftung: string): T {
  const label = [...behaelter.querySelectorAll('label')].find((l) => leer(l.textContent).startsWith(beschriftung));
  const el = label?.htmlFor ? document.getElementById(label.htmlFor) : null;
  if (!el) throw new Error(`Feld „${beschriftung}“ fehlt`);
  return el as T;
}

function waehlen(el: HTMLSelectElement, wert: string) {
  act(() => {
    el.value = wert;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

/** Beide Maße des offenen Zylinders wählen; vorbelegt ist keines. */
function masseWaehlen(aussen: string, innen: string) {
  waehlen(feld<HTMLSelectElement>('Außenmaß A'), aussen);
  waehlen(feld<HTMLSelectElement>('Innenmaß B'), innen);
}

function radio(wert: string): HTMLInputElement {
  const r = [...behaelter.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find((i) => i.value === wert);
  if (!r) throw new Error(`Auswahl „${wert}“ fehlt`);
  return r;
}

const optionen = (el: HTMLSelectElement) => [...el.options].map((o) => Number(o.value));

/** Eingabe wie per Tastatur: Wert setzen und das Ereignis auslösen, auf das React hört. */
function tippen(auswahl: string | HTMLInputElement, wert: string) {
  const feld = typeof auswahl === 'string' ? behaelter.querySelector<HTMLInputElement>(auswahl) : auswahl;
  if (!feld) throw new Error(`Feld ${auswahl} fehlt`);
  const setzen = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setzen.call(feld, wert);
    feld.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('Preise in Abstimmung: Sperrschließung bis zur kostenlosen Anfrage', () => {
  it('zwei Zylinder bringen sechs Schlüssel mit, zwei weitere kosten je 9,90 €; am Ende die Anfrage statt des Warenkorbs', async () => {
    // Gesperrter Zustand nur im Test: Seit A-121 sind die Preise in den Daten freigegeben.
    rendern(<MagtecGleichKonfigurator daten={{ ...defaults.abusMagtec(), preiseBestaetigt: false }} messhilfe={messhilfe} />);
    expect(text()).toContain(PREISE_IN_ABSTIMMUNG);
    expect(text()).toContain(`ab ${euro(4990)}`);
    masseWaehlen('30', '30');
    expect(text()).not.toContain(`ab ${euro(4990)}Bruttopreis`);

    // Zweiter Zylinder: Die enthaltenen Schlüssel steigen von 3 auf 6.
    klicken(knopf('Stückzahl Zylinder 1 erhöhen'));
    expect(text()).toContain('Sie haben mit Ihren 2 Zylindern bereits 6 Schlüssel inklusive. Möchten Sie weitere bestellen?');
    expect(text()).toContain('6 Schlüssel inklusive, keine zusätzlichen');
    expect(text()).toContain(euro(9980));
    klicken(knopf('Zusätzliche Schlüssel erhöhen'), 2);
    expect(text()).toContain(`6 Schlüssel inklusive + 2 zusätzliche = 8 Schlüssel, zusätzlich ${euro(1980)}`);
    expect(text()).toContain(euro(9980 + 1980));

    // Erst die vollständige Übersicht, dann die Anfrage; einen Warenkorb gibt es nicht.
    klicken(knopf('Weiter'));
    expect(text()).toContain('Ihre Schließung');
    expect(text()).toContain('Sicherungskarte und Nachbestellung');
    expect(text()).toContain('bevor Sie die Anfrage schicken');
    expect(() => knopf('In den Warenkorb')).toThrow();
    klicken(knopf('Weiter'));
    expect(text()).toContain('Kostenlos anfragen');
    expect(text()).toContain(`laut Preisraster ${euro(11960)}`);

    waehlen(feld<HTMLSelectElement>('Anrede'), 'Frau');
    tippen('input[autocomplete="given-name"]', 'Erika');
    tippen('input[autocomplete="family-name"]', 'Muster');
    tippen('input[autocomplete="email"]', 'erika@example.org');
    tippen('input[autocomplete="tel"]', '0301234567');
    const einwilligung = behaelter.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (!einwilligung) throw new Error('Einwilligung fehlt');
    klicken(einwilligung);

    await act(async () => {
      knopf('Kostenlos anfragen').click();
    });
    expect(senden).toHaveBeenCalledTimes(1);
    expect(senden.mock.calls[0][0]).toMatchObject({
      kind: 'anfrage',
      area: 'gleichschliessende-zylinder',
      process: 'gefuehrte-anfrage',
      contact: { salutation: 'Frau', firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
      payload: {
        quelle: SYSTEM_ANFRAGE_QUELLE,
        system: 'abus-magtec',
        consent: true,
        bestellung: { weg: 'sperr', gruppen: [{ schluessel: 8, zylinder: [{ ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, menge: 2 }] }] },
      },
      summary: [],
    });
    expect(text()).toContain('Ihre Anfrage ist bei uns');
    expect(text()).toContain('SM24-A-2026-0042');
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(push).not.toHaveBeenCalled();
  });
});

describe('Preise freigegeben: derselbe Weg wie BKS PZ 88', () => {
  it('Einzelschließung mit Halbzylinder 30/10 bis in den Warenkorb', () => {
    expect(defaults.abusMagtec().preiseBestaetigt).toBe(true);
    rendern(<MagtecEinzelKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    expect(text()).not.toContain(PREISE_IN_ABSTIMMUNG);
    expect(text()).toContain(`${VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb.`);

    const halb = [...behaelter.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find((i) => i.value === 'halbzylinder');
    if (!halb) throw new Error('Auswahl Halbzylinder fehlt');
    klicken(halb);
    expect(text()).toContain('Maß A (Schlüsselseite)');
    expect(text()).toContain('Die andere Seite hat fest 10 mm.');
    waehlen(feld<HTMLSelectElement>('Maß A (Schlüsselseite)'), '30');
    expect(text()).toContain(euro(3990));

    klicken(knopf('Weiter'));
    expect(text()).toContain('Halbzylinder, Standard · 30 mm (Schlüsselseite) / innen 10 mm fest');
    klicken(knopf('In den Warenkorb'));
    const [position] = useCartStore.getState().items;
    if (position?.kind !== 'abus-magtec' || position.bestellung.weg !== 'einzel') throw new Error('Position fehlt');
    expect(position.unitPriceCents).toBe(3990);
    expect(position.bestellung.zylinder[0]).toMatchObject({ ausfuehrung: 'halb', aussenMm: 30, schluessel: 3 });
    expect(position.bestellung.zylinder[0]).not.toHaveProperty('innenMm');
    expect(push).toHaveBeenCalledWith('/warenkorb');
    expect(senden).not.toHaveBeenCalled();
  });
});

describe('Verkürzte Zylinder 28/32 bis 28/47 (REQ-24)', () => {
  it('28 mm gibt es nur mit Not- und Gefahrenfunktion und nur mit 32, 37, 42 oder 47 mm innen', () => {
    rendern(<MagtecGleichKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    expect(optionen(feld<HTMLSelectElement>('Außenmaß A'))).not.toContain(28);
    expect(text()).toContain('Kürzer als 30 mm? Verkürzte Zylinder gibt es als Doppelzylinder „Mit Not- und Gefahrenfunktion“.');

    klicken(radio('doppel-ng'));
    const aussen = feld<HTMLSelectElement>('Außenmaß A');
    const texte = (auswahl: HTMLSelectElement) => [...auswahl.options].map((o) => leer(o.textContent));
    expect(texte(aussen).slice(0, 4)).toEqual(['Bitte wählen', '28 mm · Preis auf Anfrage', '30 mm', '35 mm · + 4,00 €']);
    expect(optionen(aussen)).not.toContain(27);
    expect(text()).toContain('Verkürzte Zylinder gibt es außen mit 28 mm und innen mit 32, 37, 42 oder 47 mm. Die Not- und Gefahrenfunktion ist auch bei diesen Maßen dabei. Den Preis nennen wir Ihnen auf Anfrage.');

    masseWaehlen('28', '32');
    expect(optionen(feld<HTMLSelectElement>('Innenmaß B'))).toEqual([32, 37, 42, 47]);
    expect(texte(feld<HTMLSelectElement>('Innenmaß B'))[0]).toBe('32 mm · Preis auf Anfrage');
    // Zurück auf ein Standardmaß: 32 mm innen gibt es dort nicht mehr.
    waehlen(feld<HTMLSelectElement>('Außenmaß A'), '35');
    expect(feld<HTMLSelectElement>('Innenmaß B').value).toBe('30');
    waehlen(feld<HTMLSelectElement>('Außenmaß A'), '28');
    // Ausführung ohne verkürzte Maße: 28 mm rückt auf 30 mm.
    klicken(radio('doppel-standard'));
    expect(feld<HTMLSelectElement>('Außenmaß A').value).toBe('30');
  });

  it('ändert kein Maß still: Der Hinweis nennt das alte und das neue, die nächste Maßeingabe räumt ihn weg', () => {
    rendern(<MagtecGleichKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    const hinweis = () => [...behaelter.querySelectorAll('[role="status"]')].map((el) => leer(el.textContent)).find((t) => t.startsWith('Wir haben')) ?? null;
    masseWaehlen('30', '30');
    klicken(radio('doppel-ng'));
    expect(hinweis()).toBeNull();
    // Das Außenmaß zieht das Innenmaß mit: 28/30 gibt es nicht.
    waehlen(feld<HTMLSelectElement>('Außenmaß A'), '28');
    expect(hinweis()).toBe('Wir haben Ihre Maße auf 28/32 mm geändert, weil es 28/30 mm in dieser Ausführung nicht gibt.');
    waehlen(feld<HTMLSelectElement>('Innenmaß B'), '47');
    expect(hinweis()).toBeNull();
    // Funktion wechseln.
    klicken(radio('doppel-standard'));
    expect(hinweis()).toBe('Wir haben Ihre Maße auf 30/45 mm geändert, weil es 28/47 mm in dieser Ausführung nicht gibt.');
    // Andere Angaben lassen ihn stehen, erst ein neues Maß nicht.
    tippen(feld('Tür (freiwillig)'), 'Haustür');
    expect(hinweis()).not.toBeNull();
    waehlen(feld<HTMLSelectElement>('Innenmaß B'), '40');
    expect(hinweis()).toBeNull();
    // Bauform wechseln, ohne dass etwas rückt.
    klicken(radio('knaufzylinder'));
    expect(hinweis()).toBeNull();
  });

  it('eine Zusammenstellung mit 28/37 endet in der kostenlosen Anfrage, ohne Betrag für diesen Zylinder', async () => {
    rendern(<MagtecGleichKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    klicken(radio('doppel-ng'));
    expect(text()).toContain('Schritt 1 von 2');
    waehlen(feld<HTMLSelectElement>('Außenmaß A'), '28');
    waehlen(feld<HTMLSelectElement>('Innenmaß B'), '37');
    expect(text()).toContain('Schritt 1 von 3');
    expect(text()).toContain('Preis auf Anfrage');

    klicken(knopf('Weiter'));
    expect(text()).toContain('außen 28 mm / innen 37 mm · Preis auf Anfrage');
    expect(text()).toContain('Für verkürzte Zylinder und Sondermaße nennen wir Ihnen den Preis im Angebot.');
    expect(() => knopf('In den Warenkorb')).toThrow();
    klicken(knopf('Weiter'));
    tippen(feld('Vorname'), 'Erika');
    tippen(feld('Nachname'), 'Muster');
    tippen(feld('E-Mail-Adresse'), 'erika@example.org');
    tippen(feld('Telefon'), '0301234567');
    klicken(behaelter.querySelector<HTMLInputElement>('input[type="checkbox"]')!);
    await act(async () => {
      knopf('Kostenlos anfragen').click();
    });
    expect(senden.mock.calls[0][0]).toMatchObject({
      payload: { system: 'abus-magtec', bestellung: { gruppen: [{ zylinder: [{ ausfuehrung: 'doppel-ng', aussenMm: 28, innenMm: 37 }] }] } },
    });
    // Ohne Wahl geht keine Anrede mit (REQ-58).
    expect(senden.mock.calls[0][0]).not.toHaveProperty('contact.salutation');
    expect(text()).toContain('Ihre Anfrage ist bei uns');
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});

describe('Hinweise und Zubehör', () => {
  it('Schlüssel springen nicht: 1 auf 10 Zylinder ergibt 30 enthaltene, 110 getippt höchstens 60 (REQ-27)', () => {
    rendern(<MagtecGleichKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    tippen(feld('Zusätzliche Schlüssel'), '2');
    tippen(feld('Stückzahl'), '10');
    expect(text()).toContain('Sie haben mit Ihren 10 Zylindern bereits 30 Schlüssel inklusive.');
    expect(feld('Zusätzliche Schlüssel').value).toBe('2');
    expect(text()).toContain(euro(49900 + 1980));
    tippen(feld('Stückzahl'), '110');
    expect(text()).toContain('Sie haben mit Ihren 20 Zylindern bereits 60 Schlüssel inklusive.');
    expect(text()).not.toContain('90 Schlüssel');
    tippen(feld('Stückzahl'), '1');
    expect(text()).toContain('3 Schlüssel inklusive + 2 zusätzliche = 5 Schlüssel');
  });

  it('nennt am Schlüsselfeld den Preis der Erstauslieferung und der Nachbestellung (REQ-28)', () => {
    rendern(<MagtecEinzelKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    expect(text()).toContain(leer(nachbestellHinweis(defaults.abusMagtec())));
    expect(text()).toContain('ab dem 6. Monat');
  });

  it('neben der Schlüsselzahl der Sperrschließung steht, dass eine Sicherungskarte für die ganze Schließung gilt', () => {
    const satz = 'Zum Lieferumfang gehört eine Sicherungskarte. Sie gilt für die ganze Schließung, nicht für jeden Zylinder einzeln.';
    rendern(<MagtecGleichKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    expect(text()).toContain(satz);
    act(() => wurzel?.unmount());
    // Einzelschließung: Jeder Zylinder hat seine eigene Schließung, der Satz wäre dort falsch.
    rendern(<MagtecEinzelKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    expect(text()).not.toContain('nicht für jeden Zylinder einzeln');
  });

  it('Übersicht nennt den Umbau nach falschem Messen (REQ-25)', () => {
    rendern(<MagtecEinzelKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    masseWaehlen('30', '30');
    klicken(knopf('Weiter'));
    expect(text()).toContain('Falsch gemessen?');
    expect(text()).toContain('Die Zylinder sind modular');
  });

  it('die Schraube liegt bei; die Länge der alten ist freiwillig (REQ-31)', () => {
    rendern(<MagtecGleichKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    expect(text()).toContain('Eine passende Schraube liegt bei.');
    expect(text()).not.toContain('Neue Stulpschraube mitbestellen');
    masseWaehlen('30', '30');
    tippen(feld('Länge der alten Schraube in mm'), '6');
    expect(knopf('Weiter').disabled).toBe(true);
    tippen(feld('Länge der alten Schraube in mm'), '60');
    klicken(knopf('Weiter'));
    expect(text()).toContain('liegt bei · Länge der alten Schraube 60 mm');
  });

  it('Vorhängeschloss nur zum Halbzylinder mit 30 mm; ein anderes Maß hebt die Wahl auf und sagt warum (REQ-32)', () => {
    rendern(<MagtecGleichKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    expect(text()).not.toContain('Vorhängeschloss');
    klicken(radio('halbzylinder'));
    // Ohne Maß steht noch nicht fest, ob es passt.
    waehlen(feld<HTMLSelectElement>('Maß A (Schlüsselseite)'), '30');
    const kaestchen = () => [...behaelter.querySelectorAll('label')].find((l) => leer(l.textContent) === 'Vorhängeschloss für diesen Halbzylinder dazu')!.querySelector('input')!;
    klicken(kaestchen());
    expect(kaestchen().checked).toBe(true);
    expect(text()).toContain('Es schließt dann mit demselben Schlüssel wie Ihre Tür.');
    expect(text()).toContain(euro(3990));

    waehlen(feld<HTMLSelectElement>('Maß A (Schlüsselseite)'), '40');
    expect(kaestchen().checked).toBe(false);
    expect(kaestchen().disabled).toBe(true);
    expect(text()).toContain('Das Vorhängeschloss passt nur zum Halbzylinder mit 30 mm Schlüsselseite. Längere Halbzylinder stehen über und blockieren.');
    // Zurück auf 30 mm kommt die Wahl nicht von selbst wieder.
    waehlen(feld<HTMLSelectElement>('Maß A (Schlüsselseite)'), '30');
    expect(kaestchen().checked).toBe(false);
    expect(knopf('Weiter').disabled).toBe(false);
  });
});
