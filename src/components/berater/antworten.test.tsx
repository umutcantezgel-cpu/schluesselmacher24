import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { Karte } from '@/lib/berater/karten';

import { Antworten, type Wechsel } from './antworten';

const karte = (id: string, link: string): Karte => ({ id, stufe: 2, titel: `Titel ${id}`, text: `Text ${id}`, link, stichworte: [] });
const zeigen = (verlauf: Wechsel[], startet = false) => renderToStaticMarkup(<Antworten verlauf={verlauf} startet={startet} onAbbrechen={() => {}} />);

describe('Antworten im Gespräch (A-179)', () => {
  it('zeigt Smalltalk als Antwort des Beraters, ohne KI-Kennzeichnung und ohne Karten', () => {
    const html = zeigen([{ id: 1, frage: 'Hallo', karten: [], antwort: 'Guten Tag!' }]);
    expect(html).toContain('aria-label="Antwort des Beraters"');
    expect(html).toContain('Guten Tag!');
    expect(html).not.toContain('KI-Antwort');
    expect(html).not.toContain('Aus unserem Wissen');
  });

  it('nach einer KI-Antwort: Kennzeichnung, Hinweis und nur Links zum Weiterlesen, ohne Nummern', () => {
    const karten = [karte('a', '/zylinder'), karte('b', '/zylinder'), karte('c', 'https://example.com')];
    const html = zeigen([{ id: 1, frage: 'Zylinder?', karten, ki: { status: 'fertig', text: 'Messen Sie ab der Mitte.', quellen: karten } }]);
    expect(html).toContain('KI-Antwort, auf Ihrem Gerät berechnet');
    expect(html).toContain('KI-Antworten können Fehler enthalten');
    expect(html).toContain('aria-label="Mehr dazu auf unseren Seiten"');
    // Eine Seite, ein Link; fremde Adressen nicht.
    expect(html.match(/href="\/zylinder"/g)).toHaveLength(1);
    expect(html).not.toContain('example.com');
    expect(html).not.toContain('Text a');
    expect(html).not.toMatch(/\[\d\]/);
  });

  it('während die KI startet, sagt die Anzeige das; ohne KI stehen die Karten ganz da', () => {
    expect(zeigen([{ id: 1, frage: 'x', karten: [], ki: { status: 'laeuft', text: '', quellen: [] } }], true)).toContain('Die KI wird gestartet');
    const html = zeigen([{ id: 1, frage: 'x', karten: [karte('a', '/zylinder')] }]);
    expect(html).toContain('Aus unserem Wissen');
    expect(html).toContain('Text a');
  });

  it('ohne Treffer und ohne KI antwortet der Berater freundlich mit dem Weg zum Team', () => {
    const html = zeigen([{ id: 1, frage: 'Erzähl mir einen Witz', karten: [] }]);
    expect(html).toContain('nichts Passendes gefunden');
    expect(html).toContain('href="/service-und-termin/kontakt"');
  });
});
