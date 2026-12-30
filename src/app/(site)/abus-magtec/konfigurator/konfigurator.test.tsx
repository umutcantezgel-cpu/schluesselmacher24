// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Konfiguratoren ABUS Magtec im DOM (Paket B28-MAGTEC-01), in beiden Zuständen des Schalters
 * `preiseBestaetigt`:
 * - false: gleiche Bedienung wie BKS PZ 88, Preise sichtbar mit „Preise in Abstimmung, Bestellung bald möglich“;
 *   am Ende statt „In den Warenkorb“ die kostenlose Anfrage mit der vollständigen Zusammenstellung.
 * - true: derselbe Weg wie BKS PZ 88 bis in den Warenkorb.
 * Die enthaltenen Schlüssel folgen der Zylinderzahl (drei je Zylinder). Seit dem Meeting vom 21.12.2026: Schlüssel ohne
 * Sprung (REQ-27), Hinweis zum Preis einer Nachbestellung (REQ-28), Schraube liegt bei (REQ-31). Seit dem Nachtrag vom
 * 30.12.2026 (A-202): Modell 1500 oder 2500, jedes andere Maß ungerundet als Anfrage, Vorhängeschlösser als eigene Position.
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
/** Preise freigegeben, wie nach der Bestätigung durch den Inhaber; in den Daten stehen sie bis dahin auf gesperrt. */
const FREI = { ...defaults.abusMagtec(), preiseBestaetigt: true };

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
  it('zwei Zylinder bringen sechs Schlüssel mit, zwei weitere kosten je 8,90 €; am Ende die Anfrage statt des Warenkorbs', async () => {
    // Stand der Daten: neue Preise vom 30.12.2026, noch nicht bestätigt.
    rendern(<MagtecGleichKonfigurator daten={defaults.abusMagtec()} messhilfe={messhilfe} />);
    expect(text()).toContain(PREISE_IN_ABSTIMMUNG);
    expect(text()).toContain(`ab ${euro(4490)}`);
    masseWaehlen('30', '30');
    expect(text()).not.toContain(`ab ${euro(4490)}Bruttopreis`);

    // Zweiter Zylinder: Die enthaltenen Schlüssel steigen von 3 auf 6.
    klicken(knopf('Stückzahl Zylinder 1 erhöhen'));
    expect(text()).toContain('Mit Ihren 2 Zylindern sind bereits 6 Schlüssel inklusive. Möchten Sie weitere bestellen?');
    expect(text()).toContain('6 Schlüssel inklusive, keine zusätzlichen');
    expect(text()).toContain(euro(8980));
    klicken(knopf('Zusätzliche Schlüssel erhöhen'), 2);
    expect(text()).toContain(`6 Schlüssel inklusive + 2 zusätzliche = 8 Schlüssel, zusätzlich ${euro(1780)}`);
    expect(text()).toContain(euro(8980 + 1780));

    // Erst die vollständige Übersicht, dann die Anfrage; einen Warenkorb gibt es nicht.
    klicken(knopf('Weiter'));
    expect(text()).toContain('Ihre Schließung');
    expect(text()).toContain('Sicherungskarte und Nachbestellung');
    expect(text()).toContain('bevor Sie die Anfrage schicken');
    expect(() => knopf('In den Warenkorb')).toThrow();
    klicken(knopf('Weiter'));
    expect(text()).toContain('Kostenlos anfragen');
    expect(text()).toContain(`laut Preisraster ${euro(10_760)}`);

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
    rendern(<MagtecEinzelKonfigurator daten={FREI} messhilfe={messhilfe} />);
    expect(text()).not.toContain(PREISE_IN_ABSTIMMUNG);
    expect(text()).toContain(`${VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb.`);

    const halb = [...behaelter.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find((i) => i.value === 'halbzylinder');
    if (!halb) throw new Error('Auswahl Halbzylinder fehlt');
    klicken(halb);
    expect(text()).toContain('Maß A (Schlüsselseite)');
    expect(text()).toContain('Die andere Seite hat fest 10 mm.');
    waehlen(feld<HTMLSelectElement>('Maß A (Schlüsselseite)'), '30');
    expect(text()).toContain(euro(3490));

    klicken(knopf('Weiter'));
    expect(text()).toContain('Halbzylinder, Standard · 30 mm (Schlüsselseite) / innen 10 mm fest');
    klicken(knopf('In den Warenkorb'));
    const [position] = useCartStore.getState().items;
    if (position?.kind !== 'abus-magtec' || position.bestellung.weg !== 'einzel') throw new Error('Position fehlt');
    expect(position.unitPriceCents).toBe(3490);
    expect(position.bestellung.zylinder[0]).toMatchObject({ ausfuehrung: 'halb', aussenMm: 30, schluessel: 3 });
    expect(position.bestellung.zylinder[0]).not.toHaveProperty('innenMm');
    expect(push).toHaveBeenCalledWith('/warenkorb');
    expect(senden).not.toHaveBeenCalled();
  });
});

