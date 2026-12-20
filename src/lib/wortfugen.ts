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
  'schließung',
  'schließend',
  'schlösser',
  'schlüssel',
  'zylinder',
  'beschläge',
  'tresore',
  'anlagen',
  'anlage',
  'technik',
  'garnituren',
  'gehäuse',
  'lösungen',
  // Bezeichnungen in Eigenschaften-Tabellen („Verschluss·sicherheit“, „Angriffs·widerstand“, „Gefahren·funktion“)
  'sicherheit',
  'widerstand',
  'funktion',
  // Kacheltitel der Startseite am Telefon: „Schließ·anlage“, „Gleich·schließende“; Adjektive auf -nische sind keine
  // Komposita, laufen aber in 101 px schmalen Kacheln über den Rand („Elektro·nische“, „Mecha·nische“).
  'nische',
  // Antwortknöpfe im Werkstatt-Rätsel (A-190): „Schlüssel·rohling“ passt sonst nicht in ein Drittel des Bretts.
  'rohling',
];

const MUSTER = new RegExp(`(?<=\\p{L}{4})(${GRUNDWOERTER.join('|')})`, 'gu');

export const WEICHER_TRENNSTRICH = '\u00ad';

/** Feste Fugen für Wörter mit kurzem Vorderglied, die das Muster (mindestens vier Buchstaben davor) nicht erfasst. */
const FESTE_FUGEN = new Map([['einschicken', 3]]);

/**
 * Setzt weiche Trennstriche vor bekannte Grundwörter langer Komposita. `abLaenge` beschränkt das auf Wörter, die
 * mindestens so lang sind (Seitentitel: nur Wörter, die am Telefon nicht in eine Zeile passen).
 */
export function mitWortfugen(text: string, abLaenge = 0): string {
  return text.replace(/\p{L}+/gu, (wort) => {
    if (wort.length < abLaenge) return wort;
    const fuge = FESTE_FUGEN.get(wort.toLowerCase());
    if (fuge) return wort.slice(0, fuge) + WEICHER_TRENNSTRICH + wort.slice(fuge);
    return wort.replace(MUSTER, `${WEICHER_TRENNSTRICH}$1`);
  });
}

/**
 * Normbezeichnung mit Nummer: „DIN EN 13637“, „DIN 18257“, „EN 1125“, „DIN EN ISO 9001“, „DIN EN ISO/IEC 27001“,
 * „VdS 2156“, „ASR A2.3“.
 */
const NORM = /\b(?:DIN|EN|ISO|IEC|VdS|ASR)(?:\/IEC)?(?:\s+(?:EN|ISO|IEC)(?:\/IEC)?)*\s+[A-Z]?\d[\d.:-]*/g;

/**
 * Hält Normbezeichnungen mit geschützten Leerzeichen zusammen, damit eine Zeile nicht „… nach DIN“ endet und die
 * nächste mit „EN 13637“ beginnt (A-177). Nur für die Anzeige; Sprungmarken bilden sich weiter aus dem Rohtext.
 */
export function normenZusammen(text: string): string {
  return text.replace(NORM, (norm) => norm.replace(/\s+/g, '\u00a0'));
}

/**
 * Typenbezeichnung aus Großbuchstaben und Nummer in Produktnamen: „WS 22“, „PZ 66“, „ABUS 65“. Die Grenzen zählen
 * Umlaute als Buchstaben, damit „WÄCHTER 22“ nicht als „CHTER 22“ gilt.
 */
const TYP = /(?<![\p{L}\p{N}])(\p{Lu}{2,5})\s+(\d[\d/.-]*)(?![\p{L}\p{N}])/gu;

/**
 * Hält die Nummer an ihrem Typkürzel, damit ein Produkttitel nicht „WinSafe WS“ / „22 Fenstersicherung“ bricht, und
 * Normen ganz zusammen („nach DIN EN 1125“, A-177).
 */
export function typenZusammen(text: string): string {
  return normenZusammen(text).replace(TYP, '$1\u00a0$2');
}

/**
 * Hält Marken- und Modellnamen mit Bindestrich in Überschriften zusammen („Mercedes-Benz“, „A-Klasse“, „T-Roc“):
 * Ein unsichtbarer Wortverbinder (U+2060) nach dem Bindestrich verhindert den Umbruch dort (A-177). Nur für die
 * Anzeige; Strukturdaten und Metadaten nehmen den Rohnamen.
 */
export function namenZusammen(name: string): string {
  return name.replaceAll('-', '-\u2060');
}
