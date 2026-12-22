// @vitest-environment happy-dom
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToReadableStream } from 'react-dom/server.browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangFuerKunden } from '@/lib/server/kunden-ansicht';

/* Seiten unter /konto (E-14): Meldung ohne Einrichtung, Anmeldung, Übersicht, Vorgang, Löschen. Erfundene Daten (G4). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const lage = vi.hoisted(() => ({
  verfuegbar: true,
  sitzung: null as null | Record<string, unknown>,
  fehler: false,
  liste: { vorgaenge: [] as unknown[], seite: 1, seiten: 1, gesamt: 0 },
  vorgang: null as unknown,
}));

vi.mock('next/server', () => ({ connection: async () => {} }));
vi.mock('next/navigation', () => ({
  redirect: (ziel: string) => {
    throw new Error(`WEITER ${ziel}`);
  },
  notFound: () => {
    throw new Error('NICHT GEFUNDEN');
  },
  usePathname: () => '/konto',
  useRouter: () => ({}),
}));
vi.mock('@/lib/umgebung', async (original) => ({
  ...(await original<typeof import('@/lib/umgebung')>()),
  kundenkontoVerfuegbar: () => lage.verfuegbar,
}));
vi.mock('@/lib/server/konto-cookie', () => ({
  kontoSitzung: async () => {
    if (lage.fehler) throw new Error('Datenbank weg');
    return lage.sitzung;
  },
}));
vi.mock('@/lib/server/konto-vorgaenge', () => ({
  vorgaengeImKonto: async () => lage.liste,
  vorgangImKonto: async () => lage.vorgang,
}));
vi.mock('@/lib/data', async () => {
  const { echteEinstellungen } = await import('@/lib/rechtliches/test-hilfen');
  return { getSettings: async () => echteEinstellungen() };
});
const aktionen = vi.hoisted(() => ({ kontoLinkAnfordern: vi.fn(), kontoAnmelden: vi.fn(), kontoAbmelden: vi.fn(), kontoLoeschen: vi.fn() }));
vi.mock('@/lib/actions/konto', () => aktionen);
vi.mock('@/components/forms/formular-schutz', () => ({
  SchutzFelder: () => null,
  useFormularSchutz: () => ({ daten: async () => ({ start: 'signiert', website: '' }), antwortBeachten: () => {} }),
}));

const seiten = {
  konto: await import('./page'),
  anmelden: await import('./anmelden/page'),
  loeschen: await import('./loeschen/page'),
  vorgang: await import('./vorgang/[nummer]/page'),
};

const VORGANG: VorgangFuerKunden = {
  reference: 'SM24-B-2026-0007',
  kind: 'bestellung',
  status: 'in-fertigung',
  statusLabel: 'In Arbeit',
  statusText: 'Wir fertigen Ihre Schlüssel.',
  createdAt: '2026-12-21T10:00:00.000Z',
  updatedAt: '2026-12-21T10:00:00.000Z',
  payment: { scope: 'gesamt', amountCents: 3865, status: 'bezahlt' },
  summary: [{ title: 'Ihre Artikel', rows: [{ label: 'Artikel', value: 'Schlüssel nach Code' }] }],
};
const SITZUNG = { kundeId: 1, email: 'erika@example.com', emailSchluessel: 'erika@example.com', laeuftAbAm: '2027-01-05T10:00:00.000Z' };

const suche = (angaben: Record<string, string> = {}) => ({ searchParams: Promise.resolve(angaben) });

/** Seite samt asynchroner Bausteine als HTML. */
async function html(element: ReactElement): Promise<string> {
  const strom = await renderToReadableStream(element);
  await strom.allReady;
  return new Response(strom).text();
}

beforeEach(() => {
  Object.assign(lage, { verfuegbar: true, sitzung: null, fehler: false, vorgang: null, liste: { vorgaenge: [], seite: 1, seiten: 1, gesamt: 0 } });
  for (const aktion of Object.values(aktionen)) aktion.mockReset();
});