describe('Modell 1500 oder 2500 (A-202)', () => {
  const preis = () => text();

  it('fragt zuerst nach dem Modell; ein Wechsel ändert die Preise und lässt Tür, Maße und Schlüssel stehen', () => {
    rendern(<MagtecEinzelKonfigurator daten={FREI} messhilfe={messhilfe} />);
    expect(radio('magtec-1500').checked).toBe(true);
    klicken(radio('doppel-ng'));
    tippen(feld('Tür (freiwillig)'), 'Haustür');
    masseWaehlen('30', '35');
    // Abnahmepunkt 03: Magtec 1500, 30/35 mit Not- und Gefahrenfunktion.
    expect(preis()).toContain(euro(5370));

    klicken(radio('magtec-2500'));
    expect(preis()).toContain('Sie haben auf ABUS Magtec 2500 gewechselt. Türen, Maße und Schlüssel bleiben. Bitte prüfen Sie Ihre Auswahl und die Preise.');
    expect(feld('Tür (freiwillig)').value).toBe('Haustür');
    expect([feld<HTMLSelectElement>('Außenmaß A').value, feld<HTMLSelectElement>('Innenmaß B').value]).toEqual(['30', '35']);
    expect(preis()).toContain(euro(5870));
    expect(preis()).not.toContain(euro(5370));

    klicken(knopf('Weiter'));
    expect(preis()).toContain('ABUS Magtec 2500');
    klicken(knopf('In den Warenkorb'));
    const [position] = useCartStore.getState().items;
    expect(position).toMatchObject({ kind: 'abus-magtec', unitPriceCents: 5870, bestellung: { modell: 'magtec-2500' } });
  });

  it('zusätzliche Schlüssel zurück auf 0: Der Aufpreis fällt wieder weg (Abnahmepunkt 10)', () => {
    rendern(<MagtecGleichKonfigurator daten={FREI} messhilfe={messhilfe} />);
    masseWaehlen('30', '30');
    klicken(knopf('Zusätzliche Schlüssel erhöhen'), 2);
    expect(text()).toContain(euro(4490 + 1780));
    klicken(knopf('Zusätzliche Schlüssel verringern'), 2);
    expect(text()).toContain('3 Schlüssel inklusive, keine zusätzlichen');
    expect(text()).not.toContain(euro(4490 + 1780));
    expect(text()).not.toContain(euro(1780));
  });
});

