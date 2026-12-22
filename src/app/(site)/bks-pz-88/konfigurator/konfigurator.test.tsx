// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Konfiguratoren BKS PZ 88 im DOM (Paket B28-PZ88-01): Zylinder anlegen, Live-Preis, erst die vollständige Übersicht
 * und dann „In den Warenkorb“. Die Position im Warenkorb trägt die Zusammenstellung und den Preis aus der Preisliste.
 * Seit dem Meeting vom 21.12.2026: Gleichschließung statt Sperrschließung und nur eine Schließung (REQ-22, REQ-29),
 * keine Ausführung ohne Gefahrenfunktion und nie 27 mm beidseitig (REQ-23), Sondermaß als Anfrage (REQ-25),
 * zusätzliche Schlüssel ab 0 (REQ-27), Dialog über 20 Stück (REQ-30), Stulpschraube und Vorhängeschloss (REQ-31,
 * REQ-32), Zwischenspeicher (REQ-35).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/bks-pz-88',
  useSearchParams: () => new URLSearchParams(),
}));

const senden = vi.hoisted(() => vi.fn<(eingabe: unknown) => Promise<{ ok: boolean; reference: string; notices: string[] }>>(async () => ({ ok: true, reference: 'SM24-A-2026-0043', notices: [] })));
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
const { SperrKonfigurator } = await import('./sperr');
const { EinzelKonfigurator } = await import('./einzel');

