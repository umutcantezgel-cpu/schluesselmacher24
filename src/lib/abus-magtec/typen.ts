/* ==========================================================================
   ABUS Magtec.1500 (Paket B28-MAGTEC-01): Typen der Daten.

   Die Daten kommen aus `content/abus-magtec.json` über die Datenschicht (`getAbusMagtec`). Alle Preise
   und Maße darin sind Werte der Inhaberin aus ihrem Briefing vom 28.11.2026 (G9); hier steht keine Zahl.
   Bestellung, Aufstellung und Prüfung teilt Magtec mit BKS PZ 88 (`src/lib/zylindersystem`).
   ========================================================================== */

import type { SystemAusfuehrung, SystemHinweise, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';

/** Eine Ausführung des Preisrasters; ohne Herstellertyp, darum mit Kürzel für die Kennung. */
export interface MagtecAusfuehrung extends SystemAusfuehrung {
  kuerzel: string;
  beschreibung: string;
}

/** Hinweise des Briefings, wortgleich angezeigt. */
export interface MagtecHinweise extends SystemHinweise {
  gefahrenfunktion: string;
  sondermasse: string;
  gruppe: string;
  nachbestellung: string;
  /** Modularer Aufbau mit Stahlsteg: Ziehschutz im Zylinder selbst (REQ-25). */
  stahlsteg: string;
  /** Umbau nach falschem Messen (REQ-25); steht auch im Profil als `umbauHinweis`. */
  umbau: string;
}

/** Alles, was das Briefing zu ABUS Magtec.1500 festlegt, samt Profil. */
export interface AbusMagtecDaten extends ZylinderSystemDaten {
  /** Abgrenzung zu elektronischen Systemen. */
  abgrenzung: string;
  /** Anpassbare Länge (modularer Aufbau). */
  laenge: string;
  /** Schalter der Inhaberin: erst mit `true` bestellbar, sonst nur als Anfrage. */
  preiseBestaetigt: boolean;
  /** Einzelschlüssel bei späterer berechtigter Nachbestellung (nur als Anfrage, nicht im Konfigurator). */
  nachbestellungSchluesselCents: number;
  ausfuehrungen: MagtecAusfuehrung[];
  hinweise: MagtecHinweise;
}
