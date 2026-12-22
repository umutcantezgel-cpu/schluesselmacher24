// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import servicesJson from '../../../../../content/car-key-services.json';
import type { CarKeyService, KeyKind, VehicleMake } from '@/lib/types';

import { Assistent, type AssistentProps } from './assistent';
import { andererWeg } from './leistung-vorwahl';
import { OHNE_NACHWEIS_KEIN_SCHLUESSEL } from './unterlagen-pruefung';

/*
 * Der Assistent vom ersten Schritt bis zu den Daten, die er absendet (REQ-03 bis REQ-10), in einem DOM bedient.
 * Server-Aktionen und Uploads sind Attrappen, Fahrzeug und Kunde erfunden; die Leistungen sind die gepflegten.
 */

const server = vi.hoisted(() => ({ submitRecord: vi.fn() }));
vi.mock('@/lib/actions/records', () => ({ submitRecord: server.submitRecord }));
vi.mock('@/lib/actions/booking', () => ({
  fetchTerminstandorte: async () => ({ standorte: [{ standort: 'werkstatt', weg: 'hauptzentrale' }], ohnePartner: false }),
}));
vi.mock('@/lib/statistik', () => ({ aktionMelden: () => {} }));
vi.mock('@/components/forms/formular-schutz', () => ({
  SchutzFelder: () => null,
  useFormularSchutz: () => ({ daten: async () => ({ start: 'test', website: '' }), antwortBeachten: () => {} }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
// Ein ganzer Weg sind rund vierzig Bedienungen; unter Last der ganzen Testreihe reicht die Vorgabe von 5 s nicht sicher.
vi.setConfig({ testTimeout: 20_000 });

const ARTEN: KeyKind[] = ['mechanisch', 'funk', 'klappschluessel', 'smart-key', 'keyless'];
const MARKE = {
  id: 'testmarke',
  slug: 'testmarke',
  name: 'Testmarke',
  pricingGroupId: 'gruppe-a',
  models: [{ id: 'testwagen', slug: 'testwagen', name: 'Testwagen', yearFrom: 2015, keyKinds: ARTEN, requiresVehicleOnSite: true }],
} as unknown as VehicleMake;

const EIGENSCHAFTEN: AssistentProps = {
  makes: [MARKE],
  services: servicesJson as CarKeyService[],
  retentionDays: { vehicleRegistration: 30, keyPhotos: 90 },
  currentYear: 2026,
  preselect: { makeSlug: '', modelSlug: '', workingKeys: null },
  werkstatt: { telefon: '06441 123456' },
};

const SPEICHER = 'sm24:flow:autoschluessel-anfrage';
let behaelter: HTMLDivElement;
let wurzel: Root | null = null;
let kundendatei = 0;
/** Antwort der Upload-Schnittstelle; einzelne Tests lassen sie scheitern. */
let uploadGeht = true;

beforeEach(() => {
  window.history.replaceState(null, '');
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  uploadGeht = true;
  server.submitRecord.mockReset().mockResolvedValue({ ok: true, reference: 'SM24-A-2026-0042', notices: [] });
  vi.stubGlobal('fetch', async () =>
    uploadGeht
      ? new Response(JSON.stringify({ id: `datei-${(kundendatei += 1)}`, uploadToken: `schluessel-${kundendatei}` }), { status: 200 })
      : new Response(JSON.stringify({ error: 'Die Datei konnte nicht gelesen werden.' }), { status: 400 }),
  );
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  vi.unstubAllGlobals();
});

/* ---------- Bedienung ---------------------------------------------------- */

async function starten(eigenschaften: Partial<AssistentProps> = {}) {
  await act(async () => {
    wurzel = createRoot(behaelter);
    wurzel.render(<Assistent {...EIGENSCHAFTEN} {...eigenschaften} />);
  });
}

const titel = () => behaelter.querySelector('[data-schritt-titel]')?.textContent;
const leiste = () => behaelter.querySelector('[data-gesperrt-hinweis]')?.textContent ?? '';
const meldungen = () => [...behaelter.querySelectorAll('[role="alert"]')].map((el) => el.textContent);
const optionen = (name: string) => [...behaelter.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)];
const feld = (kennung: string) => behaelter.querySelector<HTMLInputElement>(`[data-feld="${kennung}"]`)!;

function knopf(text: string): HTMLButtonElement {
  const gefunden = [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === text);
  if (!gefunden) throw new Error(`Knopf „${text}“ fehlt im Schritt „${titel()}“`);
  return gefunden;
}

async function klick(el: HTMLElement) {
  await act(async () => el.click());
}
const weiter = () => klick(knopf('Weiter'));

async function waehle(name: string, wert: string) {
  const option = optionen(name).find((o) => o.value === wert);
  if (!option) throw new Error(`Option ${name}=${wert} fehlt im Schritt „${titel()}“`);
  await klick(option);
}

async function trageEin(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, wert: string) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')!.set!.call(el, wert);
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  });
}