const daten = defaults.bksPz88();
const messhilfe = defaults.cylinderCatalog().measuringInfo;
// Erfundene Kontaktdaten (G4).
const sonderanfrage = { email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' };
/** Doppelzylinder beidseitig 31/31 aus der Preisliste: Grundpreis und Aufpreis der Gefahrenfunktion. */
const DOPPEL = 2990 + 500;
const SCHLUESSEL = 790;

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
  // happy-dom kennt showModal/close nicht immer; die Schnittstelle genügt für die Prüfung.
  const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>;
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

afterEach(() => {
  abbauen();
  behaelter.remove();
  window.localStorage.clear();
});

function abbauen() {
  act(() => wurzel?.unmount());
  wurzel = null;
}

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

/** Eingabe wie per Tastatur: Wert setzen und das Ereignis auslösen, auf das React hört. */
function tippen(el: HTMLInputElement, wert: string) {
  const setzen = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setzen.call(el, wert);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function waehlen(el: HTMLSelectElement, wert: string) {
  act(() => {
    el.value = wert;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function radio(wert: string): HTMLInputElement {
  const r = [...behaelter.querySelectorAll<HTMLInputElement>('input[type="radio"]')].filter((i) => i.value === wert).at(-1);
  if (!r) throw new Error(`Auswahl „${wert}“ fehlt`);
  return r;
}

const optionen = (el: HTMLSelectElement) => [...el.options].map((o) => Number(o.value));
const dialogOffen = () => behaelter.querySelector('dialog')?.hasAttribute('open') ?? false;

describe('Gleichschließung', () => {
  it('eine Schließung mit zwei Zylindern und fünf Schlüsseln, Übersicht, dann Warenkorb', () => {
    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} />);
    // Der einzige Zylinder ist zum Bearbeiten offen.
    expect(text()).toContain('Maße dieses Zylinders');
    expect(text()).toContain('Sie haben mit Ihrem Zylinder bereits 3 Schlüssel inklusive. Möchten Sie weitere bestellen?');

    klicken(knopf('Zusätzliche Schlüssel erhöhen'), 2);
    klicken(knopf('Stückzahl Zylinder 1 erhöhen'));
    // Regel je Schließung (Preisliste): Die enthaltenen bleiben bei drei, auch mit zwei Zylindern.
    expect(text()).toContain('Sie haben mit Ihren 2 Zylindern bereits 3 Schlüssel inklusive.');
    expect(text()).toContain(`3 Schlüssel inklusive + 2 zusätzliche = 5 Schlüssel, zusätzlich ${euro(2 * SCHLUESSEL)}`);
    expect(text()).toContain(euro(2 * DOPPEL + 2 * SCHLUESSEL));

    klicken(knopf('Weiteren Zylinder hinzufügen'));
    expect(text()).toContain('Zylinder 2');
    expect(text()).toContain(euro(3 * DOPPEL + 2 * SCHLUESSEL));

    // Erst die vollständige Übersicht, dann der Warenkorb.
    expect(() => knopf('In den Warenkorb')).toThrow();
    klicken(knopf('Weiter'));
    expect(text()).toContain('Ihre Schließung');
    expect(text()).toContain('BKS-Servicetyp 8893');
    expect(text()).toContain('Lieferung ohne Sicherungskarte');
    expect(text()).toContain('Bruttopreis inkl. 19 % USt., zzgl. Versand.');

    klicken(knopf('In den Warenkorb'));
    const [position] = useCartStore.getState().items;
    if (position?.kind !== 'bks-pz88' || position.bestellung.weg !== 'sperr') throw new Error('Position fehlt');
    expect(position.unitPriceCents).toBe(3 * DOPPEL + 2 * SCHLUESSEL);
    expect(position.bestellung.gruppen.map((g) => [g.schluessel, g.zylinder.length])).toEqual([[5, 2]]);
    expect(push).toHaveBeenCalledWith('/warenkorb');
  });

  it('kein Knopf für eine weitere Schließgruppe und kein Wort „Sperrschließung“ (REQ-22, REQ-29)', () => {
    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} />);
    const knoepfe = [...behaelter.querySelectorAll('button')].map((b) => leer(b.textContent));
    expect(knoepfe.filter((k) => /gruppe/i.test(k))).toEqual([]);
    expect(knoepfe).toContain('Weiteren Zylinder hinzufügen');
    expect(text()).not.toMatch(/Sperrschließung|Schließgruppe/);
    expect(behaelter.querySelector('a[href="/schliessanlagen"]')?.textContent).toBe('Schließanlage');
  });
});

describe('Einzelschließung', () => {
  it('Schlüssel je Zylinder, Halbzylinder ohne Innenmaß, Übersicht, dann Warenkorb', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    klicken(knopf('Zusätzliche Schlüssel, Zylinder 1 erhöhen'));
    expect(text()).toContain(euro(DOPPEL + SCHLUESSEL));

    // Zweiter Zylinder, umgestellt auf den Halbzylinder: nur ein Maß, kein Innenmaß.
    klicken(knopf('Weiteren Zylinder hinzufügen'));
    klicken(radio('halbzylinder'));
    expect(text()).toContain('Maß A (Schlüsselseite)');
    expect(text()).toContain(euro(DOPPEL + SCHLUESSEL + 1990));

    klicken(knopf('Weiter'));
    expect(text()).toContain('Halbzylinder, Standard · BKS-Servicetyp 8891 · 31 mm (Schlüsselseite)');
    klicken(knopf('In den Warenkorb'));
    const [position] = useCartStore.getState().items;
    if (position?.kind !== 'bks-pz88' || position.bestellung.weg !== 'einzel') throw new Error('Position fehlt');
    expect(position.unitPriceCents).toBe(DOPPEL + SCHLUESSEL + 1990);
    expect(position.bestellung.zylinder[1]).not.toHaveProperty('innenMm');
    expect(position.bestellung.zylinder.map((z) => z.schluessel)).toEqual([4, 3]);
  });

  it('Entfernen-Knopf mit Symbol und Text, 44 px hoch (REQ-47)', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    klicken(knopf('Weiteren Zylinder hinzufügen'));
    const entfernen = knopf('Entfernen: Zylinder 2');
    expect(entfernen.className).toContain('min-h-touch');
    expect(entfernen.querySelector('svg')).not.toBeNull();
    klicken(entfernen);
    expect(text()).not.toContain('Zylinder 2');
    // Der Knopf ist weg, der Fokus steht auf dem nächsten sinnvollen Knopf statt am Seitenanfang.
    expect(document.activeElement).toBe(knopf('Weiteren Zylinder hinzufügen'));
  });
});