describe('Seiten des Kundenkontos', () => {
  it('stehen nicht in Suchmaschinen und nennen anderen Seiten nur die Domain', () => {
    for (const { metadata } of Object.values(seiten)) {
      expect(metadata).toMatchObject({ robots: { index: false, follow: false }, referrer: 'strict-origin' });
    }
  });

  it('nennen ohne Einrichtung oder bei einer Störung Telefon, Kontakt und Statusabfrage, ohne Formular', async () => {
    const stumm = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const zustand of [{ verfuegbar: false }, { fehler: true }]) {
      Object.assign(lage, { verfuegbar: true, fehler: false }, zustand);
      const text = await html(await seiten.konto.default(suche()));
      expect(text).toContain('Das Konto ist gerade nicht erreichbar');
      expect(text).toContain('href="tel:+4964418056279"');
      expect(text).toContain('href="/service-und-termin/kontakt"');
      expect(text).toContain('href="/service-und-termin/terminstatus"');
      expect(text).not.toContain('<form');
      expect(await html(await seiten.loeschen.default())).toContain('Das Konto ist gerade nicht erreichbar');
    }
    Object.assign(lage, { verfuegbar: false, fehler: false });
    expect(await html(await seiten.anmelden.default(suche({ t: 'x' })))).toContain('Das Konto ist gerade nicht erreichbar');
    stumm.mockRestore();
  });

  it('Anmeldung: freiwillig, Hinweis zu gemeinsamen Postfächern, nur bekannte Rückmeldungen', async () => {
    const text = await html(await seiten.konto.default(suche()));
    expect(text).toContain('Das Konto ist freiwillig.');
    expect(text).toContain('Nutzen mehrere Personen dasselbe Postfach');
    expect(text).toContain('autoComplete="email"');
    expect(await html(await seiten.konto.default(suche({ meldung: 'geloescht' })))).toContain('Ihr Konto ist gelöscht.');
    expect(await html(await seiten.konto.default(suche({ meldung: 'Rufen Sie 0900 an' })))).not.toContain('0900');
    expect(await html(await seiten.konto.default(suche({ ziel: 'loeschen' })))).toContain('Zum Löschen Ihres Kontos melden Sie sich bitte zuerst an.');
  });

  it('Einlösen: Knopf statt automatischer Anmeldung, ohne brauchbaren Link der Weg zu einem neuen', async () => {
    const text = await html(await seiten.anmelden.default(suche({ t: 'A'.repeat(43) })));
    expect(text).toContain('Jetzt anmelden');
    expect(text).toMatch(new RegExp(`<input type="hidden" name="t" value="A{43}"`));
    expect(aktionen.kontoAnmelden).not.toHaveBeenCalled();
    const ohne = await html(await seiten.anmelden.default(suche()));
    expect(ohne).not.toContain('Jetzt anmelden');
    expect(ohne).toContain('href="/konto"');
  });

  it('Übersicht: Vorgänge mit Status, Abmelden hier und überall, Weg zum Löschen', async () => {
    lage.sitzung = SITZUNG;
    expect(await html(await seiten.konto.default(suche()))).toContain('Hier stehen keine Vorgänge');
    lage.liste = { vorgaenge: [VORGANG], seite: 1, seiten: 2, gesamt: 21 };
    const text = await html(await seiten.konto.default(suche()));
    expect(text).toContain('href="/konto/vorgang/SM24-B-2026-0007"');
    expect(text).toContain('In Arbeit');
    expect(text).toContain('Auf allen Geräten abmelden');
    expect(text).toContain('href="/konto/loeschen"');
    expect(text).toContain('/konto?seite=2');
  });

  it('Vorgang: nur aus dem eigenen Konto, sonst nicht gefunden; ohne Anmeldung zur Anmeldung', async () => {
    const aufruf = () => seiten.vorgang.default({ params: Promise.resolve({ nummer: 'SM24-B-2026-0007' }) });
    await expect(aufruf()).rejects.toThrow('WEITER /konto');
    lage.sitzung = SITZUNG;
    await expect(aufruf()).rejects.toThrow('NICHT GEFUNDEN');
    lage.vorgang = VORGANG;
    const text = await html(await aufruf());
    expect(text).toContain('Wir fertigen Ihre Schlüssel.');
    expect(text).toContain('Schlüssel nach Code');
  });

  it('Löschen: sagt vorher, was bleibt, und verlangt die Bestätigung', async () => {
    await expect(seiten.loeschen.default()).rejects.toThrow('WEITER /konto?ziel=loeschen');
    lage.sitzung = SITZUNG;
    const text = await html(await seiten.loeschen.default());
    expect(text).toContain('Ihre Bestellungen, Termine und Anfragen bleiben bei uns gespeichert.');
    expect(text).toMatch(/<input type="checkbox"[^>]*name="bestaetigt"[^>]*required|<input type="checkbox"[^>]*required[^>]*name="bestaetigt"/);
    expect(text).toContain('Konto endgültig löschen');
  });
});

