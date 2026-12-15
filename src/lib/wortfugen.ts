/*
 * Weiche Trennstellen an der Wortfuge für schmale Kacheltitel (A-177).
 *
 * Die automatische Trennung des Browsers nimmt in einer 122 px schmalen Kachel die letzte Silbe, die noch passt
 * („Mehrfachverrie-gelungen“, „Fenstersi-cherungen“). Enthält ein Wort einen weichen Trennstrich (U+00AD), trennt der
 * Browser nur noch dort (CSS Text 3, `hyphens: auto`). Deshalb setzen wir ihn vor bekannte Grundwörter, sobald davor
 * mindestens vier Buchstaben stehen: „Mehrfach·verriegelungen“, „Fenster·sicherungen“, „Sperr·schließungen“.
 * Wörter ohne bekanntes Grundwort trennt der Browser weiter selbst. Sichtbar ist der Strich nur am Zeilenende.
 */

const GRUNDWOERTER = [
  'verriegelungen',
  'sicherungen',
  'schließungen',
  'schlösser',
  'schlüssel',
  'zylinder',
  'beschläge',
  'tresore',
  'anlagen',
  'technik',
  'garnituren',
  'gehäuse',
  'lösungen',
];

const MUSTER = new RegExp(`(?<=\\p{L}{4})(${GRUNDWOERTER.join('|')})`, 'gu');

export const WEICHER_TRENNSTRICH = '\u00ad';

/**
 * Setzt weiche Trennstriche vor bekannte Grundwörter langer Komposita. `abLaenge` beschränkt das auf Wörter, die
 * mindestens so lang sind (Seitentitel: nur Wörter, die am Telefon nicht in eine Zeile passen).
 */
export function mitWortfugen(text: string, abLaenge = 0): string {
  return text.replace(/\p{L}+/gu, (wort) =>
    wort.length >= abLaenge ? wort.replace(MUSTER, `${WEICHER_TRENNSTRICH}$1`) : wort,
  );
}
