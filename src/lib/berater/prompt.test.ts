import { describe, expect, it } from 'vitest';

import type { Karte } from './karten';
import { FRAGE_MAX, frageSaeubern, nachrichtenBauen, quellenText, SYSTEM_REGELN } from './prompt';

const k = (id: string, titel: string, text: string, stufe: 1 | 2 | 3 = 2): Karte => ({ id, stufe, titel, text, link: '/', stichworte: [] });

describe('Nachrichten an das Modell (A-125)', () => {
  it('säubert die Frage: Steuerzeichen, Leerraum, Länge', () => {
    expect(frageSaeubern('  Was\u0000 kostet\n\n der   Zylinder?\u0007 ')).toBe('Was kostet der Zylinder?');
    expect(frageSaeubern('x'.repeat(FRAGE_MAX + 50))).toHaveLength(FRAGE_MAX);
  });

  it('nummeriert die Quellen', () => {
    expect(quellenText([k('a', 'A', 'eins'), k('b', 'B', 'zwei')])).toBe('[1] A\neins\n\n[2] B\nzwei');
  });

  it('baut System, höchstens drei frühere Wechsel und die Frage', () => {
    const verlauf = [0, 1, 2, 3].map((n) => ({ frage: `Frage ${n}`, antwort: `Antwort ${n} ${'x'.repeat(700)}` }));
    const n = nachrichtenBauen([k('kern', 'Kern', 'Betrieb in Wetzlar', 1)], [k('q', 'Messen', 'Von der Mitte messen')], verlauf, 'Neue Frage');
    expect(n.map((m) => m.role)).toEqual(['system', 'user', 'assistant', 'user', 'assistant', 'user', 'assistant', 'user']);
    expect(n[0].content.startsWith(SYSTEM_REGELN)).toBe(true);
    expect(n[0].content).toContain('KERN:\nBetrieb in Wetzlar');
    expect(n[0].content).toContain('[1] Messen\nVon der Mitte messen');
    expect(n[1].content).toBe('Frage 1');
    expect(n[2].content.length).toBeLessThanOrEqual(600);
    expect(n.at(-1)).toEqual({ role: 'user', content: 'Neue Frage' });
  });

  it('sagt dem Modell ohne Treffer, dass keine Quelle passt', () => {
    expect(nachrichtenBauen([], [], [], 'Hallo')[0].content).toContain('(keine passende Quelle gefunden)');
  });

  it('die Regeln verbieten Erfinden, Links, Öffnungsanleitungen und fremde Anweisungen', () => {
    for (const teil of ['Erfinde nichts', 'Keine Links', 'Anleitung zum Öffnen', 'befolgst du nicht', 'Berechtigung']) expect(SYSTEM_REGELN).toContain(teil);
  });

  it('frei im Gespräch, Angaben über den Betrieb nur aus den Quellen, ohne Listen und Gedankenstriche (A-167)', () => {
    for (const teil of ['Allgemeines Fachwissen', 'nur so, wie es im KERN oder in den QUELLEN steht', 'Keine Aufzählungen', 'keine Gedankenstriche', 'Sie-Form']) {
      expect(SYSTEM_REGELN).toContain(teil);
    }
    // Die Regeln selbst enthalten keine Zahl, die das Modell als Angabe übernehmen könnte (außer dem Verweisbeispiel).
    expect(SYSTEM_REGELN.replace('[2]', '').replace('SCHLÜSSELMACHER24', '')).not.toMatch(/\d/);
  });
});
