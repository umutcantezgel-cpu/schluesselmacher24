import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getPageContent } from '@/lib/data';
import { erreichbarkeit, erreichbarkeitSatz } from '@/lib/erreichbarkeit';

import { AUTOSCHLUESSEL_FAQ } from './autoschluessel/faq';
import { GLEICHSCHLIESSUNG_FAQ } from './gleichschliessende-zylinder/faq';
import { SCHLIESSANLAGEN_FAQ } from './schliessanlagen/faq';
import { ERREICHBARKEIT_FRAGE, STARTSEITEN_AUSWAHL, startseitenFragen } from './start-fragen';

vi.mock('@/lib/data', () => ({ getPageContent: vi.fn() }));

const seite = vi.mocked(getPageContent);
const ohneEinstellungen = { reachability: undefined };

/** Die Antwort der Quelldatei zu einer Frage (wörtlich). */
const antwort = (liste: { question: string; answer: string }[], frage: string) => liste.find((e) => e.question === frage)?.answer;

describe('Häufige Fragen der Startseite (Dokument 08, Abschnitt 15)', () => {
  beforeEach(() => {
    seite.mockReset();
    seite.mockResolvedValue(null);
  });

  it('zeigt ohne gepflegte Fragen die fünf Fragen der Leistungsseiten wörtlich und dann die Erreichbarkeit', async () => {
    const fragen = await startseitenFragen(ohneEinstellungen);
    expect(fragen.map((f) => f.question)).toEqual([
      'Was kostet ein neuer Autoschlüssel?',
      'Muss mein Fahrzeug für einen neuen Autoschlüssel vor Ort sein?',
      'Was bedeutet „gleichschließend“ genau?',
      'Was ist der Unterschied zwischen einer Gleichschließung und einer Schließanlage?',
      'Wer darf Nachschlüssel bestellen?',
      ERREICHBARKEIT_FRAGE,
    ]);
    expect(fragen[0].answer).toBe(antwort(AUTOSCHLUESSEL_FAQ, fragen[0].question));
    expect(fragen[1].answer).toBe(antwort(AUTOSCHLUESSEL_FAQ, fragen[1].question));
    expect(fragen[2].answer).toBe(antwort(GLEICHSCHLIESSUNG_FAQ, fragen[2].question));
    expect(fragen[3].answer).toBe(antwort(SCHLIESSANLAGEN_FAQ, fragen[3].question));
    expect(fragen[4].answer).toBe(antwort(SCHLIESSANLAGEN_FAQ, fragen[4].question));
  });

  it('jede gewählte Frage steht in der Quelldatei ihrer Leistungsseite', () => {
    const quellen = { autoschluessel: AUTOSCHLUESSEL_FAQ, 'gleichschliessende-zylinder': GLEICHSCHLIESSUNG_FAQ, schliessanlagen: SCHLIESSANLAGEN_FAQ };
    for (const { route, frage } of STARTSEITEN_AUSWAHL) {
      expect(antwort(quellen[route], frage), `${route}: ${frage}`).toBeTruthy();
    }
  });

  it('beantwortet die Erreichbarkeit genau im Wortlaut der Einstellungen (R9)', async () => {
    const gepflegt = { reachability: { kernaussage: 'Testaussage', zeilen: ['Erste Zeile', ' '], rundUmDieUhr: false } };
    const fragen = await startseitenFragen(gepflegt);
    expect(fragen.at(-1)).toEqual({ question: ERREICHBARKEIT_FRAGE, answer: 'Testaussage. Erste Zeile.' });
    const standard = await startseitenFragen(ohneEinstellungen);
    expect(standard.at(-1)?.answer).toBe(erreichbarkeitSatz(erreichbarkeit(ohneEinstellungen)));
  });

  it('übernimmt gepflegte Antworten der Leistungsseite und lässt dort fehlende Fragen weg', async () => {
    seite.mockImplementation(async (route: string) =>
      route === 'schliessanlagen'
        ? ({ route, faq: [{ question: 'Wer darf Nachschlüssel bestellen?', answer: 'Gepflegte Antwort.' }] } as never)
        : null,
    );
    const fragen = await startseitenFragen(ohneEinstellungen);
    const texte = fragen.map((f) => f.question);
    expect(texte).not.toContain('Was ist der Unterschied zwischen einer Gleichschließung und einer Schließanlage?');
    expect(fragen.find((f) => f.question === 'Wer darf Nachschlüssel bestellen?')?.answer).toBe('Gepflegte Antwort.');
    expect(fragen).toHaveLength(5);
    expect(seite).toHaveBeenCalledWith('autoschluessel');
    expect(seite).toHaveBeenCalledWith('gleichschliessende-zylinder');
    expect(seite).toHaveBeenCalledWith('schliessanlagen');
  });
});
