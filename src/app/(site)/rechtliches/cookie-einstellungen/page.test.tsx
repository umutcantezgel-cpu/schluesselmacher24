import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Der vorab erfasste Stand der Seite (Schlüssel `cookieEinstellungen`) liegt zusammen mit dem der Hinweise in dieser Datei.
import VORHER from '@/lib/tutorials/hinweis-vorher.json';

import CookieEinstellungenPage from './page';

afterEach(() => vi.unstubAllEnvs());

/*
 * REQ-57: Der Zweck der Statistik nennt auch Schritte und Abbrüche (Entwurf zur anwaltlichen Prüfung, R10). Genau
 * dieser Halbsatz weicht vom erfassten Stand ab, alles andere bleibt Zeichen für Zeichen.
 */
const ZWECK_VORHER = 'welche Seiten aufgerufen und welche Abläufe abgeschlossen werden.';
const ZWECK_JETZT =
  'welche Seiten aufgerufen, welche Schritte in Formularen und Konfiguratoren angezeigt und welche Abläufe abgeschlossen oder abgebrochen werden.';
const MIT_STATISTIK = VORHER.cookieEinstellungen.mitStatistik.replace(ZWECK_VORHER, ZWECK_JETZT);

describe('Cookie-Einstellungen', () => {
  it('bleibt ohne Mess-ID wie bisher: kein Analysedienst eingebunden', () => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', '');
    const html = renderToStaticMarkup(<CookieEinstellungenPage />);
    expect(html).toContain('Derzeit ist kein Analysedienst eingebunden.');
    expect(html).not.toContain('Google Analytics');
  });

  it('bietet mit Mess-ID die Kategorie Statistik für Google Analytics an', () => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-TEST1234');
    const html = renderToStaticMarkup(<CookieEinstellungenPage />);
    expect(html).not.toContain('Derzeit ist kein Analysedienst eingebunden.');
    expect(html).toContain('Reichweitenmessung mit Google Analytics');
    expect(html).toContain('Statistik mit Google Analytics');
  });

  it('nennt im Zweck der Statistik Schritte und Abbrüche, sonst wäre die Einwilligung nicht informiert (REQ-57)', () => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-TEST1234');
    expect(renderToStaticMarkup(<CookieEinstellungenPage />)).toContain(ZWECK_JETZT);
    expect(VORHER.cookieEinstellungen.mitStatistik.split(ZWECK_VORHER)).toHaveLength(2);
  });
});

/*
 * Fassung hinter dem Schalter SM24_VIDEOS (FA-INHALT-01C, Entwurf zur anwaltlichen Prüfung, R10). Ohne Schalter
 * bleibt die Seite Zeichen für Zeichen wie vor dem Paket (`hinweis-vorher.json`, erfasst vor der ersten Änderung).
 */
describe('Cookie-Einstellungen und Videos', () => {
  /*
   * Fusionslauf (A-092, A-092-09): Klassen sind Aussehen und ändern sich mit der Gestaltung. Verglichen wird der
   * Inhalt Zeichen für Zeichen: alle Elemente, Texte und übrigen Attribute, nur ohne `class`.
   */
  const ohneKlassen = (html: string) => html.replace(/ class="[^"]*"/g, '');
  const ohne = (messId: string) => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', messId);
    return ohneKlassen(renderToStaticMarkup(<CookieEinstellungenPage />));
  };

  it('ohne Schalter: beide Fassungen Zeichen für Zeichen wie vorher', () => {
    for (const schalter of ['', 'aus']) {
      vi.stubEnv('SM24_VIDEOS', schalter);
      expect(ohne(''), `ohne Statistik ${schalter}`).toBe(ohneKlassen(VORHER.cookieEinstellungen.ohneStatistik));
      expect(ohne('G-TEST1234'), `mit Statistik ${schalter}`).toBe(ohneKlassen(MIT_STATISTIK));
    }
  });

  it('mit Schalter: keine Aussage mehr, es würden keine Inhalte fremder Anbieter eingebunden; YouTube nach dem Klick', () => {
    vi.stubEnv('SM24_VIDEOS', 'an');
    for (const messId of ['', 'G-TEST1234']) {
      const html = ohne(messId);
      expect(html).not.toMatch(/bindet keine\s+Inhalte fremder Anbieter/);
      expect(html).not.toMatch(/keine Inhalte fremder Anbieter/);
      expect(html).toContain('Videos von YouTube');
      expect(html).toContain('Video laden');
      expect(html).toContain('dabei kann YouTube Cookies setzen');
      expect(html).toContain('href="/rechtliches/datenschutz"');
      // Nur die Einleitung wechselt, und unter der Liste kommt ein Satz zu den Cookies von YouTube hinzu:
      // Kategorien, Speicherung und Schaltflächen bleiben wie ohne Schalter.
      const youtubeCookies = '<p>Cookies, die YouTube nach Ihrem Klick auf „Video laden“ setzt, speichern nicht wir. Sie löschen sie über die Einstellungen Ihres Browsers.</p>';
      expect(html.split(youtubeCookies)).toHaveLength(2);
      const vorher = ohneKlassen(messId ? MIT_STATISTIK : VORHER.cookieEinstellungen.ohneStatistik);
      /* Einleitung: der erste Absatz nach der Überschrift (früher `<p class="mt-3">`) */
      const ohneEinleitung = (text: string) => text.replace(/(<\/h1>)<p>[\s\S]*?<\/p>/, '$1');
      expect(ohneEinleitung(html.replace(youtubeCookies, ''))).toBe(ohneEinleitung(vorher));
      expect(vorher).not.toContain('Cookies, die YouTube');
    }
  });
});

describe('Cookie-Einstellungen und Kundenkonto (E-14, Entwurf R10)', () => {
  it('nennt das Cookie der Anmeldung nur, wenn es das Konto gibt', () => {
    expect(renderToStaticMarkup(<CookieEinstellungenPage />)).not.toContain('Mein Konto');
    vi.stubEnv('SM24_DATA', undefined);
    vi.stubEnv('DATABASE_URL', 'postgres://test');
    vi.stubEnv('MAIL_PROVIDER', 'resend');
    vi.stubEnv('MAIL_API_KEY', 're_test');
    vi.stubEnv('MAIL_FROM_ADDRESS', 'info@example.com');
    const html = renderToStaticMarkup(<CookieEinstellungenPage />).replace(/<!-- -->/g, '');
    expect(html).toContain('Eine Ausnahme ist „Mein Konto“');
    expect(html).toContain('<code>__Host-sm24-kunde</code>');
    expect(html).toContain('Es gilt 14 Tage');
  });
});
