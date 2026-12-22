import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { TerminStatusFormular } from './status-formular';

/* Statusseite (REQ-11): einheitlich „Stand ansehen“, Hinweis auf den Ort der Vorgangsnummer, keine Vorausfüllung. */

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
});
