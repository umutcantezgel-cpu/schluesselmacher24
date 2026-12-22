import { describe, expect, it } from 'vitest';

import settingsJson from '../../../content/settings.json';
import { ABHOLUNG, versandpartnerSatz } from './versandpartner';

/* DHL als Versandpartner (REQ-49): sachlich als Wort, ohne Laufzeit oder Automatik; bei Abholung versendet niemand. */

describe('Versandpartner', () => {
  it('nennt DHL, sobald eine Lieferung dabei ist', () => {
    const satz = versandpartnerSatz([{ id: 'brief-verfolgt' }, { id: ABHOLUNG }]);
    expect(satz).toContain('DHL');
    expect(satz).not.toMatch(/\d|Werktag|Stunde|morgen|Label|automatisch|kostenlos/i);
  });

  it('schweigt bei reiner Abholung und ohne Versandart', () => {
    expect(versandpartnerSatz([{ id: ABHOLUNG }])).toBeNull();
    expect(versandpartnerSatz([])).toBeNull();
  });

  it('steht in der Beschreibung jeder Lieferung in content/settings.json, nicht bei der Abholung', () => {
    expect(settingsJson.shipping.some((option) => option.id === ABHOLUNG)).toBe(true);
    for (const option of settingsJson.shipping) {
      expect(option.description.includes('DHL'), option.id).toBe(option.id !== ABHOLUNG);
      expect(option.description, option.id).not.toMatch(/Werktag|Stunde|morgen/i);
    }
  });
});
