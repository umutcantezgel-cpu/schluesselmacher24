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

  it('streicht Sätze über das Wissen selbst und verweisende Einleitungen (A-179)', () => {
    const roh = 'Im WISSEN steht dazu nichts. Laut unseren Angaben, misst man ab der Mitte. Die Quelle nennt das so. (Hinweis: Das ist eine Schätzung.)';
    expect(menschlich(roh, 0)).toBe('Misst man ab der Mitte.');
    expect(menschlich('Wie auf unserer Seite beschrieben wird der Code geprüft.', 0)).toBe('Wie auf unserer Seite beschrieben wird der Code geprüft.');
    expect(menschlich('Gemäß den Informationen prüfen wir die Berechtigung.', 0)).toBe('Prüfen wir die Berechtigung.');
    // Normale Wörter bleiben: „Kern“ und „Stromquelle“ sind keine Verweise.
    expect(menschlich('Der Kern des Zylinders dreht sich. Die Stromquelle ist die Batterie.', 0)).toBe(
      'Der Kern des Zylinders dreht sich. Die Stromquelle ist die Batterie.',
    );
  });

  it('streicht die Quelle als Subjekt auch ohne nummerierte Quellen (A-179, quellen 0)', () => {
    expect(menschlich('[2] betont, dass der Zylinder geprüft wird. Gemessen wird ab der Mitte.', 0)).toBe('Gemessen wird ab der Mitte.');
  });

  it('streicht leere Einleitungen, behält aber den Inhalt des Satzes (A-179)', () => {
    expect(menschlich('Sie haben recht, das ist ein wichtiger Punkt, bei Schlüsseln nach Code zählt der Code.', 0)).toBe(
      'Bei Schlüsseln nach Code zählt der Code.',
    );
    expect(menschlich('Das ist eine gute Frage, denn der Unterschied liegt im Verfahren.', 0)).toBe('Der Unterschied liegt im Verfahren.');
    expect(menschlich('Sie haben völlig recht! Gemessen wird ab der Schraubenmitte.', 0)).toBe('Gemessen wird ab der Schraubenmitte.');
    expect(menschlich('Sie haben eine interessante Frage, und der Schlüssel arbeitet per Funk.', 0)).toBe('Der Schlüssel arbeitet per Funk.');
    expect(menschlich('Sie haben genau richtig gefragt, der Zylinder ist vorrätig.', 0)).toBe('Der Zylinder ist vorrätig.');
    // „Das ist eine gute Wahl“ ist keine leere Einleitung.
    expect(menschlich('Das ist eine gute Wahl für die Haustür.', 0)).toBe('Das ist eine gute Wahl für die Haustür.');
  });

  it('wartet beim Schreiben auf das Satzende', () => {
    expect(bisSatzende('Ein Satz. Ein zweiter, noch nicht fer')).toBe('Ein Satz.');
    expect(bisSatzende('Noch nichts fertig')).toBe('');
    // Ein einfacher Zeilenumbruch kann mitten im Satz stehen; erst ein Absatz zählt als fertig (A-169).
    expect(bisSatzende('Zeile eins\nZeile zwei')).toBe('');
    expect(bisSatzende('Absatz eins\n\nAbsatz zwei')).toBe('Absatz eins\n\n');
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
    // Der Punkt mit Zahl bleibt ein eigener Satz (A-169); beide fallen weg.
    expect(a.entfernt).toHaveLength(2);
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
    // Gegenprüfung A-169: Zeilenumbruch mitten im Satz und Gedankenstrich hebeln die Prüfung nicht aus.
    for (const roh of ['Ich\nrufe Sie gern an, damit wir den Termin klären.', 'Ich - buche Ihnen gern einen Termin.', 'Wir sind Tag und\nNacht für Sie da.', 'Wir sind Tag – und Nacht für Sie da.', 'Der Versand dauert zwei\nWerktage.']) {
      expect(aufbereiten(roh, belege, { quellen: 1, fertig: true }).text, roh).toBe('');
    }
    // Listenpunkte mit Zahlen bleiben eigene Sätze und werden einzeln geprüft.
    const liste = 'Ihre Optionen:\n- Schlüssel 31/40 kostet 39,90 €\n- Zylinder 40 mm';
    expect(aufbereiten(liste, ['Schlüssel 31/40 kostet 39,90 €.', 'Zylinder 40 mm lang.'], { quellen: 2, fertig: true }).text).toBe(
      'Ihre Optionen: Schlüssel 31/40 kostet 39,90 €. Zylinder 40 mm.',
    );
    // Lauf 3: Die Quelle als Subjekt („[1] betont, dass …“) ist Gerede über die Quelle; der Satz davor bleibt.
    const subjekt = 'Eine Schließanlage lohnt sich bei gemeinsamen Türen. [1] zeigt an, dass das wichtig ist.\n\n[1] betont, dass Sie je Partei zählen. Fragen Sie uns gern.';
    expect(aufbereiten(subjekt, belege, { quellen: 1, fertig: true }).text).toBe(
      'Eine Schließanlage lohnt sich bei gemeinsamen Türen.\n\nFragen Sie uns gern.',
    );
  });
});

