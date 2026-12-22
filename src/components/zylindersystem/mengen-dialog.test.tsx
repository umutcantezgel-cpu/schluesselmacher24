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
    const satz = 'Hallo SCHLÜSSELMACHER24, ich brauche mehr als 20 Zylinder ABUS Magtec.1500 und hätte gern ein Angebot.';
    const { mail, whatsapp } = mengenWege({ ...mengen, kontakt: { email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' } });
    expect(decodeURIComponent(mail!)).toBe(`mailto:werkstatt@example.org?subject=Angebot für mehr als 20 Zylinder ABUS Magtec.1500&body=${satz}`);
    expect(new URL(whatsapp!).searchParams.get('text')).toBe(satz);
  });

  it('nimmt die Auswahl in beide Nachrichten mit, eine Zeile je Zylinder (Wettbewerbs-Check, Prinzip 5)', () => {
    const auswahl = ['12 × Doppelzylinder, Standard, außen 30 mm, innen 35 mm', '8 × Halbzylinder, Standard, Schlüsselseite 30 mm'];
    const { mail, whatsapp } = mengenWege({ ...mengen, auswahl, kontakt: { email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' } });
    const zeilen = ['Hallo SCHLÜSSELMACHER24, ich brauche mehr als 20 Zylinder ABUS Magtec.1500 und hätte gern ein Angebot.', 'Meine Auswahl bisher:', ...auswahl];
    // Zeilenumbruch nach RFC 6068: im Mailtext %0D%0A.
    expect(new URL(mail!).searchParams.get('body')).toBe(zeilen.join('\r\n'));
    expect(new URL(whatsapp!).searchParams.get('text')).toBe(zeilen.join('\n'));
  });

  it('die Zeile unter dem Feld trägt dieselben Wege mit 44 px Höhe', () => {
    const html = renderToStaticMarkup(<MengenHinweis {...mengen} kontakt={{ email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' }} />);
    expect(html).toContain('Benötigen Sie mehr als 20 Stück?');
    expect(html.match(/min-h-touch/g)).toHaveLength(2);
  });

  it('die Zeile kennt die gewünschte Zahl nicht und bittet in der Nachricht darum', () => {
    const html = renderToStaticMarkup(<MengenHinweis {...mengen} auswahl={['20 × Doppelzylinder, Standard, außen 30 mm, innen 35 mm']} kontakt={{ email: 'werkstatt@example.org' }} />);
    expect(decodeURIComponent(html)).toContain('Meine Auswahl bisher (gewünschte Stückzahl bitte ergänzen):\r\n20 × Doppelzylinder');
  });
});
