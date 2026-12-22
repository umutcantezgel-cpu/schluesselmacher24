import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { echteEinstellungen, mitDhlUndSchliessplan, mitSchrittenUndAbbruechen } from '@/lib/rechtliches/test-hilfen';
// Vorab erfasster Stand der Erklärung (FA-INHALT-01B), hier zum Beleg, dass sonst kein Wort wechselt.
import VORHER from '@/lib/tutorials/freigabe-vorher.json';

import { DatenschutzInhalt } from './datenschutz-inhalt';

/*
 * REQ-57: Die Erklärung beschreibt Schritte und Abbrüche geführter Abläufe (Entwurf zur anwaltlichen Prüfung, R10).
 * Der Absatz steht nur mit Google Analytics da, Zweck und Ereignisse nennen beides in zwei Halbsätzen; alle übrigen Texte
 * bleiben Zeichen für Zeichen.
 */

const settings = echteEinstellungen();
const ABSATZ = /<p id="statistik-ablaeufe">[\s\S]*?<\/p>/g;

describe('Datenschutzerklärung: Schritte und Abbrüche (REQ-57)', () => {
  it('ergänzt mit Statistik genau einen Absatz im Abschnitt zu Google Analytics und die zwei Halbsätze, sonst nichts', () => {
    const html = renderToStaticMarkup(<DatenschutzInhalt settings={settings} statistik videos={false} />);
    expect(html.match(ABSATZ)).toHaveLength(1);
    expect(html.replace(ABSATZ, '')).toBe(mitDhlUndSchliessplan(mitSchrittenUndAbbruechen(VORHER.datenschutz.mitStatistik)));
    const abschnitt = html.slice(html.indexOf('id="verarbeitung-statistik"'));
    expect(abschnitt.slice(0, abschnitt.indexOf('</section>'))).toMatch(ABSATZ);
  });

  it('fehlt ohne Google Analytics ganz', () => {
    expect(renderToStaticMarkup(<DatenschutzInhalt settings={settings} videos={false} />)).toBe(mitDhlUndSchliessplan(VORHER.datenschutz.ohneStatistik));
  });

  it('sagt, was gemeldet wird, wann, und was ausdrücklich nicht', () => {
    const absatz = renderToStaticMarkup(<DatenschutzInhalt settings={settings} statistik />).match(ABSATZ)![0];
    expect(absatz).toContain('ein begonnener Ablauf ohne Absenden verlassen wird');
    expect(absatz).toContain('nur, solange Ihre Einwilligung vorliegt');
    expect(absatz).toContain('Ihre Eingaben, Ihre Dateien und Vorgangsnummern übertragen wir dabei nicht');
    expect(absatz).toContain('vor Ihrer Einwilligung gesehen haben, melden wir nicht nach');
    // Nur, was der Code hält: Eine Nummer kann in einer gemessenen Adresse stehen (`?vorher=`), übertragen wird sie nie.
    expect(absatz).toContain('Adressen übertragen wir immer ohne die Angaben hinter dem Fragezeichen.');
    expect(absatz).toContain('Auf den persönlichen Seiten zu Ihrem Vorgang messen wir nicht.');
    expect(absatz).not.toContain('deren Adresse eine Vorgangsnummer');
  });
});
