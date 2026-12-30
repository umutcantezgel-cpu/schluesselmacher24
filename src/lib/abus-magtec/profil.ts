import type { SystemProfil } from '@/lib/zylindersystem/typen';

/* ==========================================================================
   ABUS Magtec: Wortlaut und Kennungen (Paket B28-MAGTEC-01).

   Was Magtec vom gemeinsamen Fachkern unterscheidet und keine Zahl der Vorgabe ist. Das Modell (1500, 2500) setzt
   `fuerModell` in die Bezeichnungen ein. ABUS wird nur
   sachlich genannt (R12). Der Wortlaut nennt nur, was im Briefing steht: Sicherungskarte je Schließung
   oder Gruppe, Befestigungsschraube je Zylinder, Nachbestellung nur nach Prüfung der Berechtigung (R13).
   Hinweise mit Zahlen und zum Umbau hängt das Laden an (`laden.ts`). Die Kennung `abus-magtec-gleich` bleibt,
   damit alte Vorgänge und Warenkörbe ihre Position behalten.
   ========================================================================== */

export const MAGTEC_PROFIL: SystemProfil = {
  kennungPraefix: 'MAGTEC',
  ausfuehrung: 'mechanisch, mit einer Sicherungskarte je eigenständiger Schließung oder Gruppe und einer passenden Befestigungsschraube je Zylinder',
  hinweisTitel: 'Sicherungskarte und Nachbestellung',
  nachbestellung:
    'Je eigenständiger Schließung oder Gruppe liegt eine Sicherungskarte bei. Nachbestellungen zu einer vorhandenen Karte nehmen wir zunächst als Anfrage auf und bearbeiten sie nur nach Prüfung Ihrer Berechtigung.',
  gruppenWeg: 'Sperrschließung',
  karteHinweis:
    'Zum Lieferumfang gehört eine Sicherungskarte. Sie gilt für die ganze Schließung, nicht für jeden Zylinder einzeln.',
  gefahrenfunktionSatz:
    'Not- und Gefahrenfunktion heißt: Der Zylinder lässt sich mit dem Schlüssel bedienen, auch wenn auf der anderen Seite ein Schlüssel steckt.',
  positionArt: 'Schließzylinder ABUS Magtec nach Maß',
  position: {
    einzel: {
      productId: 'abus-magtec-einzel',
      label: 'ABUS Magtec Einzelschließung',
      konfigurator: '/abus-magtec/einzelschliessung',
      kurz: 'Jeder Zylinder hat seine eigene Schließung.',
    },
    sperr: {
      productId: 'abus-magtec-gleich',
      label: 'ABUS Magtec Sperrschließung',
      konfigurator: '/abus-magtec/sperrschliessung',
      kurz: 'Alle Zylinder schließen mit demselben Schlüssel, mit Sicherungskarte.',
    },
  },
};