describe('Gefahrenfunktion (REQ-23)', () => {
  it('startet beidseitig mit 31/31; „ohne Gefahrenfunktion“ gibt es nicht', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    expect(radio('doppel-gf-beidseitig').checked).toBe(true);
    expect(() => radio('doppel-standard')).toThrow();
    expect(text()).not.toMatch(/ohne Gefahrenfunktion/i);
    expect(feld<HTMLSelectElement>('Außenmaß A').value).toBe('31');
  });

  it('27 mm ist beidseitig nicht wählbar, einseitig steht außen fest 27 mm', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    expect(optionen(feld<HTMLSelectElement>('Außenmaß A'))).not.toContain(27);
    expect(optionen(feld<HTMLSelectElement>('Innenmaß B'))).not.toContain(27);

    klicken(radio('doppel-gf-einseitig'));
    expect(optionen(feld<HTMLSelectElement>('Außenmaß A'))).toEqual([27]);
    expect(optionen(feld<HTMLSelectElement>('Innenmaß B'))).not.toContain(27);
    expect(text()).toContain('Beidseitig ist bei 27 mm technisch nicht möglich.');

    // Zurück auf beidseitig: 27 mm rückt auf das nächste erlaubte Maß, und das steht da.
    expect(text()).toContain('Wir haben Ihre Maße auf 27/31 mm geändert, weil es 31/31 mm in dieser Ausführung nicht gibt.');
    klicken(radio('doppel-gf-beidseitig'));
    expect(feld<HTMLSelectElement>('Außenmaß A').value).toBe('31');
    expect(text()).toContain('Wir haben Ihre Maße auf 31/31 mm geändert, weil es 27/31 mm in dieser Ausführung nicht gibt.');
  });

  it('auch als Sondermaß eingetippt geht 27 mm beidseitig nicht weiter', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    klicken(knopf('Länger als 80 mm? Sondermaß eingeben'));
    tippen(feld('Außenmaß A'), '27');
    tippen(feld('Innenmaß B'), '90');
    expect(knopf('Weiter').disabled).toBe(true);
    act(() => feld('Außenmaß A').focus());
    act(() => feld('Außenmaß A').blur());
    expect(behaelter.querySelector('[role="alert"]')?.textContent).toContain('Möglich sind 31, 35, 40');
  });
});

describe('Sondermaß (REQ-25)', () => {
  it('eingetippte Maße gehen als kostenlose Anfrage raus, nicht in den Warenkorb', async () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    klicken(knopf('Länger als 80 mm? Sondermaß eingeben'));
    tippen(feld('Außenmaß A'), '');
    expect(text()).toContain('Bitte tragen Sie Ihre Maße in Millimetern ein.');
    tippen(feld('Außenmaß A'), '85');
    tippen(feld('Innenmaß B'), '90');
    expect(text()).toContain('Preis auf Anfrage');
    klicken(knopf('Weiter'));
    expect(() => knopf('In den Warenkorb')).toThrow();
    expect(text()).toContain('außen 85 mm / innen 90 mm · Sondermaß, Preis auf Anfrage');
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
      kind: 'anfrage',
      payload: { system: 'bks-pz88', bestellung: { weg: 'einzel', zylinder: [{ aussenMm: 85, innenMm: 90 }] } },
    });
    expect(text()).toContain('SM24-A-2026-0043');
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('„Standardmaß wählen“ führt zurück zur Liste mit dem nächsten Maß', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    klicken(knopf('Länger als 80 mm? Sondermaß eingeben'));
    tippen(feld('Außenmaß A'), '95');
    klicken(knopf('Standardmaß wählen'));
    expect(feld<HTMLSelectElement>('Außenmaß A').value).toBe('80');
    expect(knopf('Weiter').disabled).toBe(false);
  });

  it('der Fokus folgt: ins erste Zahlenfeld und zurück auf die erste Auswahlliste', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    // Beim Laden wandert der Fokus nicht.
    expect(document.activeElement).toBe(document.body);
    act(() => knopf('Länger als 80 mm? Sondermaß eingeben').focus());
    klicken(knopf('Länger als 80 mm? Sondermaß eingeben'));
    expect(document.activeElement).toBe(feld('Außenmaß A'));
    expect(document.activeElement?.tagName).toBe('INPUT');
    // Tippen über 80 mm hinaus lässt den Fokus im Feld.
    tippen(feld('Außenmaß A'), '95');
    expect(document.activeElement).toBe(feld('Außenmaß A'));
    klicken(knopf('Standardmaß wählen'));
    expect(document.activeElement).toBe(feld('Außenmaß A'));
    expect(document.activeElement?.tagName).toBe('SELECT');

    // Einseitig steht außen fest 27 mm: Das erste Zahlenfeld ist das Innenmaß.
    klicken(radio('doppel-gf-einseitig'));
    klicken(knopf('Länger als 80 mm? Sondermaß eingeben'));
    expect(document.activeElement).toBe(feld('Innenmaß B'));
  });
});