describe('Bedienung', () => {
  let ansicht: HTMLElement;
  let wurzel: Root;
  beforeEach(() => {
    ansicht = document.body.appendChild(document.createElement('div'));
    wurzel = createRoot(ansicht);
  });
  afterEach(() => {
    act(() => wurzel.unmount());
    ansicht.remove();
  });
  const absenden = () => act(async () => void ansicht.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));

  it('Link anfordern: Feld mit Beschriftung, Antwort als Meldung für Screenreader, Fehler als Alarm', async () => {
    const { AnmeldeFormular } = await import('./anmelde-formular');
    await act(async () => wurzel.render(<AnmeldeFormular ziel="uebersicht" />));
    const feld = ansicht.querySelector<HTMLInputElement>('input[type="email"]')!;
    expect(ansicht.querySelector(`label[for="${feld.id}"]`)?.textContent).toContain('E-Mail-Adresse');
    aktionen.kontoLinkAnfordern.mockResolvedValueOnce({ ok: true, meldung: 'Wir schicken Ihnen einen Link.' });
    await absenden();
    expect(aktionen.kontoLinkAnfordern).toHaveBeenCalledWith({ email: '', ziel: 'uebersicht', schutz: { start: 'signiert', website: '' } });
    expect(ansicht.querySelector('[role="status"]')?.textContent).toContain('Wir schicken Ihnen einen Link.');
    aktionen.kontoLinkAnfordern.mockRejectedValueOnce(new Error('offline'));
    await absenden();
    expect(ansicht.querySelector('[role="alert"]')?.textContent).toContain('konnte gerade nicht angefordert werden');
  });

  it('Link anfordern ohne JavaScript: Die Seite sagt, was fehlt und welcher Weg trotzdem geht', async () => {
    const { AnmeldeFormular } = await import('./anmelde-formular');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const hinweis = renderToStaticMarkup(<AnmeldeFormular ziel="uebersicht" />).match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1] ?? '';
    expect(hinweis).toContain('JavaScript');
    expect(hinweis).toContain('persönlichen Link in unserer E-Mail');
  });

  it('Einlösen: zeigt die Meldung der Aktion als Alarm', async () => {
    const { EinloeseFormular } = await import('./konto-aktionen');
    aktionen.kontoAnmelden.mockResolvedValue({ ok: false, meldung: 'Dieser Link gilt nicht mehr.' });
    await act(async () => wurzel.render(<EinloeseFormular token="abc" />));
    await act(async () => ansicht.querySelector<HTMLButtonElement>('button[type="submit"]')!.click());
    expect((aktionen.kontoAnmelden.mock.calls[0][1] as FormData).get('t')).toBe('abc');
    expect(ansicht.querySelector('[role="alert"]')?.textContent).toContain('Dieser Link gilt nicht mehr.');
  });
});
