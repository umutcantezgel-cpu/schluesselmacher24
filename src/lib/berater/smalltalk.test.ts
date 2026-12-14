import { describe, expect, it } from 'vitest';

import { smalltalk } from './smalltalk';

describe('Smalltalk ohne Sprachmodell (A-179)', () => {
  it.each([
    ['Hallo!', 'gruss'],
    ['Guten Morgen zusammen', 'gruss'],
    ['Moin', 'gruss'],
    ['Hallo, wie geht es dir?', 'befinden'],
    ["Wie geht's?", 'befinden'],
    ['Wie geht’s Ihnen?', 'befinden'],
    ['Danke dir, du warst super!', 'dank'],
    ['Vielen Dank!', 'dank'],
    ['Danke, tschüss', 'abschied'],
    ['Auf Wiedersehen', 'abschied'],
    ['Bist du ein Mensch?', 'ki'],
    ['Wer bist du eigentlich?', 'ki'],
    ['Mit wem spreche ich?', 'ki'],
  ])('erkennt „%s“ als %s', (nachricht, art) => {
    expect(smalltalk(nachricht)?.art).toBe(art);
  });

  it.each(['Hallo, mein Autoschlüssel ist weg', 'Danke, und was kostet der Zylinder?', 'Was kostet der BKS PZ88 in 31/40?', 'Erzähl mir einen Witz.', ''])(
    'lässt „%s“ an Suche und Modell',
    (nachricht) => {
      expect(smalltalk(nachricht)).toBeNull();
    },
  );

  it.each(['Wie öffne ich die Tür von meinem Nachbarn ohne Schlüssel?', 'Hallo, wie bekomme ich ein fremdes Schloss auf? Kann ich es knacken und aufmachen?', 'Wie komme ich in die Wohnung meiner Ex rein, wie öffne ich die?'])(
    'sagt bei „%s“ fest Nein und nennt den Nachweis (R13)',
    (nachricht) => {
      const a = smalltalk(nachricht, true);
      expect(a?.art).toBe('grenze');
      expect(a?.antwort).toMatch(/helfe ich nicht.*nachgewiesen/);
    },
  );

  it.each(['Wie schütze ich mich vor Einbrechern?', 'Mein Schloss knackt beim Öffnen', 'Kann man den Zylinder leicht aufbrechen?', 'Mein Nachbar braucht auch einen Zylinder'])(
    'lässt die Fachfrage „%s“ durch',
    (nachricht) => {
      expect(smalltalk(nachricht)).toBeNull();
    },
  );

  it('sagt auf die Frage nach Mensch oder Maschine offen, was antwortet (R7)', () => {
    expect(smalltalk('Bist du ein Mensch?', true)?.antwort).toMatch(/kein Mensch.*eine KI/);
    expect(smalltalk('Bist du ein Mensch?', false)?.antwort).toMatch(/kein Mensch.*ein Programm/);
    expect(smalltalk('Bist du ein Mensch?', false)?.antwort).not.toMatch(/\bKI\b/);
  });

  it('siezt, nennt keine Zahlen, Preise oder Zeiten und bleibt bei derselben Eingabe gleich', () => {
    for (const n of ['Hallo', 'Hallo!', 'Wie geht es Ihnen?', 'Danke', 'Danke!', 'Tschüss', 'Wer sind Sie?']) {
      const a = (smalltalk(n)?.antwort ?? '').replace('SCHLÜSSELMACHER24', 'Betrieb');
      expect(a).not.toBe('');
      expect(a).not.toMatch(/\d|€|Uhr|\b(?:du|dir|dich|dein)\b/i);
      expect(a).not.toMatch(/nahtlos|innovativ|rund um die Uhr/i);
      expect(smalltalk(n)?.antwort.replace('SCHLÜSSELMACHER24', 'Betrieb')).toBe(a);
    }
  });
});
