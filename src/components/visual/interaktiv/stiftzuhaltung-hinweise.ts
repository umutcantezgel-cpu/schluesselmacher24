import type { Hinweispunkt } from './hinweispunkte-geometrie';

/**
 * Hinweise am Schnitt durch den Profilzylinder (Zeichnung `stiftzuhaltung` im Zustand „passt“,
 * viewBox 480 × 270). Die Lagen sind die Mitten der Bauteile in Prozent des Rahmens, aus den
 * Koordinaten der Zeichnung abgeleitet: Gehäuse 415/75, Feder 200/60, Gehäusestift 290/96,
 * Trennlinie 142/118, Kern 320/128, Kernstift 380/140, Schlüsselkanal 300/193.
 * Allgemeines Fachwissen über Stiftzylinder, ohne Zahlen und Maße.
 */
export const STIFTZUHALTUNG_HINWEISE: Hinweispunkt[] = [
  {
    id: 'gehaeuse',
    x: 86.5,
    y: 27.8,
    titel: 'Gehäuse',
    text: 'Das feste Gehäuse umschließt den drehbaren Kern und nimmt die Gehäusestifte auf.',
  },
  {
    id: 'feder',
    x: 41.7,
    y: 22.2,
    titel: 'Feder',
    text: 'Sie drückt die Stifte nach unten und bringt sie zurück, sobald der Schlüssel abgezogen ist.',
  },
  {
    id: 'gehaeusestift',
    x: 60.4,
    y: 35.6,
    titel: 'Gehäusestift',
    text: 'Er liegt im Gehäuse über dem Kern und drückt von oben auf den Kernstift.',
  },
  {
    id: 'trennlinie',
    x: 29.6,
    y: 43.7,
    titel: 'Trennlinie',
    text: 'Hier trennen sich Gehäuse und Kern. Liegen alle Fugen auf dieser Linie, kann sich der Kern drehen.',
  },
  {
    id: 'kern',
    x: 66.7,
    y: 47.4,
    titel: 'Kern',
    text: 'Der Kern ist der drehbare Teil, in dem Kernstifte und Schlüsselkanal liegen.',
  },
  {
    id: 'kernstift',
    x: 79.2,
    y: 51.9,
    titel: 'Kernstift',
    text: 'Er liegt im Kern. Der Bart des Schlüssels bestimmt, wie weit er angehoben wird.',
  },
  {
    id: 'schluesselkanal',
    x: 62.5,
    y: 71.5,
    titel: 'Schlüsselkanal',
    text: 'Der Kanal im Kern nimmt den Schlüssel auf. Der Bart hebt die Stifte auf die richtige Höhe.',
  },
];
