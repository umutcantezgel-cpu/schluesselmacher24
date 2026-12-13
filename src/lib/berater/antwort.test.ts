import { describe, expect, it } from 'vitest';

import { aufbereiten, bisSatzende, menschlich } from './antwort';

describe('Humanizer der KI-Antwort (A-167)', () => {
  it('macht aus Spiegelstrichen nach einem Doppelpunkt eine Aufzählung im Satz', () => {
    const roh = 'Sie brauchen:\n- den Fahrzeugschein\n- Ihren Ausweis\n- den alten Schlüssel';
    expect(menschlich(roh, 3)).toBe('Sie brauchen: den Fahrzeugschein, Ihren Ausweis und den alten Schlüssel.');
  });

  it('macht aus nummerierten Punkten ohne Einleitung einzelne Sätze, damit keine Listennummer als Angabe gilt', () => {
    expect(menschlich('1. Messen Sie von der Mitte aus\n2. Notieren Sie beide Maße', 0)).toBe('Messen Sie von der Mitte aus. Notieren Sie beide Maße.');
  });

  it('ersetzt Gedankenstriche, lässt Bindestriche in Wörtern stehen und schreibt Bereiche aus', () => {
    expect(menschlich('Der Zylinder – gemessen ab der Mitte — passt. Per E-Mail geht das auch.', 0)).toBe(
      'Der Zylinder, gemessen ab der Mitte, passt. Per E-Mail geht das auch.',
    );
    expect(menschlich('Das dauert 2–3 Tage.', 0)).toBe('Das dauert 2 bis 3 Tage.');
    expect(menschlich('Gut - so geht es.', 0)).toBe('Gut, so geht es.');
  });

  it('entfernt Markdown, Überschriften, Emojis, Links und Denkblöcke', () => {
    const roh = '<think>Ich überlege kurz.</think>## Antwort\n**Wichtig:** Bringen Sie den *alten* Zylinder mit 🔑. Mehr [hier](https://example.com).';
    expect(menschlich(roh, 0)).toBe('Wichtig: Bringen Sie den alten Zylinder mit. Mehr hier.');
    // Ein noch offener Denkblock zeigt nichts.
    expect(menschlich('<think>noch am Überlegen', 0)).toBe('');
  });

  it('streicht Floskeln, behält den Inhalt und die Absätze', () => {
    const roh = 'Gute Frage! Ein Wendeschlüssel passt in beiden Lagen.\n\nIch hoffe, das hilft Ihnen weiter. Fragen Sie gern nach.';
    expect(menschlich(roh, 0)).toBe('Ein Wendeschlüssel passt in beiden Lagen.\n\nFragen Sie gern nach.');
  });

  it('vereinheitlicht Quellenverweise, setzt sie in den Satz und streicht Nummern ohne Quelle', () => {
    expect(menschlich('Das kostet 25,90 €. [1]', 3)).toBe('Das kostet 25,90 € [1].');
    expect(menschlich('Das steht so da [1, 2] und hier (Quelle 3).', 3)).toBe('Das steht so da [1] [2] und hier [3].');
    expect(menschlich('Das steht so da [7].', 3)).toBe('Das steht so da.');
    expect(menschlich('Ein Profilzylinder ist genormt.\n\n[3].\n\nMehr dazu gern.', 3)).toBe('Ein Profilzylinder ist genormt [3].\n\nMehr dazu gern.');
  });

  it('wartet beim Schreiben auf das Satzende', () => {
    expect(bisSatzende('Ein Satz. Ein zweiter, noch nicht fer')).toBe('Ein Satz.');
    expect(bisSatzende('Noch nichts fertig')).toBe('');
    expect(bisSatzende('Zeile eins\nZeile zwei')).toBe('Zeile eins\n');
  });
});

describe('Aufbereiten: Humanizer und Quellenprüfung je Absatz (A-167)', () => {
  const belege = ['BKS PZ88 31/40 mm: ohne Gefahrenfunktion 25,90 €'];

  it('lässt gedeckte Sätze und freies Fachwissen stehen, streicht ungedeckte Zahlen und behält die Absätze', () => {
    const roh = 'Der BKS PZ88 in 31/40 kostet 25,90 € [1].\n\nEin Profilzylinder ist ein genormter Schließzylinder. Er kostet bei uns 19,90 €.';
    const a = aufbereiten(roh, belege, { quellen: 1, fertig: true });
    expect(a.text).toBe('Der BKS PZ88 in 31/40 kostet 25,90 € [1].\n\nEin Profilzylinder ist ein genormter Schließzylinder.');
    expect(a.entfernt).toEqual(['Er kostet bei uns 19,90 €.']);
  });

  it('prüft auch die Sätze einer aufgelösten Liste und Zusagen zur Erreichbarkeit', () => {
    const roh = 'Gut zu wissen:\n- wir sind rund um die Uhr da\n- der Versand dauert 2 Tage';
    const a = aufbereiten(roh, belege, { quellen: 1, fertig: true, wortlaut: ['Werkstatt nach Terminvereinbarung'] });
    expect(a.text).toBe('');
    expect(a.entfernt).toHaveLength(1);
  });

  it('zeigt während des Schreibens nur fertige, geprüfte Sätze', () => {
    const roh = 'Ein Wendeschlüssel passt in beiden Lagen. Er kostet 9,';
    expect(aufbereiten(roh, belege, { quellen: 1, fertig: false }).text).toBe('Ein Wendeschlüssel passt in beiden Lagen.');
  });

  it('streicht Schleifen und Echos der Quellenliste (A-167, Prüfstand)', () => {
    const schleife = 'Wir helfen gern.\n\nRufen Sie uns an.\n\nWir helfen gern.\n\nRufen Sie uns an. Wir helfen gern [1].';
    expect(aufbereiten(schleife, belege, { quellen: 1, fertig: true }).text).toBe('Wir helfen gern.\n\nRufen Sie uns an.');
    const echo = 'Der BKS PZ88 in 31/40 kostet 25,90 € [1].\n\n[1] BKS PZ88 31/40 mm: ohne Gefahrenfunktion 25,90 €';
    expect(aufbereiten(echo, belege, { quellen: 1, fertig: true }).text).toBe('Der BKS PZ88 in 31/40 kostet 25,90 € [1].');
  });
});