describe('Stückzahl und Schlüssel (REQ-27, REQ-30)', () => {
  it('200 getippt: 20 Zylinder, Dialog mit beiden Wegen, enthaltene Schlüssel unverändert', () => {
    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} sonderanfrage={sonderanfrage} />);
    const menge = feld('Stückzahl');
    act(() => menge.focus());
    tippen(menge, '200');
    expect(menge.value).toBe('20');
    expect(dialogOffen()).toBe(true);
    const dialog = behaelter.querySelector('dialog')!;
    expect(leer(dialog.textContent)).toContain('Mehr als 20 Stück?');
    expect(leer(dialog.textContent)).toContain('Sie haben 200 eingegeben. War das ein Tippfehler? Wir haben die Stückzahl auf 20 gesetzt.');
    expect(leer(dialog.textContent)).toContain('Schreiben Sie uns kurz per E-Mail oder WhatsApp. Wir erstellen ein individuelles Angebot.');
    const ziele = [...dialog.querySelectorAll('a')].map((a) => decodeURIComponent(a.href));
    expect(ziele).toEqual([
      'mailto:werkstatt@example.org?subject=Angebot für mehr als 20 Zylinder BKS PZ 88',
      expect.stringContaining('phone=4915123456789&text=Hallo SCHLÜSSELMACHER24, ich brauche mehr als 20 Zylinder BKS PZ 88'),
    ]);

    // Escape schließt, der Fokus geht zurück ins Mengenfeld; der Weg steht danach unter dem Feld.
    act(() => {
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    });
    expect(dialogOffen()).toBe(false);
    expect(document.activeElement).toBe(menge);
    expect(behaelter.querySelector('[data-mengen-hinweis] a[href^="mailto:"]')).not.toBeNull();
    expect(text()).toContain('Sie haben mit Ihren 20 Zylindern bereits 3 Schlüssel inklusive.');
    expect(text()).toContain('3 Schlüssel inklusive, keine zusätzlichen');
  });

  it('genau 20 öffnet keinen Dialog; erst Plus und „Weiteren Zylinder hinzufügen“ darüber', () => {
    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} sonderanfrage={sonderanfrage} />);
    tippen(feld('Stückzahl'), '20');
    expect(dialogOffen()).toBe(false);
    expect(knopf('Weiter').disabled).toBe(false);

    klicken(knopf('Stückzahl Zylinder 1 erhöhen'));
    expect(dialogOffen()).toBe(true);
    // Über Plus ist nichts getippt: kein Satz zum Tippfehler.
    expect(text()).not.toContain('War das ein Tippfehler?');
    klicken(knopf('Weiter mit 20 Stück'));
    expect(dialogOffen()).toBe(false);

    klicken(knopf('Weiteren Zylinder hinzufügen'));
    expect(dialogOffen()).toBe(true);
    expect(text()).toContain('Bisher 20 von höchstens 20 Zylindern');
  });

  it('0 zusätzliche Schlüssel sind bestellbar; über der Obergrenze steht eine Meldung', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    const schluessel = feld('Zusätzliche Schlüssel');
    expect(schluessel.value).toBe('0');
    expect(knopf('Weiter').disabled).toBe(false);
    tippen(schluessel, '99');
    expect(schluessel.value).toBe('47');
    expect(text()).toContain('Mehr als 47 zusätzliche Schlüssel sind hier nicht möglich. Wir haben die Zahl auf 47 gesetzt.');
    tippen(schluessel, '0');
    expect(text()).not.toContain('Mehr als 47');
    expect(text()).toContain('3 Schlüssel inklusive, keine zusätzlichen');
  });

  it('Einzelschließung: Der Zusatz gilt je Zylinder und steht vorgerechnet da', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    tippen(feld('Stückzahl'), '10');
    tippen(feld('Zusätzliche Schlüssel je Zylinder'), '2');
    expect(text()).toContain('Sie haben mit diesen 10 Zylindern bereits 30 Schlüssel inklusive.');
    expect(text()).toContain(`30 Schlüssel inklusive + 20 zusätzliche (2 je Zylinder) = 50 Schlüssel, zusätzlich ${euro(20 * SCHLUESSEL)}`);
    expect(text()).toContain(euro(10 * DOPPEL + 20 * SCHLUESSEL));
    // Der Hinweis zur späteren Nachbestellung gehört nur zu ABUS Magtec (REQ-28).
    expect(text()).not.toContain('ab dem 6. Monat');
  });
});

