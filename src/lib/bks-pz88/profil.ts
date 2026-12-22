import type { SystemProfil } from '@/lib/zylindersystem/typen';

/* ==========================================================================
   BKS PZ 88: Wortlaut und Kennungen (Paket B28-PZ88-01, verallgemeinert in B28-MAGTEC-01).

   Was BKS PZ 88 vom gemeinsamen Fachkern (`src/lib/zylindersystem`) unterscheidet und keine Zahl der
   Preisliste ist: Präfix der Variantenkennung, BKS-Servicetyp, Lieferumfang, Hinweis zur Nachbestellung,
   Name des Wegs mit gemeinsamem Schlüssel und die festgeschriebenen Positionen. Keine Preise. Die Kennung
   `bks-pz88-sperr` bleibt, damit alte Vorgänge und Warenkörbe ihre Position behalten.
   ========================================================================== */

export const PZ88_PROFIL: SystemProfil = {
  kennungPraefix: 'PZ88',
  typBezeichnung: 'BKS-Servicetyp',
  // Lieferumfang laut Preisliste. „Sperrschließung“ heißt nur das System mit Sicherungskarte (ABUS Magtec, REQ-22).
  ausfuehrung: 'Messing vernickelt, ohne Sicherungskarte',
  hinweisTitel: 'Lieferung ohne Sicherungskarte',
  // Briefing: Berechtigungsprüfung bei Nachbestellungen (R13). Keine weiteren Zusagen.
  nachbestellung:
    'Die Zylinder kommen ohne Sicherungskarte. Nachbestellungen von Schlüsseln bearbeiten wir nur nach Prüfung Ihrer Berechtigung.',
  gruppenWeg: 'Gleichschließung',
  gefahrenfunktionSatz:
    'Alle Doppelzylinder BKS PZ 88 haben eine Not- und Gefahrenfunktion: Sie lassen sich von außen auch dann aufschließen, wenn innen ein Schlüssel steckt.',
  positionArt: 'Schließzylinder BKS PZ 88 nach Maß',
  position: {
    einzel: {
      productId: 'bks-pz88-einzel',
      label: 'BKS PZ 88 Einzelschließung',
      konfigurator: '/bks-pz-88/einzelschliessung',
      kurz: 'Jeder Zylinder hat seine eigene Schließung.',
    },
    sperr: {
      productId: 'bks-pz88-sperr',
      label: 'BKS PZ 88 gleichschließend',
      konfigurator: '/bks-pz-88/gleichschliessend',
      kurz: 'Alle Zylinder schließen mit demselben Schlüssel, ohne Sicherungskarte.',
    },
  },
};
