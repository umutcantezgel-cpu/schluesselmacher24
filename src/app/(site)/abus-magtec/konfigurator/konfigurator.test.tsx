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
 * Die enthaltenen Schlüssel einer Gruppe folgen der Zylinderzahl (drei je Zylinder).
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
const { SYSTEM_ANFRAGE_QUELLE } = await import('@/lib/zylindersystem/anfrage');
const { PREISE_IN_ABSTIMMUNG } = await import('@/lib/zylindersystem/kern');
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

/** Eingabe wie per Tastatur: Wert setzen und das Ereignis auslösen, auf das React hört. */
function tippen(auswahl: string, wert: string) {
  const feld = behaelter.querySelector<HTMLInputElement>(auswahl);
  if (!feld) throw new Error(`Feld ${auswahl} fehlt`);
  const setzen = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setzen.call(feld, wert);
    feld.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('Preise in Abstimmung: gleichschließend bis zur kostenlosen Anfrage', () => {
  it('zwei Zylinder bringen sechs Schlüssel mit, zwei weitere kosten je 9,90 €; am Ende die Anfrage statt des Warenkorbs', async () => {
    // Gesperrter Zustand nur im Test: Seit A-121 sind die Preise in den Daten freigegeben.
    rendern(<MagtecGleichKonfigurator daten={{ ...defaults.abusMagtec(), preiseBestaetigt: false }} messhilfe={messhilfe} />);
    expect(text()).toContain(PREISE_IN_ABSTIMMUNG);
    expect(text()).toContain('Schließgruppe 1');
    expect(text()).toContain(euro(4990));

    // Zweiter Zylinder in der Gruppe: Die enthaltenen Schlüssel steigen von 3 auf 6.
    klicken(knopf('Stückzahl Schließgruppe 1 · Zylinder 1 erhöhen'));
    expect(text()).toContain('6 für die ganze Gruppe: 6 enthalten, keine zusätzlichen');
    expect(text()).toContain(euro(9980));
    klicken(knopf('Schlüssel für Schließgruppe 1 erhöhen'), 2);
    expect(text()).toContain(`8 für die ganze Gruppe: 6 enthalten, 2 zusätzlich (2 × ${euro(990)})`);
    expect(text()).toContain(euro(9980 + 1980));

    // Erst die vollständige Übersicht, dann die Anfrage; einen Warenkorb gibt es nicht.
    klicken(knopf('Weiter'));
    expect(text()).toContain('Schließgruppe: Schließgruppe 1');
    expect(text()).toContain('Sicherungskarte und Nachbestellung');
    expect(text()).toContain('bevor Sie die Anfrage schicken');
    expect(() => knopf('In den Warenkorb')).toThrow();
    klicken(knopf('Weiter'));
    expect(text()).toContain('Kostenlos anfragen');
    expect(text()).toContain(`laut Preisraster ${euro(11960)}`);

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
      contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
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
    expect(text()).toContain('Die Versandart wählen Sie im Warenkorb.');

    const halb = [...behaelter.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find((i) => i.value === 'halbzylinder');
    if (!halb) throw new Error('Auswahl Halbzylinder fehlt');
    klicken(halb);
    expect(text()).toContain('Maß A (Schlüsselseite)');
    expect(text()).toContain('Die andere Seite hat fest 10 mm.');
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
