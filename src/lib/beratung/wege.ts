/*
 * Beratungswege (REQ-45): eine Quelle für die Seite /beratung und den Konfigurator für Schließanlagen, damit
 * beide denselben Wortlaut zeigen. Kein Betrag: Den Preis des ausführlichen Gesprächs legt der Inhaber fest (G9).
 */

export type Beratungsweg = 'werkstatt' | 'vor-ort' | 'telefon' | 'ausfuehrlich' | 'schriftlich';

export const BERATUNGSWEGE: ReadonlyArray<{ wert: Beratungsweg; titel: string; text?: string }> = [
  {
    wert: 'werkstatt',
    titel: 'Beratungstermin bei uns in der Hauptstelle',
    text: 'In Wetzlar, nur nach Terminvereinbarung.',
  },
  {
    wert: 'vor-ort',
    titel: 'Beratungstermin vor Ort bei Ihnen',
    text: 'Wir sehen uns Türen und Zylinder an. Weiter entfernte Objekte auf Anfrage.',
  },
  {
    wert: 'telefon',
    titel: 'Telefonische Beratung zu den Systemen',
    text: 'Nur ein allgemeiner Überblick über die Systeme, keine ausführliche Planung.',
  },
  {
    wert: 'ausfuehrlich',
    titel: 'Ausführliches Beratungsgespräch, kostenpflichtig',
    text: 'Preis auf Anfrage. Wir nennen ihn, bevor Sie etwas vereinbaren.',
  },
  { wert: 'schriftlich', titel: 'Zunächst nur schriftlich' },
];

/** Link zur Anfahrt, Adresse aus `kartenLink()`. Google bekommt erst mit dem Klick eine Verbindung. */
export const KARTEN_LINK_TEXT = 'Anfahrt in Google Maps öffnen';
export const KARTEN_LINK_HINWEIS = 'Dabei verlassen Sie unsere Seite. Es gelten die Datenschutzhinweise von Google.';
