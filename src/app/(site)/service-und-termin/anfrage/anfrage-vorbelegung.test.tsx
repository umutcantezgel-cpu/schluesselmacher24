// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Artikel aus der Adresse gegen gespeicherten Stand (REQ-48, REQ-52): Der Zwischenstand liegt im Browser und überdauert
 * den Besuch. Wer danach einen anderen Artikel oder eine andere Panikfunktion anfragt, bekommt den neuen in die Anfrage.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/service-und-termin/anfrage',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/actions/records', () => ({ submitRecord: vi.fn() }));
vi.mock('@/lib/actions/formular', () => ({ formularStarten: async () => ({ start: 'test' }) }));

const { AllgemeineAnfrage } = await import('./anfrage-formular');

const THEMEN = [{ key: 'tuer-und-schliesstechnik' as const, label: 'Tür- und Schließtechnik', summary: 'Test' }];
const NEU = 'Panikschloss auf Anfrage - Panikfunktion B Umschaltfunktion';
const SPEICHER = 'sm24:flow:allgemeine-anfrage';

let wurzel: Root;
let kasten: HTMLElement;

beforeEach(() => {
  window.localStorage.clear();
  kasten = document.createElement('div');
  document.body.append(kasten);
  wurzel = createRoot(kasten);
});

afterEach(async () => {
  await act(async () => wurzel.unmount());
  kasten.remove();
});

/** Objektzeile der Zusammenfassung bei gespeichertem Objekt und Artikel aus der Adresse. */
async function zusammenfassung(gespeichert: string, ausAdresse?: string): Promise<string> {
  const stand = { version: 2, stepId: 'pruefen', data: { thema: 'tuer-und-schliesstechnik', beschreibung: 'Die Tür klemmt seit Wochen.', objekt: gespeichert } };
  window.localStorage.setItem(SPEICHER, JSON.stringify(stand));
  await act(async () => wurzel.render(<AllgemeineAnfrage themen={THEMEN} fahrzeug={ausAdresse} />));
  return kasten.textContent ?? '';
}

describe('Allgemeine Anfrage: Artikel aus der Adresse', () => {
  it('ersetzt den Artikel einer früheren Anfrage, die übrigen Angaben bleiben', async () => {
    const text = await zusammenfassung('ABUS KeyGarage 787 Schlüsseltresor', NEU);
    expect(text).toContain(NEU);
    expect(text).not.toContain('KeyGarage');
    expect(text).toContain('Die Tür klemmt seit Wochen.');
  });

  it('lässt eine Ergänzung zum selben Artikel stehen', async () => {
    expect(await zusammenfassung(`${NEU}, Hintertür`, NEU)).toContain(`${NEU}, Hintertür`);
  });

  it('ohne Artikel in der Adresse bleibt der gespeicherte Stand', async () => {
    expect(await zusammenfassung('Mehrfamilienhaus mit 8 Parteien')).toContain('Mehrfamilienhaus mit 8 Parteien');
  });
});
