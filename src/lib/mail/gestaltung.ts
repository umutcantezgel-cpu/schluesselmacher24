/* ==========================================================================
   Farben, Schrift und Regeln der Mails (DESIGN.md): Markenblau und Weiß, Tiefe
   aus Flächenstufen und Haarlinien. Alles Nötige steht inline an den Tabellen;
   die Regeln im Kopf der Mail sind nur Zugabe für Programme, die sie lesen:
   gestapelte Angaben am Telefon, mehr Rand am großen Bildschirm, dunkle
   Farben. Keine Schrift und kein Bild aus dem Netz.
   ========================================================================== */

export const FARBE = {
  grund: '#F4F6F8',
  blatt: '#FFFFFF',
  band: '#123780',
  aufBand: '#FFFFFF',
  leiseAufBand: '#C9D8FB',
  /* die „24“ der Wortmarke: hell auf dem Band, Grafikfarbe des Markenblaus auf Weiß */
  markeAufBand: '#9DBBFF',
  marke: '#2E62C9',
  haarlinie: '#E3E5E9',
  text: '#192133',
  leise: '#4F5A6D',
  hinweis: '#EBF2FE',
  knopf: '#123780',
  aufKnopf: '#FFFFFF',
} as const;

/** Farben für ein dunkles Mailprogramm, gleiche Rollen wie oben. */
export const DUNKEL: Record<keyof typeof FARBE, string> = {
  grund: '#0E1422',
  blatt: '#1A2338',
  band: '#2455BE',
  aufBand: '#FFFFFF',
  leiseAufBand: '#DCE6FF',
  markeAufBand: '#C9D8FB',
  marke: '#9DBBFF',
  haarlinie: '#3B4660',
  text: '#EEF1F6',
  leise: '#B6BFD0',
  hinweis: '#24314F',
  knopf: '#A9C2F8',
  aufKnopf: '#14203A',
};

/** IBM Plex nur, wo sie installiert ist; sonst die Schrift des Geräts. */
export const SCHRIFT = "'IBM Plex Sans', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const MONO = "'IBM Plex Mono', ui-monospace, Menlo, Consolas, 'Liberation Mono', monospace";

/** Klassen der dunklen Fassung: Name im HTML, Rolle der Farbe, Eigenschaft. */
const DUNKLE_KLASSEN: Array<[klasse: string, rolle: keyof typeof FARBE, eigenschaft: string]> = [
  ['grund', 'grund', 'background-color'],
  ['blatt', 'blatt', 'background-color'],
  ['blatt', 'haarlinie', 'border-color'],
  ['band', 'band', 'background-color'],
  ['leise-band', 'leiseAufBand', 'color'],
  ['marke-band', 'markeAufBand', 'color'],
  ['marke', 'marke', 'color'],
  ['text', 'text', 'color'],
  ['leise', 'leise', 'color'],
  ['linie', 'haarlinie', 'border-color'],
  ['hinweis', 'hinweis', 'background-color'],
  ['kante', 'marke', 'border-color'],
  ['knopf', 'knopf', 'background-color'],
  ['auf-knopf', 'aufKnopf', 'color'],
];

/**
 * Zwei getrennte Blöcke: Manche Programme verwerfen einen ganzen Block, wenn sie eine Abfrage darin nicht
 * kennen. So kostet die dunkle Fassung nie die Regeln für das Telefon.
 */
export const REGELN =
  '<style>'
  + 'a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}'
  + '@media (max-width:480px){.name,.wert{display:block!important;width:auto!important}'
  + '.name{padding:10px 0 0!important;border-bottom:0!important}.wert{padding:2px 0 10px!important}}'
  + '@media (min-width:600px){.aussen{padding:32px 16px!important}.rand{padding-left:32px!important;padding-right:32px!important}}'
  + '</style>'
  + '<style>@media (prefers-color-scheme:dark){'
  + DUNKLE_KLASSEN.map(([klasse, rolle, eigenschaft]) => `.${klasse}{${eigenschaft}:${DUNKEL[rolle]}!important}`).join('')
  + '}</style>';
