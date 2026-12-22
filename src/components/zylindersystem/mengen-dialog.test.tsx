import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MengenHinweis, mengenWege } from './mengen-dialog';

/* Wege ins persönliche Angebot über 20 Stück (REQ-30). Der Dialog selbst steht in den Tests der Konfiguratoren. */

const mengen = { name: 'ABUS Magtec.1500', hoechstens: 20 };

describe('Mehr als 20 Zylinder', () => {
  it('nennt nur Wege, die es gibt', () => {
    expect(mengenWege({ ...mengen, kontakt: { email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' } }).satz).toContain('per E-Mail oder WhatsApp.');
    const nurMail = mengenWege({ ...mengen, kontakt: { email: 'werkstatt@example.org', whatsapp: '0151 123' } });
    expect(nurMail.satz).toContain('kurz per E-Mail.');
    expect(nurMail.whatsapp).toBeNull();
    const ohne = mengenWege(mengen);
    expect(ohne.satz).toContain('über das Kontaktformular');
    expect(ohne.kontaktformular).toBe('/service-und-termin/kontakt');
  });

  it('schreibt System und Grenze in Betreff und Nachricht, ohne Preis und ohne persönliche Angaben', () => {
    const { mail, whatsapp } = mengenWege({ ...mengen, kontakt: { email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' } });
    expect(decodeURIComponent(mail!)).toBe('mailto:werkstatt@example.org?subject=Angebot für mehr als 20 Zylinder ABUS Magtec.1500');
    expect(new URL(whatsapp!).searchParams.get('text')).toBe('Hallo SCHLÜSSELMACHER24, ich brauche mehr als 20 Zylinder ABUS Magtec.1500 und hätte gern ein Angebot.');
  });

  it('die Zeile unter dem Feld trägt dieselben Wege mit 44 px Höhe', () => {
    const html = renderToStaticMarkup(<MengenHinweis {...mengen} kontakt={{ email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' }} />);
    expect(html).toContain('Benötigen Sie mehr als 20 Stück?');
    expect(html.match(/min-h-touch/g)).toHaveLength(2);
  });
});
