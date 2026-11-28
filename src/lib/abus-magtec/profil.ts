import type { SystemProfil } from '@/lib/zylindersystem/typen';

/* ==========================================================================
   ABUS Magtec.1500: Wortlaut und Kennungen (Paket B28-MAGTEC-01).

   Was Magtec vom gemeinsamen Fachkern unterscheidet und keine Zahl des Briefings ist. ABUS wird nur
   sachlich genannt (R12). Der Wortlaut nennt nur, was im Briefing steht: Sicherungskarte je Schließung
   oder Gruppe, Befestigungsschraube je Zylinder, Nachbestellung nur nach Prüfung der Berechtigung (R13).
   ========================================================================== */

export const MAGTEC_PROFIL: SystemProfil = {
  kennungPraefix: 'MAGTEC',
  ausfuehrung: 'mechanisch, mit einer Sicherungskarte je eigenständiger Schließung oder Gruppe und einer passenden Befestigungsschraube je Zylinder',
  hinweisTitel: 'Sicherungskarte und Nachbestellung',
  nachbestellung:
    'Je eigenständiger Schließung oder Gruppe liegt eine Sicherungskarte bei. Nachbestellungen zu einer vorhandenen Karte nehmen wir zunächst als Anfrage auf und bearbeiten sie nur nach Prüfung Ihrer Berechtigung.',
  gruppenWeg: 'Gleichschließend',
  gefahrenfunktionSatz:
    'Not- und Gefahrenfunktion heißt: Der Zylinder lässt sich mit dem Schlüssel bedienen, auch wenn auf der anderen Seite ein Schlüssel steckt.',
  positionArt: 'Schließzylinder ABUS Magtec.1500 nach Maß',
  position: {
    einzel: {
      productId: 'abus-magtec-einzel',
      label: 'ABUS Magtec.1500 Einzelschließung',
      konfigurator: '/abus-magtec/einzelschliessung',
      kurz: 'Jeder Zylinder hat seine eigene Schließung.',
    },
    sperr: {
      productId: 'abus-magtec-gleich',
      label: 'ABUS Magtec.1500 gleichschließend',
      konfigurator: '/abus-magtec/gleichschliessend',
      kurz: 'Alle Zylinder einer Gruppe schließen mit demselben Schlüssel.',
    },
  },
};
