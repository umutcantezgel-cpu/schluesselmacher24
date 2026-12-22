// @vitest-environment happy-dom
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnfrageFormular as GehaeuseAnfrage } from '@/app/(site)/autoschluessel/gehaeuse/anfrage/anfrage-formular';
import { BeratungFormular } from '@/app/(site)/beratung/beratung-formular';
import { EinsendeFormular } from '@/app/(site)/schluessel-einschicken/anmelden/einsende-formular';
import { AnfrageFormular as VorlageAnfrage } from '@/app/(site)/schluessel-nach-vorlage/anfrage/anfrage-formular';
import { AllgemeineAnfrage } from '@/app/(site)/service-und-termin/anfrage/anfrage-formular';
import { KontaktFormular } from '@/app/(site)/service-und-termin/kontakt/kontakt-formular';
import { EinsatzFormular } from '@/app/(site)/service-und-termin/vor-ort/einsatz-formular';
import { FahrzeugAnfrageFormular } from '@/components/fahrzeug-anfrage/formular';
import { pflichtTabelle } from '@/components/fahrzeug-anfrage/pflicht';
import { defaults } from '@/lib/data/defaults';

/*
 * Kontaktschritt der Anfrage-Formulare, im DOM bedient (REQ-08): Ein Zeichen genügt als Name, und eine ungültige
 * E-Mail-Adresse oder Telefonnummer steht am Feld und am gesperrten Knopf. Alle Angaben sind erfunden.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/actions/records', () => ({ submitRecord: vi.fn() }));
vi.mock('@/lib/actions/formular', () => ({ formularStarten: async () => ({ start: 'test' }) }));

const EMAIL = 'Bitte prüfen Sie die E-Mail-Adresse. Sie hat ein @ und endet zum Beispiel auf .de.';
const TELEFON = 'Bitte geben Sie die Telefonnummer vollständig mit Vorwahl ein.';
const KONTAKT = { vorname: 'X', nachname: 'Ö', email: 'erika@example.org', telefon: '06441 123456' };

interface Weg {
  name: string;
  formular: () => ReactElement;
  /** Kennung des Ablaufs im Browserspeicher, mit Fassung. */
  ablauf: string;
  version?: number;
  /** Übrige Pflichtangaben des Kontaktschritts. */
  daten?: Record<string, unknown>;
}

const MIT_TELEFONREGEL: Weg[] = [
  { name: 'Fahrzeug-Anfrage', formular: () => <FahrzeugAnfrageFormular klasse="motorrad" pflichtTabelle={pflichtTabelle('motorrad')} jahr={2026} />, ablauf: 'fahrzeug-anfrage-motorrad' },
  { name: 'Gehäuse', formular: () => <GehaeuseAnfrage />, ablauf: 'autoschluessel-gehaeuse-anfrage' },
  { name: 'Schlüssel nach Vorlage', formular: () => <VorlageAnfrage photoRetentionDays={90} />, ablauf: 'schluessel-nach-vorlage-anfrage' },
  {
    name: 'Einsendung',
    formular: () => <EinsendeFormular einstellungen={defaults.settings().sendIn!} />,
    ablauf: 'schluessel-einschicken',
    version: 2,
    daten: { strasse: 'Prüfweg 1', plz: '35576', ort: 'Wetzlar' },
  },
  { name: 'Beratung', formular: () => <BeratungFormular />, ablauf: 'beratung-rueckruf', daten: { zeitfenster: 'egal' } },
  { name: 'Kontakt', formular: () => <KontaktFormular />, ablauf: 'kontakt-nachricht', daten: { antwortweg: 'email' } },
  { name: 'Einsatz vor Ort', formular: () => <EinsatzFormular />, ablauf: 'vor-ort-einsatz', daten: { zeitraum: 'flexibel', berechtigt: true } },
];
const ALLGEMEIN: Weg = {
  name: 'Allgemeine Anfrage',
  formular: () => <AllgemeineAnfrage themen={[{ key: 'tuer-und-schliesstechnik', label: 'Tür- und Schließtechnik', summary: 'Test' }]} />,
  ablauf: 'allgemeine-anfrage',
  version: 2,
  daten: { thema: 'tuer-und-schliesstechnik', beschreibung: 'x' },
};

