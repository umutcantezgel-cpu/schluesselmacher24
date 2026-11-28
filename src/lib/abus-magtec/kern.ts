import { GRUPPEN_SCHLUESSEL_JE_ZYLINDER_MAX } from '@/lib/zylindersystem/bestellung-schema';

import { MAGTEC_PROFIL } from './profil';

/* ==========================================================================
   ABUS Magtec.1500: Fachkern (Paket B28-MAGTEC-01)

   Magtec rechnet, prüft und beschreibt mit dem gemeinsamen Fachkern der Zylindersysteme
   (`src/lib/zylindersystem/kern.ts`); die Unterschiede zu BKS PZ 88 stehen in den Daten
   (`content/abus-magtec.json`: Maßlisten 30 bis 70 mm, Grundpreise, Zuschlag je 5 mm, drei Schlüssel je
   Zylinder auch in der Gruppe, Preis je weiterem Schlüssel, Sicherungskarte) und im Profil (`profil.ts`).
   Diese Datei bindet nur Magtec-eigene Konstanten. Keine Preiszahl.
   ========================================================================== */

/** Festgeschriebene Position je Weg: Kennung, Bezeichnung, Konfigurator. */
export const MAGTEC_POSITION = MAGTEC_PROFIL.position;

/** Übersicht des Bereichs. */
export const MAGTEC_PFAD = '/abus-magtec';

/** Formgrenze der Gruppenschlüssel in Kasse und Anfrage (Schlüssel je Zylinder). */
export const MAGTEC_GRUPPEN_SCHLUESSEL_MAX = GRUPPEN_SCHLUESSEL_JE_ZYLINDER_MAX;

/** Anfrage für alles außerhalb des Preisrasters: Sondermaße, Freilauf, Sonderoberflächen, Nachbestellung. */
export const MAGTEC_SONDERANFRAGE = '/service-und-termin/anfrage?thema=gleichschliessende-zylinder&artikel=ABUS%20Magtec.1500';
