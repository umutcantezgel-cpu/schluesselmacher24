// @vitest-environment happy-dom
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnfrageFormular as GehaeuseAnfrage } from '@/app/(site)/autoschluessel/gehaeuse/anfrage/anfrage-formular';
import { BeratungFormular } from '@/app/(site)/beratung/beratung-formular';
import { AnfrageFormular as VorlageAnfrage } from '@/app/(site)/schluessel-nach-vorlage/anfrage/anfrage-formular';
import { AllgemeineAnfrage } from '@/app/(site)/service-und-termin/anfrage/anfrage-formular';
import { KontaktFormular } from '@/app/(site)/service-und-termin/kontakt/kontakt-formular';
import { EinsatzFormular } from '@/app/(site)/service-und-termin/vor-ort/einsatz-formular';
import { FahrzeugAnfrageFormular } from '@/components/fahrzeug-anfrage/formular';
import { pflichtTabelle } from '@/components/fahrzeug-anfrage/pflicht';
import { FORMULAR_KLASSEN } from '@/lib/fahrzeuge/anfrage-klassen';

/*
 * Keine Mindestlänge in den Formularen (REQ-09, REQ-08): Jeder Weg mit einem Textfeld für das Anliegen, im DOM bedient
 * am Schritt mit dem Feld. In den Schlüsselwegen geht es ohne Text weiter; wo der Text das Anliegen ist, mit einem
 * Zeichen. Zu langer Text sperrt nie still. Den Server prüft actions/security.test.ts mit denselben Grenzen.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/actions/records', () => ({ submitRecord: vi.fn() }));
vi.mock('@/lib/actions/formular', () => ({ formularStarten: async () => ({ start: 'test' }) }));

interface Weg {
  name: string;
  formular: () => ReactElement;
  /** Kennung des Ablaufs im Browserspeicher, mit Fassung. */
  ablauf: string;
  version?: number;
  /** Schritt mit dem Textfeld und die übrigen Pflichtangaben dieses Schritts. */
  schritt: string;
  daten: Record<string, unknown>;
  feld: string;
  freiwillig: boolean;
  max: number;
}

const KONTAKT = { vorname: 'Erika', nachname: 'Muster', email: 'erika@example.test', telefon: '06441 123456' };
const THEMEN = [
  { key: 'tuer-und-schliesstechnik' as const, label: 'Tür- und Schließtechnik', summary: 'Test' },
  { key: 'schluessel-nach-code' as const, label: 'Schlüssel nach Code', summary: 'Test' },
];

const WEGE: Weg[] = [
  ...FORMULAR_KLASSEN.map((klasse) => ({
    name: `Fahrzeug-Anfrage ${klasse}`,
    formular: () => <FahrzeugAnfrageFormular klasse={klasse} pflichtTabelle={pflichtTabelle(klasse)} jahr={2026} />,
    ablauf: `fahrzeug-anfrage-${klasse}`,
    schritt: 'beschreibung',
    daten: {},
    feld: 'beschreibung',
    freiwillig: true,
    max: 2000,
  })),
  { name: 'Gehäuse', formular: () => <GehaeuseAnfrage />, ablauf: 'autoschluessel-gehaeuse-anfrage', schritt: 'kontakt', daten: KONTAKT, feld: 'beschreibung', freiwillig: true, max: 2000 },
  { name: 'Schlüssel nach Vorlage', formular: () => <VorlageAnfrage photoRetentionDays={90} />, ablauf: 'schluessel-nach-vorlage-anfrage', schritt: 'stueckzahl', daten: { stueckzahl: 1 }, feld: 'anmerkung', freiwillig: true, max: 2000 },
  {
    name: 'Code-Anfrage',
    formular: () => <AllgemeineAnfrage themen={THEMEN} />,
    ablauf: 'allgemeine-anfrage',
    version: 2,
    schritt: 'anliegen',
    daten: { thema: 'schluessel-nach-code', hersteller: 'BKS', code: 'B1042', stueckzahl: 1, berechtigt: true },
    feld: 'beschreibung',
    freiwillig: true,
    max: 4000,
  },
  {
    name: 'Allgemeine Anfrage',
    formular: () => <AllgemeineAnfrage themen={THEMEN} />,
    ablauf: 'allgemeine-anfrage',
    version: 2,
    schritt: 'anliegen',
    daten: { thema: 'tuer-und-schliesstechnik' },
    feld: 'beschreibung',
    freiwillig: false,
    max: 4000,
  },
  { name: 'Einsatz vor Ort', formular: () => <EinsatzFormular />, ablauf: 'vor-ort-einsatz', schritt: 'anliegen', daten: { anliegen: 'Etwas anderes', postleitzahl: '35576', ort: 'Wetzlar' }, feld: 'beschreibung', freiwillig: false, max: 2000 },
  { name: 'Beratung', formular: () => <BeratungFormular />, ablauf: 'beratung-rueckruf', schritt: 'anliegen', daten: { thema: 'Etwas anderes' }, feld: 'beschreibung', freiwillig: false, max: 2000 },
  { name: 'Kontakt', formular: () => <KontaktFormular />, ablauf: 'kontakt-nachricht', schritt: 'nachricht', daten: { anliegen: 'Etwas anderes' }, feld: 'nachricht', freiwillig: false, max: 2000 },
];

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