describe('Zubehör (REQ-31, REQ-32)', () => {
  it('Stulpschraube mit gemessener Länge geht mit in den Warenkorb, die Summe bleibt gleich', () => {
    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} />);
    klicken(feldKaestchen('Neue Stulpschraube mitbestellen'));
    expect(text()).toContain('40 mm (Empfehlung)');
    expect(text()).toContain('Er ist in der Summe nicht enthalten.');
    klicken(radio('gemessen'));
    // Ohne Zahl geht es nicht weiter, und der Knopf sagt, was fehlt.
    expect(knopf('Weiter').disabled).toBe(true);
    expect(text()).toContain('Bitte geben Sie die Länge der alten Stulpschraube');
    tippen(feld('Länge der alten Schraube in mm'), '65');
    klicken(knopf('Weiter'));
    expect(text()).toContain('1 × neu · Länge wie die alte Schraube, 65 mm');
    klicken(knopf('In den Warenkorb'));
    const [position] = useCartStore.getState().items;
    if (position?.kind !== 'bks-pz88' || position.bestellung.weg !== 'sperr') throw new Error('Position fehlt');
    expect(position.bestellung.gruppen[0].zylinder[0].stulpschraube).toEqual({ laengeMm: 65 });
    expect(position.unitPriceCents).toBe(DOPPEL);
  });

  it('Vorhängeschloss: beim Halbzylinder nur der Hinweis, denn 30 mm führt BKS PZ 88 nicht', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    expect(text()).not.toContain('Vorhängeschloss');
    klicken(radio('halbzylinder'));
    expect(text()).toContain('passt nur zum Halbzylinder mit 30 mm Schlüsselseite. Bei BKS PZ 88 gibt es dieses Maß nicht.');
    expect(() => feldKaestchen('Vorhängeschloss')).toThrow();
  });
});

describe('Zwischenspeicher (REQ-35)', () => {
  it('zwei Zylinder mit Maßen überstehen das Neuladen; der Hinweis steht da', () => {
    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} />);
    waehlen(feld<HTMLSelectElement>('Außenmaß A'), '45');
    klicken(knopf('Weiteren Zylinder hinzufügen'));
    waehlen(feld<HTMLSelectElement>('Innenmaß B'), '60');
    abbauen();

    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} />);
    expect(text()).toContain('Zuletzt gespeicherter Stand wiederhergestellt.');
    expect(text()).toContain('außen 45 mm / innen 31 mm');
    expect(text()).toContain('außen 45 mm / innen 60 mm');
    expect(dialogOffen()).toBe(false);
  });

  it('ein Stand vor dem 21.12.2026 (Version 1, Schließgruppen, ohne Gefahrenfunktion) wird verworfen', () => {
    const zylinder = [{ uid: 'zylinder-1', ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31, menge: 1 }];
    window.localStorage.setItem('sm24:flow:bks-pz88-sperr', JSON.stringify({ version: 1, stepId: 'gruppen', data: { gruppen: [{ uid: 'g1', name: 'Alt', schluessel: 3, zylinder }, { uid: 'g2', name: '', schluessel: 3, zylinder }] } }));
    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} />);
    expect(text()).not.toContain('wiederhergestellt');
    expect(text()).toContain('Bisher 1 von höchstens 20 Zylindern');
    expect(knopf('Weiter').disabled).toBe(false);
  });
});

/** Kästchen zum Ankreuzen nach seinem Titel. */
function feldKaestchen(titel: string): HTMLInputElement {
  const label = [...behaelter.querySelectorAll('label')].find((l) => leer(l.textContent) === titel);
  const el = label?.querySelector<HTMLInputElement>('input[type="checkbox"]');
  if (!el) throw new Error(`Kästchen „${titel}“ fehlt`);
  return el;
}
