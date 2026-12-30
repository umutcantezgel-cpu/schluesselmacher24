import { MAGTEC_PROFIL } from './profil';

/* ==========================================================================
   ABUS Magtec 1500 und 2500: Fachkern (Pakete B28-MAGTEC-01, A-202)

   Magtec rechnet, prüft und beschreibt mit dem gemeinsamen Fachkern der Zylindersysteme
   (`src/lib/zylindersystem/kern.ts`); die Unterschiede zu BKS PZ 88 stehen in den Daten
   (`content/abus-magtec.json`: zwei Modelle, Maßlisten 30 bis 70 mm, Grundpreise, Zuschlag je 5 mm, Preis je
   weiterem Schlüssel, Sicherungskarte) und im Profil (`profil.ts`).
   Diese Datei bindet nur Magtec-eigene Konstanten. Keine Preiszahl.
   ========================================================================== */

/** Festgeschriebene Position je Weg: Kennung, Bezeichnung, Konfigurator. */
export const MAGTEC_POSITION = MAGTEC_PROFIL.position;

/** Übersicht des Bereichs. */
export const MAGTEC_PFAD = '/abus-magtec';

/** Anfrage für alles, was der Konfigurator nicht führt: Sonderoberflächen, andere Bauformen, Nachbestellung. */
export const MAGTEC_SONDERANFRAGE = '/service-und-termin/anfrage?thema=gleichschliessende-zylinder&artikel=ABUS%20Magtec';