describe('Anderes Maß anfragen (A-202)', () => {
  it('30/55 und 55/30 sind zwei verschiedene Zylinder; die Auswahl beginnt bei 30 mm', () => {
    rendern(<MagtecEinzelKonfigurator daten={FREI} messhilfe={messhilfe} />);
    klicken(radio('knaufzylinder'));
    expect(optionen(feld<HTMLSelectElement>('Außenmaß A')).slice(1)).toEqual([30, 35, 40, 45, 50, 55, 60, 65, 70]);
    masseWaehlen('55', '30');
    klicken(knopf('Weiter'));
    expect(text()).toContain('außen 55 mm / innen 30 mm');
    expect(text()).not.toContain('außen 30 mm / innen 55 mm');
    klicken(knopf('In den Warenkorb'));
    expect(useCartStore.getState().items[0]).toMatchObject({ bestellung: { zylinder: [{ aussenMm: 55, innenMm: 30 }] } });
  });

  it('28/37 bleibt 28/37, auch nach einem Wechsel der Funktion, und endet in der kostenlosen Anfrage ohne Betrag', async () => {
    rendern(<MagtecGleichKonfigurator daten={FREI} messhilfe={messhilfe} />);
    expect(text()).toContain('Schritt 1 von 2');
    klicken(knopf('Anderes Maß anfragen'));
    expect(text()).toContain('Tragen Sie beide Maße so ein, wie Sie gemessen haben. Wir runden nichts');
    tippen(feld('Außenmaß A'), '28');
    tippen(feld('Innenmaß B'), '37');
    klicken(radio('doppel-ng'));
    expect([feld('Außenmaß A').value, feld('Innenmaß B').value]).toEqual(['28', '37']);
    expect(text()).toContain('Schritt 1 von 3');
    expect(text()).toContain('Preis auf Anfrage');

    klicken(knopf('Weiter'));
    expect(text()).toContain('außen 28 mm / innen 37 mm');
    expect(text()).toContain('Preis auf Anfrage');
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
    expect(text()).toContain('Mit Ihren 10 Zylindern sind bereits 30 Schlüssel inklusive.');
    expect(feld('Zusätzliche Schlüssel').value).toBe('2');
    expect(text()).toContain(euro(44_900 + 1780));
    tippen(feld('Stückzahl'), '110');
    expect(text()).toContain('Mit Ihren 20 Zylindern sind bereits 60 Schlüssel inklusive.');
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

  it('480-TI45 passt nur zu Magtec 1500: Nach dem Wechsel auf 2500 bestätigt der Kunde das 86TI/45 (Abnahmepunkte 06 und 07)', () => {
    rendern(<MagtecGleichKonfigurator daten={FREI} messhilfe={messhilfe} />);
    masseWaehlen('30', '30');
    klicken(knopf('Vorhängeschloss hinzufügen'));
    tippen(feld('Wo kommt das Schloss hin? (freiwillig)'), 'Hoftor');
    // Kein zweiter Zylinder, keine Schlüsselpauschale: Betrag und Schlüssel bleiben, das Schloss steht auf Anfrage.
    expect(text()).toContain('3 Schlüssel inklusive, keine zusätzlichen');
    expect(text()).toContain(euro(4490));
    expect(radio('86ti45').checked).toBe(true);
    klicken(radio('480ti45'));

    klicken(radio('magtec-2500'));
    expect(text()).toContain('Vorhängeschloss TITALIUM 480-TI45 passt nicht zu ABUS Magtec 2500');
    expect([...behaelter.querySelectorAll('input[type="radio"]')].map((r) => (r as HTMLInputElement).value)).not.toContain('480ti45');
    expect(knopf('Weiter').disabled).toBe(true);
    const [tausch] = [...behaelter.querySelectorAll('button')].filter((b) => leer(b.textContent).endsWith(' anfragen') && b.textContent!.includes('86TI/45'));
    klicken(tausch);
    expect(text()).not.toContain('passt nicht zu');
    expect(feld('Wo kommt das Schloss hin? (freiwillig)').value).toBe('Hoftor');

    klicken(knopf('Weiter'));
    expect(text()).toContain('Hoftor');
    expect(text()).toContain('1 × Vorhängeschloss 86TI/45 als Set');
    expect(text()).toContain(euro(4990));
    expect(() => knopf('In den Warenkorb')).toThrow();
  });

  it('die Einzelschließung bietet kein Vorhängeschloss an', () => {
    rendern(<MagtecEinzelKonfigurator daten={FREI} messhilfe={messhilfe} />);
    expect(() => knopf('Vorhängeschloss hinzufügen')).toThrow();
  });
});
