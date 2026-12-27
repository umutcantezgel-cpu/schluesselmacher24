/* Eigene Datei, damit der Film (`auto-film.tsx`) die Namen nutzt, ohne die Zeichnung in den Browser zu laden. */

export interface AufbauTeil {
  nr: 1 | 2 | 3 | 4 | 5;
  name: string;
}

/** Reihenfolge der Positionsnummern: vom Bart (Mechanik) zur Hülle. */
export const AUFBAU_TEILE: readonly AufbauTeil[] = [
  { nr: 1, name: 'Schlüsselbart' },
  { nr: 2, name: 'Transponder' },
  { nr: 3, name: 'Platine mit Sender' },
  { nr: 4, name: 'Batterie' },
  { nr: 5, name: 'Gehäuse und Tasten' },
];
