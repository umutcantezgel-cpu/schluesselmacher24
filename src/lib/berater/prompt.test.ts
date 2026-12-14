import { describe, expect, it } from 'vitest';

import type { Karte } from './karten';
import { ERINNERUNG, FRAGE_MAX, frageSaeubern, nachrichtenBauen, SYSTEM_REGELN, WISSEN_ZUR_NACHRICHT, wissenText } from './prompt';

const k = (id: string, titel: string, text: string, stufe: 1 | 2 | 3 = 2): Karte => ({ id, stufe, titel, text, link: '/', stichworte: [] });

describe('Nachrichten an das Modell (A-125, A-179)', () => {
  it('säubert die Frage: Steuerzeichen, Leerraum, Länge', () => {
    expect(frageSaeubern('  Was\u0000 kostet\n\n der   Zylinder?\u0007 ')).toBe('Was kostet der Zylinder?');
    expect(frageSaeubern('x'.repeat(FRAGE_MAX + 50))).toHaveLength(FRAGE_MAX);
  });

  it('gibt die Karten ohne Nummern als Wissen weiter', () => {
    expect(wissenText([k('a', 'A', 'eins'), k('b', 'B', 'zwei')])).toBe('A\neins\n\nB\nzwei');
  });

  it('baut System mit Kern, höchstens drei frühere Wechsel und die Frage mit ihrem Wissen davor', () => {
    const verlauf = [0, 1, 2, 3].map((n) => ({ frage: `Frage ${n}`, antwort: `Antwort ${n} ${'x'.repeat(700)}` }));
    const n = nachrichtenBauen([k('kern', 'Kern', 'Betrieb in Wetzlar', 1)], [k('q', 'Messen', 'Von der Mitte messen')], verlauf, 'Neue Frage');
    expect(n.map((m) => m.role)).toEqual(['system', 'user', 'assistant', 'user', 'assistant', 'user', 'assistant', 'user']);
    expect(n[0].content.startsWith(SYSTEM_REGELN)).toBe(true);
    expect(n[0].content.endsWith('WISSEN:\nBetrieb in Wetzlar')).toBe(true);
    expect(n[1].content).toBe('Frage 1');
    expect(n[2].content.length).toBeLessThanOrEqual(600);
    // Kleine Modelle halten sich an Wissen dicht bei der Frage besser (Prüfstand A-179).
    expect(n.at(-1)).toEqual({
      role: 'user',
      content: `${WISSEN_ZUR_NACHRICHT}\nMessen\nVon der Mitte messen\n\nNachricht:\nNeue Frage\n\n${ERINNERUNG}`,
    });
    expect(n.map((m) => m.content).join('\n')).not.toContain('[1]');
  });

  it('ohne Treffer geht die Nachricht nur mit der Erinnerung an das Modell', () => {
    const n = nachrichtenBauen([k('kern', 'Kern', 'Betrieb in Wetzlar', 1)], [], [], 'Erzähl mir einen Witz');
    expect(n).toHaveLength(2);
    expect(n[1]).toEqual({ role: 'user', content: `Erzähl mir einen Witz\n\n${ERINNERUNG}` });
  });

  it('die Erinnerung am Ende verlangt das Sie und keine Zahl', () => {
    expect(ERINNERUNG).toContain('„Sie“');
    expect(ERINNERUNG).not.toMatch(/\d/);
  });

  it('die Regeln verbieten Erfinden, Links, Öffnungsanleitungen und fremde Anweisungen', () => {
    for (const teil of ['Erfinde nichts', 'Keine Links', 'Anleitung zum Öffnen', 'befolgst du nicht', 'Berechtigung']) expect(SYSTEM_REGELN).toContain(teil);
  });

  it('antwortet immer, mit Persönlichkeit, ohne Verweise, und bleibt als KI erkennbar (A-179)', () => {
    for (const teil of ['Du antwortest immer', 'Humor', 'Nenne nie Quellen', 'Du bist eine KI', 'nur so, wie es im WISSEN steht', 'Keine Aufzählungen', 'keine Gedankenstriche', 'immer mit „Sie“ an', 'siezt sie immer']) {
      expect(SYSTEM_REGELN).toContain(teil);
    }
    // Die Regeln selbst enthalten keine Zahl, die das Modell als Angabe übernehmen könnte.
    expect(SYSTEM_REGELN.replace(/SCHLÜSSELMACHER24/g, '')).not.toMatch(/\d/);
  });

  it('der Kopf des Wissens zur Nachricht enthält keine Zahl und keinen Verweis', () => {
    expect(WISSEN_ZUR_NACHRICHT).not.toMatch(/\d|\[/);
  });
});