let wurzel: Root;
let kasten: HTMLElement;

beforeEach(() => {
  window.history.replaceState(null, '');
  window.localStorage.clear();
  kasten = document.createElement('div');
  document.body.append(kasten);
  wurzel = createRoot(kasten);
});

afterEach(async () => {
  await act(async () => wurzel.unmount());
  kasten.remove();
});

/** Öffnet den Kontaktschritt aus einem Zwischenstand, wie nach einem Neuladen. */
async function oeffnen(weg: Weg, angaben: Partial<typeof KONTAKT> = {}) {
  const stand = { version: weg.version ?? 1, stepId: 'kontakt', data: { ...weg.daten, ...KONTAKT, ...angaben } };
  window.localStorage.setItem(`sm24:flow:${weg.ablauf}`, JSON.stringify(stand));
  await act(async () => wurzel.render(weg.formular()));
}

const weiter = () => [...kasten.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Weiter')!;
const hinweis = () => kasten.querySelector('[data-gesperrt-hinweis]')?.textContent ?? '';
const feld = (typ: 'email' | 'tel') => kasten.querySelector<HTMLInputElement>(`input[type="${typ}"]`)!;
/** Meldung, mit der das Feld für Vorleseprogramme verknüpft ist. */
const meldung = (typ: 'email' | 'tel') =>
  (feld(typ).getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)).find((el) => el?.getAttribute('role') === 'alert')?.textContent;

const tippen = (typ: 'email' | 'tel', text: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(feld(typ), text);
    feld(typ).dispatchEvent(new Event('input', { bubbles: true }));
  });
const verlassen = (typ: 'email' | 'tel') => act(async () => { feld(typ).dispatchEvent(new FocusEvent('focusout', { bubbles: true })); });

describe.each([...MIT_TELEFONREGEL, ALLGEMEIN])('$name', (weg) => {
  it('nimmt ein Zeichen als Vor- und Nachnamen an', async () => {
    await oeffnen(weg);
    expect(weiter().disabled).toBe(false);
    expect(hinweis()).toBe('');
    expect(kasten.querySelector('[role="alert"]')).toBeNull();
  });

  it('nennt eine ungültige E-Mail-Adresse am Feld und am Knopf', async () => {
    await oeffnen(weg);
    await tippen('email', 'test@test');
    // Beim Tippen steht der Grund nur am Knopf; am Feld erst, wenn die Person es verlässt.
    expect(weiter().disabled).toBe(true);
    expect(hinweis()).toBe(EMAIL);
    expect(meldung('email')).toBeUndefined();
    await verlassen('email');
    expect(meldung('email')).toBe(EMAIL);
    expect(feld('email').getAttribute('aria-invalid')).toBe('true');
    await tippen('email', 'test@test.de');
    expect(meldung('email')).toBeUndefined();
    expect(weiter().disabled).toBe(false);
  });

  it('zeigt die Meldung sofort, wenn der Zwischenstand die ungültige Angabe mitbringt', async () => {
    await oeffnen(weg, { email: 'test@test' });
    expect(meldung('email')).toBe(EMAIL);
    expect(hinweis()).toBe(EMAIL);
  });
});

describe.each(MIT_TELEFONREGEL)('$name', (weg) => {
  it('nennt eine zu kurze Telefonnummer am Feld und am Knopf; leer heißt es, was fehlt', async () => {
    await oeffnen(weg);
    await tippen('tel', '12345');
    expect(weiter().disabled).toBe(true);
    expect(hinweis()).toBe(TELEFON);
    expect(meldung('tel')).toBeUndefined();
    await verlassen('tel');
    expect(meldung('tel')).toBe(TELEFON);
    await tippen('tel', '');
    expect(meldung('tel')).toBeUndefined();
    expect(hinweis()).toMatch(/^Bitte füllen Sie .*Telefon/);
    await tippen('tel', '123456');
    expect(weiter().disabled).toBe(false);
  });
});
