// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { fetchRecordStatus } from '@/lib/actions/booking';

import { TerminStatusFormular } from './status-formular';

/* Statusseite (REQ-11): einheitlich „Stand ansehen“, Hinweis auf den Ort der Vorgangsnummer, keine Vorausfüllung. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('@/lib/actions/booking', () => ({ fetchRecordStatus: vi.fn() }));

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
    const behaelter = document.body.appendChild(document.createElement('div'));
    const wurzel = createRoot(behaelter);
    await act(async () => wurzel.render(<TerminStatusFormular />));
    await act(async () => {
      behaelter.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Stand Ihres Auftrags SM24-A-2026-0001');
    expect(sprung).toHaveBeenCalledTimes(1);
    await act(async () => wurzel.unmount());
    behaelter.remove();
  });
});
