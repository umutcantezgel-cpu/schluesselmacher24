/*
 * Panikfunktionen für den Artikel „Panikschloss auf Anfrage“ (REQ-52), in der Reihenfolge des Fachberaters. E, B, C und D
 * sagen dasselbe wie der Lexikoneintrag „Panikfunktion“. Name und zweiter Satz zu C stammen aus der Besprechung vom
 * 21.12.2026, der erste (Drücker nur in der Schlüsselstellung) von der BKS-Produktseite
 * https://www.bks.de/de-de/produkte/schloesser/panikschloss, gelesen am 21.12.2026.
 * Reine Daten, im Browser und auf dem Server nutzbar.
 */

/** Slug des Artikels, dessen Seite die Auswahl zeigt. */
export const PANIKSCHLOSS_SLUG = 'panikschloss-auf-anfrage';

export interface Panikfunktion {
  id: 'e' | 'b' | 'd' | 'c' | 'unklar';
  /** Titel der Auswahl. */
  titel: string;
  /** Verhalten von außen für Laien, höchstens zwei kurze Sätze. */
  satz: string;
  /** Wortlaut in der Anfrage; nur Zeichen, die `vorbelegungAusAdresse` stehen lässt. */
  anfrage: string;
}

export const PANIKFUNKTIONEN: readonly Panikfunktion[] = [
  {
    id: 'e',
    titel: 'E: Wechselfunktion',
    satz: 'Außen sitzt ein fester Knauf oder Griff, von außen öffnet die Tür nur mit dem Schlüssel.',
    anfrage: 'Panikfunktion E Wechselfunktion',
  },
  {
    id: 'b',
    titel: 'B: Umschaltfunktion',
    satz: 'Mit dem Schlüssel schalten Sie den Drücker außen frei oder sperren ihn, und das bleibt bis zum nächsten Umschalten so.',
    anfrage: 'Panikfunktion B Umschaltfunktion',
  },
  {
    id: 'd',
    titel: 'D: Durchgangsfunktion',
    satz: 'Nach dem Aufschließen oder dem Öffnen von innen ist der Drücker außen frei, bis Sie die Tür wieder abschließen.',
    anfrage: 'Panikfunktion D Durchgangsfunktion',
  },
  {
    id: 'c',
    titel: 'C: Schließzwang',
    satz: 'Der Drücker außen öffnet nur, solange Sie den Schlüssel gedreht halten. Sehr selten verwendet, die Tür wird zwangsläufig geschlossen.',
    anfrage: 'Panikfunktion C Schließzwang',
  },
  {
    id: 'unklar',
    titel: 'Weiß ich nicht',
    satz: 'Beschreiben Sie in der Anfrage kurz Ihre Tür, dann klären wir die passende Funktion mit Ihnen.',
    anfrage: 'Panikfunktion noch unklar',
  },
];

/** Artikelname mit der gewählten Funktion, wie er in der Anfrage und im Vorgang steht. */
export function panikschlossAnfrage(artikel: string, id: Panikfunktion['id']): string {
  const funktion = PANIKFUNKTIONEN.find((f) => f.id === id);
  return funktion ? `${artikel} - ${funktion.anfrage}` : artikel;
}