/** Öffnet den Schritt mit dem Textfeld aus einem Zwischenstand, wie nach einem Neuladen. */
async function oeffnen(weg: Weg, text: string, schritt = weg.schritt) {
  const stand = { version: weg.version ?? 1, stepId: schritt, data: { ...weg.daten, [weg.feld]: text } };
  window.localStorage.setItem(`sm24:flow:${weg.ablauf}`, JSON.stringify(stand));
  await act(async () => wurzel.render(weg.formular()));
}

const weiter = () => [...kasten.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Weiter')!;
const hinweis = () => kasten.querySelector('[data-gesperrt-hinweis]')?.textContent ?? '';
const textfeld = () => kasten.querySelector('textarea')!;

describe.each(WEGE)('$name', (weg) => {
  it(weg.freiwillig ? 'geht ohne Text weiter' : 'verlangt einen Text und sagt es am Knopf', async () => {
    await oeffnen(weg, '');
    expect(textfeld().value).toBe('');
    expect(weiter().disabled).toBe(!weg.freiwillig);
    if (weg.freiwillig) expect(hinweis()).toBe('');
    else expect(hinweis()).toMatch(/^Bitte .*schreiben Sie /);
    // Weder am Feld noch am Knopf steht eine Mindestlänge.
    expect(kasten.textContent).not.toMatch(/mindestens \d+|\d+ bis \d+ Zeichen/i);
  });

  it('nimmt ein Zeichen und die Obergrenze an', async () => {
    await oeffnen(weg, 'x');
    expect(textfeld().value).toBe('x');
    expect(weiter().disabled).toBe(false);
    await act(async () => wurzel.unmount());
    wurzel = createRoot(kasten);
    await oeffnen(weg, 'x'.repeat(weg.max));
    expect(weiter().disabled).toBe(false);
  });

  it('nennt die Obergrenze, statt still zu sperren', async () => {
    await oeffnen(weg, 'x'.repeat(weg.max + 1));
    expect(weiter().disabled).toBe(true);
    // Entweder nimmt das Feld nicht mehr Zeichen an und nennt die Grenze, oder Feld und Knopf sagen, was zu tun ist.
    if (textfeld().maxLength === weg.max) {
      expect(kasten.textContent).toContain(`höchstens ${weg.max} Zeichen`);
    } else {
      const meldung = `Bitte kürzen Sie den Text auf höchstens ${weg.max} Zeichen. Es sind ${weg.max + 1}.`;
      expect(hinweis()).toBe(meldung);
      expect(kasten.querySelector('[role="alert"]')?.textContent).toBe(meldung);
      expect(textfeld().getAttribute('aria-invalid')).toBe('true');
    }
  });
});

describe('Zusammenfassung ohne Anliegen', () => {
  it.each([
    ['Schlüssel nach Vorlage', 'absenden', 'kein Anliegen angegeben'],
    ['Gehäuse', 'absenden', 'kein Anliegen angegeben'],
    ['Fahrzeug-Anfrage motorrad', 'absenden', 'kein Anliegen angegeben'],
    ['Code-Anfrage', 'pruefen', 'keine Angabe'],
  ])('%s: keine leere Zeile und kein „undefined“', async (name, schritt, erwartet) => {
    await oeffnen(WEGE.find((w) => w.name === name)!, '   ', schritt);
    const zeile = [...kasten.querySelectorAll('dt')].find((dt) => /^(Ihr Anliegen|Beschreibung)$/.test(dt.textContent?.trim() ?? ''));
    expect(zeile?.parentElement?.querySelector('dd')?.textContent?.trim()).toBe(erwartet);
    expect(kasten.textContent).not.toContain('undefined');
  });
});
