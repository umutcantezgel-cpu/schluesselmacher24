// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { fetchRecordStatus } from '@/lib/actions/booking';

import TerminStatusPage from './page';
import { TerminStatusFormular } from './status-formular';

/* Statusseite (REQ-11): einheitlich „Stand ansehen“, Hinweis auf den Ort der Vorgangsnummer, keine Vorausfüllung. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({ usePathname: () => '/service-und-termin/terminstatus', useRouter: () => ({}) }));
vi.mock('@/lib/actions/booking', () => ({ fetchRecordStatus: vi.fn() }));
const konto = vi.hoisted(() => ({ an: false }));
vi.mock('@/lib/umgebung', async (original) => ({
  ...(await original<typeof import('@/lib/umgebung')>()),
  kundenkontoVerfuegbar: () => konto.an,
}));

/** Formular rendern, absenden und die Ansicht dem Test übergeben. */
async function absenden(pruefen: (ansicht: HTMLElement) => void) {
  const ansicht = document.body.appendChild(document.createElement('div'));
  const wurzel = createRoot(ansicht);
  await act(async () => wurzel.render(<TerminStatusFormular />));
  await act(async () => {
    ansicht.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
  pruefen(ansicht);
  await act(async () => wurzel.unmount());
  ansicht.remove();
}

describe('Terminstatus-Formular (REQ-11)', () => {
  const html = renderToStaticMarkup(<TerminStatusFormular />);

  it('beschriftet den Knopf mit „Stand ansehen“, nicht mehr „Stand abrufen“', () => {
    expect(html).toContain('Stand ansehen');
    expect(html).not.toContain('Stand abrufen');
  });

  it('sagt, wo die Vorgangsnummer steht', () => {
    expect(html).toContain('Die Nummer steht auf der Bestätigungsseite und in Ihrer Bestätigungsmail.');
  });

  it('füllt die Vorgangsnummer nicht vor', () => {
    expect(html).not.toMatch(/value="SM24/);
  });

  it('unterscheidet die Abfragegrenze von „Nichts gefunden“: Gesucht wurde dort nicht', async () => {
    vi.mocked(fetchRecordStatus).mockResolvedValue({ ok: false, grenze: true, error: 'Zu viele Anfragen in kurzer Zeit.' });
    await absenden((ansicht) => {
      const meldung = ansicht.querySelector('[role="alert"]')!.textContent;
      expect(meldung).toContain('Bitte später noch einmal versuchen');
      expect(meldung).toContain('Zu viele Anfragen in kurzer Zeit. Wenn es eilt, helfen wir Ihnen über die Kontaktseite weiter.');
      expect(meldung).not.toContain('Nichts gefunden');
    });
    vi.mocked(fetchRecordStatus).mockResolvedValue({ ok: false, error: 'Zu dieser Kombination wurde nichts gefunden.' });
    await absenden((ansicht) => {
      const meldung = ansicht.querySelector('[role="alert"]')!.textContent;
      expect(meldung).toContain('Nichts gefunden');
      expect(meldung).toContain('Wenn Sie die Nummer nicht mehr haben, helfen wir Ihnen über die Kontaktseite weiter.');
    });
  });

  it('springt zum Ergebnis und setzt den Fokus darauf, weil es am Telefon unter dem Bild liegt', async () => {
    vi.mocked(fetchRecordStatus).mockResolvedValue({
      ok: true,
      record: {
        reference: 'SM24-A-2026-0001', status: 'neu', statusLabel: 'Eingegangen', statusText: 'Ihre Angaben sind bei uns eingegangen.',
        createdAt: '2026-12-22T01:00:00.000Z', updatedAt: '2026-12-22T01:00:00.000Z', summary: [], timeline: [],
      },
    } as never);
    const sprung = vi.fn();
    Element.prototype.scrollIntoView = sprung;
    await absenden(() => {
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Stand Ihres Auftrags SM24-A-2026-0001');
      expect(sprung).toHaveBeenCalledTimes(1);
    });
  });

  it('rollt auch zur Meldung, wenn nichts gefunden wurde; der Fokus springt nicht aus dem Formular', async () => {
    vi.mocked(fetchRecordStatus).mockResolvedValue({ ok: false, error: 'Zu dieser Kombination wurde nichts gefunden.' });
    const sprung = vi.fn();
    Element.prototype.scrollIntoView = sprung;
    await absenden((ansicht) => {
      expect(sprung).toHaveBeenCalledTimes(1);
      expect(sprung.mock.contexts[0]).toBe(ansicht.querySelector('[role="alert"]')!.parentElement);
      expect(document.activeElement?.getAttribute('role')).not.toBe('group');
    });
  });
});

describe('Statusseite: Hinweis aufs Kundenkonto (E-14)', () => {
  it('steht nur da, wenn es das Konto gibt; die Abfrage selbst bleibt', () => {
    for (const an of [false, true]) {
      konto.an = an;
      const seite = renderToStaticMarkup(<TerminStatusPage />);
      expect(seite.includes('href="/konto"')).toBe(an);
      expect(seite).toContain('Stand ansehen');
    }
  });
});