async function ladeHoch(kennung: string) {
  const eingabe = document.getElementById(`${kennung}-gallery`) as HTMLInputElement;
  Object.defineProperty(eingabe, 'files', { configurable: true, value: [new File(['test'], `${kennung}.jpg`, { type: 'image/jpeg' })] });
  await act(async () => {
    eingabe.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

const KUNDE = { vorname: 'Li', nachname: "O'Neil", email: 'li.oneil@example.org', telefon: '06441 123456', plz: '35576', ort: 'Wetzlar' };

/** Fahrzeug bis Schlüsselzahl; danach steht der Schritt „Leistung“. */
async function bisLeistung(art: KeyKind, anzahl: number) {
  await waehle('marke', 'testmarke');
  await weiter();
  await waehle('modell', 'testwagen');
  await weiter();
  await trageEin(feld('jahr'), '2018');
  await weiter();
  await weiter();
  await waehle('schluesselart', art);
  await weiter();
  await waehle('vorhandene-schluessel', String(anzahl));
  await weiter();
  expect(titel()).toBe('Was sollen wir für Sie tun?');
}

async function kontaktAusfuellen(angaben: Record<string, string> = KUNDE) {
  for (const [kennung, wert] of Object.entries(angaben)) await trageEin(feld(kennung), wert);
}

/* ---------- Ganze Wege --------------------------------------------------- */

const FAELLE = ARTEN.flatMap((art) => [0, 1, 2].flatMap((anzahl) => [true, false].map((mitSchein) => ({ art, anzahl, mitSchein }))));

describe('Jede Kombination läuft bis zur Bestätigung (REQ-08)', () => {
  it.each(FAELLE)('$art, $anzahl funktionierende Schlüssel, Zulassungsbescheinigung $mitSchein', async ({ art, anzahl, mitSchein }) => {
    await starten();
    await bisLeistung(art, anzahl);

    // Bei einem funktionierenden Schlüssel nur das Komplettpaket, schon gewählt (REQ-05).
    const leistung = anzahl === 0 ? 'ersatz-bei-verlust' : 'zweitschluessel';
    if (anzahl === 1) {
      expect(optionen('leistung').map((o) => [o.value, o.checked])).toEqual([['zweitschluessel', true]]);
      expect(behaelter.textContent).toContain('Komplettpaket');
    } else {
      await waehle('leistung', leistung);
    }
    await weiter();

    // Ohne funktionierenden Schlüssel: einmal ganz ohne Schlüssel, einmal mit einem defekten (Fotos).
    const keinSchluesselMehr = anzahl === 0 && mitSchein;
    const fotos = ['schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze'];
    if (keinSchluesselMehr) await waehle('kein-schluessel', 'kein-schluessel');
    else for (const platz of fotos) await ladeHoch(`foto-${platz}`);
    await weiter();

    expect(titel()).toBe('Zulassungsbescheinigung Teil I');
    expect(behaelter.textContent).toContain(OHNE_NACHWEIS_KEIN_SCHLUESSEL);
    if (mitSchein) await ladeHoch('fahrzeugschein');
    else await waehle('nachreichen', 'nachreichen');
    await waehle('berechtigung', 'bestaetigt');
    await weiter();

    await kontaktAusfuellen();
    await weiter();
    expect(titel()).toBe('Kostenlos und unverbindlich anfragen');
    // Kein Betrag, keine Spanne (REQ-10).
    expect(behaelter.textContent).toContain('Auf Anfrage');
    expect(behaelter.textContent).toContain('Wir prüfen Ihre Angaben und melden uns bei Ihnen, auf Wunsch rufen wir zurück.');
    expect(behaelter.textContent).not.toMatch(/€|EUR|Preisrahmen|Orientierung/);
    await klick(knopf('Kostenlos anfragen'));

    expect(server.submitRecord).toHaveBeenCalledTimes(1);
    const eingabe = server.submitRecord.mock.calls[0][0];
    expect(eingabe).toMatchObject({
      kind: 'anfrage',
      area: 'autoschluessel',
      contact: { firstName: 'Li', lastName: "O'Neil", email: 'li.oneil@example.org', postalCode: '35576', city: 'Wetzlar' },
      payload: { quelle: 'autoschluessel-anfrage', year: '2018', keyKind: art, workingKeys: anzahl, keinSchluesselMehr, serviceId: leistung, note: '', entitlementConfirmed: true },
      verify: { kind: 'autoschluessel', makeSlug: 'testmarke', modelSlug: 'testwagen', serviceId: leistung, keyKind: art, workingKeys: anzahl },
    });
    expect(eingabe.payload.unterlagenNachreichen).toBe(mitSchein ? undefined : true);
    expect(eingabe.uploads.map((u: { steckplatz: string }) => u.steckplatz)).toEqual([
      ...(keinSchluesselMehr ? [] : fotos),
      ...(mitSchein ? ['fahrzeugschein'] : []),
    ]);
    for (const upload of eingabe.uploads) expect(upload).toMatchObject({ storageKey: expect.any(String), uploadToken: expect.any(String) });
    const zeilen = eingabe.summary.flatMap((a: { rows: Array<{ label: string; value: string }> }) => a.rows);
    expect(zeilen).toContainEqual({ label: 'Zulassungsbescheinigung', value: mitSchein ? '1 Datei(en)' : 'fehlt noch, wird nachgereicht' });
    expect(JSON.stringify(eingabe.summary)).not.toMatch(/€|EUR/);

    // Bestätigung mit Vorgangsnummer; wer nachreicht, liest dort noch einmal, was fehlt.
    expect(behaelter.textContent).toContain('SM24-A-2026-0042');
    // Der Fokus geht mit: Sonst stünde am Telefon die alte Stelle im Bild, mitten in den Angaben.
    expect(document.activeElement?.tagName).toBe('H2');
    expect(document.activeElement?.textContent).toBe('Ihre kostenlose Anfrage ist bei uns eingegangen');
    expect(behaelter.textContent?.includes(OHNE_NACHWEIS_KEIN_SCHLUESSEL)).toBe(!mitSchein);
    expect(window.localStorage.getItem(SPEICHER)).toBeNull();
  });
});

/* ---------- Lücken ------------------------------------------------------- */

describe('„Weiter“ ist nie stumm gesperrt (REQ-08)', () => {
  /** Klickt „Weiter“ mit Lücken: Der Schritt bleibt, die Meldung steht da, der Fokus liegt im Feld. */
  async function luecke(meldung: string, fokus: (el: Element | null) => boolean) {
    const vorher = titel();
    expect(meldungen()).toEqual([]);
    expect(knopf('Weiter').disabled).toBe(false);
    expect(leiste()).not.toBe('');
    await weiter();
    expect(titel()).toBe(vorher);
    expect(meldungen()).toContain(meldung);
    expect(fokus(document.activeElement), `Fokus im Schritt „${vorher}“`).toBe(true);
  }
  const imFeld = (kennung: string) => (el: Element | null) => Boolean(el?.closest(`[data-feld="${kennung}"]`));

  it('jeder Schritt nennt seine Lücke am Feld und setzt den Fokus dorthin', async () => {
    await starten();
    await luecke('Bitte wählen Sie zuerst Ihr Fahrzeug.', imFeld('marke'));
    await waehle('marke', 'testmarke');
    expect(meldungen()).toEqual([]);
    await weiter();
    await luecke('Bitte wählen Sie ein Modell aus.', imFeld('modell'));
    await waehle('modell', '__nicht-aufgefuehrt');
    expect(meldungen()).toEqual(['Bitte tragen Sie die Modellbezeichnung ein.']);
    await weiter();
    expect(document.activeElement).toBe(feld('modell-name'));
    await trageEin(feld('modell-name'), '3');
    await weiter();
    await luecke('Bitte wählen Sie das Baujahr oder das Jahr der Erstzulassung, oder „Weiß ich nicht“.', imFeld('jahr'));
    await trageEin(feld('jahr'), 'unbekannt');
    await weiter();
    await trageEin(feld('fin'), 'ZU-KURZ');
    await luecke('Die Fahrgestellnummer hat 17 Zeichen ohne I, O und Q. Bitte prüfen Sie sie oder lassen Sie das Feld leer.', imFeld('fin'));
    await trageEin(feld('fin'), '');
    await weiter();
    await luecke('Bitte wählen Sie die Schlüsselart aus.', imFeld('schluesselart'));
    await waehle('schluesselart', 'funk');
    await weiter();
    await luecke('Bitte geben Sie an, wie viele Schlüssel noch funktionieren.', imFeld('vorhandene-schluessel'));
    await waehle('vorhandene-schluessel', '2');
    await weiter();
    await luecke('Bitte wählen Sie die gewünschte Leistung aus.', imFeld('leistung'));
    await waehle('leistung', 'programmierung');
    await weiter();

    // Fotos: Jeder fehlende Platz trägt seine Meldung, der Fokus liegt am ersten; die Leiste nennt alle (REQ-07).
    await ladeHoch('foto-schluessel-vorderseite');
    const amPlatz = (kennung: string) => (el: Element | null) => el?.tagName === 'BUTTON' && Boolean(el.parentElement?.closest(`[aria-labelledby="${kennung}-titel"]`));
    expect(leiste()).toBe('Es fehlen noch Fotos: Seite 2, Spitze von vorn.');
    await luecke('Es fehlt noch ein Foto: Seite 2.', amPlatz('foto-schluessel-rueckseite'));
    const meldungAmPlatz = (platz: string) => behaelter.querySelector(`[aria-labelledby="foto-${platz}-titel"] [role="alert"]`)?.textContent;
    expect(['schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze'].map(meldungAmPlatz)).toEqual([
      undefined,
      'Es fehlt noch ein Foto: Seite 2.',
      'Es fehlt noch ein Foto: Spitze von vorn.',
    ]);
    await ladeHoch('foto-schluessel-rueckseite');
    expect(meldungen()).toEqual(['Es fehlt noch ein Foto: Spitze von vorn.']);
    await ladeHoch('foto-schluessel-spitze');
    await weiter();

    await luecke('Bitte laden Sie die Zulassungsbescheinigung hoch oder wählen Sie, dass Sie sie nachreichen.', amPlatz('fahrzeugschein'));
    expect(meldungen()).toContain('Bitte bestätigen Sie, dass Sie berechtigt sind.');
    await waehle('nachreichen', 'nachreichen');
    expect(meldungen()).toEqual(['Bitte bestätigen Sie, dass Sie berechtigt sind.']);
    await weiter();
    expect(imFeld('berechtigung')(document.activeElement)).toBe(true);
    await waehle('berechtigung', 'bestaetigt');
    await weiter();

    expect(titel()).toBe('Wie erreichen wir Sie?');
    expect(leiste()).toBe('Bitte ergänzen oder prüfen Sie: Vorname, Nachname, E-Mail-Adresse, Telefonnummer, Postleitzahl und Ort.');
    await luecke('Bitte geben Sie Ihren Vornamen ein.', imFeld('vorname'));
    expect(meldungen()).toHaveLength(6);
    await kontaktAusfuellen({ ...KUNDE, telefon: '12' });
    expect(meldungen()).toEqual(['Bitte geben Sie die Telefonnummer vollständig mit Vorwahl ein.']);
    await weiter();
    expect(document.activeElement).toBe(feld('telefon'));
    expect(feld('telefon').getAttribute('aria-invalid')).toBe('true');
    await trageEin(feld('telefon'), '06441 123456');
    await weiter();
    expect(titel()).toBe('Kostenlos und unverbindlich anfragen');
  });

  it('eine ungültige Angabe meldet sich beim Verlassen des Felds, nicht beim ersten Zeichen', async () => {
    window.localStorage.setItem(SPEICHER, JSON.stringify({ version: 6, data: {}, stepId: 'kontakt' }));
    await starten();
    await act(async () => feld('email').focus());
    await trageEin(feld('email'), 'li');
    expect(meldungen()).toEqual([]);
    await act(async () => feld('ort').focus());
    expect(meldungen()).toEqual(['Bitte prüfen Sie die E-Mail-Adresse. Sie hat ein @ und endet zum Beispiel auf .de.']);
  });

  it('nach dem Neuladen fehlen die Dateien: Absenden führt zum Schritt und sagt, was fehlt', async () => {
    const data = {
      makeSlug: 'testmarke', modelSlug: 'testwagen', year: '2018', keyKind: 'funk', workingKeys: 1, serviceId: 'zweitschluessel',
      entitlementConfirmed: true, unterlagenNachreichen: true, firstName: 'Li', lastName: 'Test', email: 'li@example.org', phone: '06441 123456', postalCode: '35576', city: 'Wetzlar',
    };
    window.localStorage.setItem(SPEICHER, JSON.stringify({ version: 6, data, stepId: 'absenden' }));
    await starten();
    await klick(knopf('Kostenlos anfragen'));
    expect(server.submitRecord).not.toHaveBeenCalled();
    expect(titel()).toBe('Fotos Ihres Schlüssels');
    expect(meldungen().join(' ')).toContain('Bitte ergänzen Sie zuerst den Schritt „Fotos Ihres Schlüssels“. Es fehlen noch Fotos: Seite 1, Seite 2, Spitze von vorn.');
    for (const platz of ['schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']) await ladeHoch(`foto-${platz}`);
    // Ist der Schritt erfüllt, verschwindet die Meldung vom Absenden.
    expect(meldungen()).toEqual([]);
  });

  it('ein gescheiterter Upload zählt nicht; die Leiste nennt den Grund, Nachreichen führt weiter', async () => {
    const data = { makeSlug: 'testmarke', modelSlug: 'testwagen', year: '2018', keyKind: 'funk', workingKeys: 1, serviceId: 'zweitschluessel', entitlementConfirmed: true };
    window.localStorage.setItem(SPEICHER, JSON.stringify({ version: 6, data, stepId: 'fahrzeugschein' }));
    uploadGeht = false;
    await starten();
    await ladeHoch('fahrzeugschein');
    expect(leiste()).toContain('Eine Datei konnte nicht hochgeladen werden.');
    await waehle('nachreichen', 'nachreichen');
    await weiter();
    expect(titel()).toBe('Wie erreichen wir Sie?');
  });
});

/* ---------- Fahrzeug und alte Links -------------------------------------- */

describe('Erster Schritt', () => {
  const html = (eigenschaften: Partial<AssistentProps> = {}) => renderToStaticMarkup(<Assistent {...EIGENSCHAFTEN} {...eigenschaften} />);

  it('zeigt zuerst die Marken, darunter „Sie finden Ihr Modell nicht?“ mit Suche und Liste (REQ-03)', () => {
    const seite = html({ katalogAdresse: '/autoschluessel/anfrage/fahrzeuge' });
    const stellen = ['name="marke"', 'Sie finden Ihr Modell nicht?', 'type="search"', 'Oder aus der Liste wählen', 'Fahrzeug nicht gefunden?'].map((text) => seite.indexOf(text));
    expect(stellen).not.toContain(-1);
    expect(stellen).toEqual([...stellen].sort((a, b) => a - b));
    // Während der Katalog lädt, hält eine leere Zeile die Höhe der Kachel; nichts springt.
    expect(seite).toContain('<span class="whitespace-nowrap tabular-nums">\u00a0</span>');
  });

  it('ein alter Link zu Fahrzeugöffnung oder Gehäuse zeigt den Weg zur richtigen Seite (REQ-04)', () => {
    expect(html({ andererWeg: andererWeg('fahrzeugoeffnung') })).toContain('href="/autoschluessel/fahrzeugoeffnung"');
    expect(html({ andererWeg: andererWeg('gehaeuse-reparatur') })).toContain('href="/autoschluessel/gehaeuse"');
    expect(html({ andererWeg: andererWeg('zweitschluessel') })).not.toContain('hat eine eigene Seite');
  });
});
