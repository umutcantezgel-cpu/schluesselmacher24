import type { SystemProfil } from '@/lib/zylindersystem/typen';

/* ==========================================================================
   BKS PZ 88: Wortlaut und Kennungen (Paket B28-PZ88-01, verallgemeinert in B28-MAGTEC-01).

   Was BKS PZ 88 vom gemeinsamen Fachkern (`src/lib/zylindersystem`) unterscheidet und keine Zahl der
   Preisliste ist: Präfix der Variantenkennung, BKS-Servicetyp, Lieferumfang, Hinweis zur Nachbestellung,
   Name des Gruppenwegs und die festgeschriebenen Positionen. Keine Preise.
   ========================================================================== */

export const PZ88_PROFIL: SystemProfil = {
  kennungPraefix: 'PZ88',
  typBezeichnung: 'BKS-Servicetyp',
  // Lieferumfang laut Preisliste („Sperrschließung ohne Sicherungskarte, Ausführung Messing vernickelt“).
  ausfuehrung: 'Messing vernickelt, ohne Sicherungskarte',
  hinweisTitel: 'Lieferung ohne Sicherungskarte',
  // Briefing: Berechtigungsprüfung bei Nachbestellungen (R13). Keine weiteren Zusagen.
  nachbestellung:
    'Die Zylinder kommen ohne Sicherungskarte. Nachbestellungen von Schlüsseln bearbeiten wir nur nach Prüfung Ihrer Berechtigung.',
  gruppenWeg: 'Sperrschließung',
  gefahrenfunktionSatz:
    'Gefahrenfunktion heißt: Der Zylinder lässt sich mit dem Schlüssel bedienen, auch wenn auf der anderen Seite ein Schlüssel steckt.',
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
      label: 'BKS PZ 88 Sperrschließung',
      konfigurator: '/bks-pz-88/sperrschliessung',
      kurz: 'Alle Zylinder einer Gruppe schließen mit demselben Schlüssel.',
    },
  },
};
