/**
 * Etappen des Autoschlüssel-Weges aus Sicht der Kundschaft (A-025): dieselben fünf Namen wie
 * „So läuft Ihr Auftrag ab“ der Rubrik Autoschlüssel (etappen.test.ts). Der Assistent führt durch die
 * ersten drei bis zur kostenlosen Anfrage; verbindlicher Preis und Terminbuchung folgen getrennt (B28-AUTO-01).
 */
export const ETAPPEN = {
  fahrzeug: 'Fahrzeug wählen',
  fotos: 'Unterlagen hochladen',
  anfrage: 'Kostenlos anfragen',
  preis: 'Preis und Anzahlung',
  termin: 'Termin buchen',
} as const;
