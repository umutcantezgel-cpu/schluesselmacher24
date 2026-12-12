/*
 * Seiten, deren Überschrift, Unterzeile und Einleitung aus der Seitensammlung sichtbar erscheinen (A-141). Nur diese
 * Felder werden zu Karten des KI-Beraters, damit er nichts sagt, was die Seite nicht zeigt (R1). Der Test gleicht
 * die Liste mit dem Quelltext der Seiten ab. Die Partner-Seiten fehlen mit Absicht: Partnerinhalte gehören nicht
 * ins Wissen des Beraters.
 */
export type SeitenFeld = 'subline' | 'intro';

export interface SeiteMitEinleitung {
  /** Pfad ohne führenden Schrägstrich, wie in der Seitensammlung; '' ist die Startseite. */
  route: string;
  felder: readonly SeitenFeld[];
  /** Die Seite rendert über `LeistungsArtikel content={page}`, der Überschrift, Unterzeile und Einleitung zeigt. */
  vorlage?: true;
}

const VOLL: readonly SeitenFeld[] = ['subline', 'intro'];
const KURZ: readonly SeitenFeld[] = ['subline'];

export const SEITEN_MIT_EINLEITUNG: readonly SeiteMitEinleitung[] = [
  { route: '', felder: VOLL },
  { route: 'autoschluessel', felder: VOLL },
  ...['nachmachen', 'programmieren', 'kopieren', 'funkschluessel', 'smart-key', 'schluesselbart-fraesen', 'fahrzeugoeffnung'].map(
    (teil) => ({ route: `autoschluessel/${teil}`, felder: VOLL, vorlage: true as const }),
  ),
  { route: 'autoschluessel/marken', felder: VOLL },
  { route: 'autoschluessel/anfrage', felder: KURZ },
  { route: 'schluessel-nach-vorlage', felder: VOLL },
  { route: 'schluessel-nach-vorlage/anfrage', felder: KURZ },
  { route: 'schluessel-nach-code', felder: VOLL },
  { route: 'schluessel-einschicken', felder: VOLL },
  { route: 'gleichschliessende-zylinder', felder: VOLL },
  { route: 'gleichschliessende-zylinder/konfigurator', felder: KURZ },
  { route: 'schliessanlagen', felder: VOLL },
  { route: 'schliessanlagen/konfigurator', felder: KURZ },
  { route: 'elektronische-zutrittsloesungen', felder: VOLL },
  { route: 'elektronische-zutrittsloesungen/konfigurator', felder: KURZ },
  { route: 'tuer-und-schliesstechnik', felder: KURZ },
  { route: 'sicherheitstechnik', felder: VOLL },
  { route: 'sicherheitstechnik/sicherheitscheck', felder: KURZ },
  { route: 'service-und-termin', felder: VOLL },
];
