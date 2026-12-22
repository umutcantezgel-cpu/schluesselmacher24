/* ==========================================================================
   Nachweis am Vorgang (E-07): Arten, Bezeichnungen und Meldungen

   Reine Daten für Vorgangsseite, Mails und Backend. Die Regeln dazu stehen in stand.ts; das Formular im Browser lädt
   nur diese Datei.
   ========================================================================== */

import type { NachweisStand, UploadRef, UploadSteckplatz } from '../types';

export const NACHWEIS_STAND_LABEL: Record<NachweisStand, string> = {
  fehlt: 'fehlt',
  'liegt-vor': 'liegt vor, bitte prüfen',
  geprueft: 'geprüft',
};

/**
 * Anfang der Systemnotiz, wenn sich der Stand außerhalb des Backend-Formulars ändert (Kunde lädt hoch, Team fordert per
 * Nachricht an). Daran erkennt payload/hooks/nachweis.ts ein Formular, das vorher geöffnet wurde.
 */
export const NACHWEIS_NOTIZ = 'Nachweis: ';

/** Was der Kunde nachreichen kann. */
export const NACHWEIS_ARTEN = ['fahrzeugschein', 'berechtigung', 'sicherungskarte'] as const;
export type NachweisArt = (typeof NACHWEIS_ARTEN)[number];

export interface NachweisArtDaten {
  /** Name für Kunde, Verlauf und Mail an das Team. */
  name: string;
  /** Kategorie und Steckplatz der Kundendatei; daraus folgen Prüfung und Löschfrist (kundendateien.ts). */
  kategorie: UploadRef['category'];
  steckplatz: UploadSteckplatz;
  /** So viele Dateien gehören mindestens dazu: Die Sicherungskarte hat zwei Seiten (REQ-18). */
  mindestens: 1 | 2;
}

export const NACHWEIS_ART_DATEN: Record<NachweisArt, NachweisArtDaten> = {
  fahrzeugschein: { name: 'Fahrzeugschein', kategorie: 'fahrzeugschein', steckplatz: 'fahrzeugschein', mindestens: 1 },
  berechtigung: { name: 'Berechtigungsnachweis', kategorie: 'dokument', steckplatz: 'ersatznachweis', mindestens: 1 },
  sicherungskarte: { name: 'Sicherungskarte', kategorie: 'sicherungskarte', steckplatz: 'sicherungskarte', mindestens: 2 },
};

/** Höchstens so viele Dateien je Absenden und insgesamt an einem Vorgang (technische Grenze gegen Missbrauch). */
export const NACHWEIS_DATEIEN_JE_VERSAND = 4;
export const DATEIEN_JE_VORGANG = 40;

export const NACHWEIS_MELDUNG = {
  zugang: 'Dieser Link ist ungültig oder nicht mehr aktuell. Bitte nutzen Sie den Link aus unserer letzten E-Mail.',
  geschlossen: 'Zu diesem Vorgang nehmen wir gerade keinen Nachweis an. Bitte laden Sie die Seite neu.',
  auswahl: 'Bitte wählen Sie zuerst eine Datei aus.',
  karte: 'Bitte laden Sie Vorder- und Rückseite Ihrer Sicherungskarte hoch.',
  zuViele: 'Zu diesem Vorgang liegen schon sehr viele Dateien vor. Bitte melden Sie sich bei uns, wir helfen Ihnen weiter.',
  dateien: 'Ihre Dateien konnten nicht übernommen werden. Bitte entfernen Sie sie und laden Sie sie noch einmal hoch.',
  ohneAblage: 'Hier können gerade keine Dateien angenommen werden. Bitte melden Sie sich über die Kontaktseite, wir helfen Ihnen weiter.',
  fehler: 'Der Nachweis konnte gerade nicht gespeichert werden. Bitte versuchen Sie es in einigen Minuten erneut.',
  gespeichert: 'Vielen Dank. Ihr Nachweis ist bei uns eingegangen. Wir prüfen ihn.',
} as const;
