import type { SystemRegeln } from './typen';

/* ==========================================================================
   Zylindersysteme: Schlüsselregel (REQ-27).

   Gespeichert wird immer die Gesamtzahl der Schlüssel einer Schließung; der Kunde wählt die zusätzlichen, ab 0.
   Enthaltene Schlüssel und Grenzen gelten je Zylinder, auch wenn mehrere Zylinder eine Schließung teilen: bei ABUS
   Magtec seit jeher, bei BKS PZ 88 seit der Entscheidung E-01 vom 22.12.2026. Alle Zahlen kommen aus den Regeln. Rein, ohne React und ohne Server.
   ========================================================================== */

/** Enthaltene Schlüssel und erlaubter Bereich einer Schließung mit so vielen Zylindern. */
export function schluesselRahmen(regeln: SystemRegeln, zylinderJeSchliessung = 1): { inklusive: number; min: number; max: number } {
  const f = Number.isFinite(zylinderJeSchliessung) && zylinderJeSchliessung > 1 ? Math.floor(zylinderJeSchliessung) : 1;
  return { inklusive: regeln.schluesselInklusive * f, min: regeln.schluesselMin * f, max: regeln.schluesselMax * f };
}

/** Problem einer Schlüsselzahl oder `null`. */
export function schluesselProblem(anzahl: number, regeln: SystemRegeln, zylinderJeSchliessung = 1): string | null {
  const { min, max } = schluesselRahmen(regeln, zylinderJeSchliessung);
  return Number.isInteger(anzahl) && anzahl >= min && anzahl <= max ? null : `Bitte wählen Sie zwischen ${min} und ${max} Schlüssel.`;
}

/** Schlüssel, mit denen eine neue Schließung beginnt: die enthaltenen. */
export function startSchluessel(regeln: SystemRegeln, zylinderJeSchliessung = 1): number {
  const { inklusive, min, max } = schluesselRahmen(regeln, zylinderJeSchliessung);
  return Math.min(max, Math.max(min, inklusive));
}

/** Zusätzliche Schlüssel einer Schließung über die enthaltenen hinaus (0 ist möglich, REQ-27). */
export function zusatzSchluessel(regeln: SystemRegeln, schluessel: number, zylinderJeSchliessung = 1): number {
  return Math.max(0, schluessel - schluesselRahmen(regeln, zylinderJeSchliessung).inklusive);
}

/** Gesamtzahl der Schlüssel (so gespeichert) aus der Zahl der zusätzlichen. */
export function mitZusatz(regeln: SystemRegeln, zusatz: number, zylinderJeSchliessung = 1): number {
  const { inklusive, min, max } = schluesselRahmen(regeln, zylinderJeSchliessung);
  return Math.min(max, Math.max(min, inklusive + Math.max(0, zusatz)));
}

/** Schlüssel einer Gruppe, nachdem sich ihre Zylinderzahl geändert hat: Die zusätzlichen bleiben, die enthaltenen folgen. */
export function schluesselNachZylinderwechsel(regeln: SystemRegeln, schluessel: number, vorher: number, nachher: number): number {
  const alt = schluesselRahmen(regeln, vorher);
  const neu = schluesselRahmen(regeln, nachher);
  return Math.min(neu.max, Math.max(neu.min, schluessel + neu.inklusive - alt.inklusive));
}

/** Schlüssel einer Schließung (Einzel: je Zylinder, mal Stückzahl; Gruppe: einmal je Gruppe). */
export interface SystemSchluessel {
  /** Gewählte Schlüssel je Schließung. */
  jeSchliessung: number;
  /** Anzahl der Schließungen: Einzel = Stückzahl des Zylinders, Gruppe = 1. */
  schliessungen: number;
  gesamt: number;
  enthalten: number;
  zusaetzlich: number;
  /** Preis je zusätzlichem Schlüssel. */
  stueckCents: number;
  zusaetzlichCents: number;
}

/** Schlüssel einer oder mehrerer gleicher Schließungen mit je so vielen Zylindern. */
export function schluesselRechnung(jeSchliessung: number, schliessungen: number, regeln: SystemRegeln, zylinderJeSchliessung = 1): SystemSchluessel {
  const je = Number.isFinite(jeSchliessung) ? Math.max(0, Math.floor(jeSchliessung)) : 0;
  const n = Number.isFinite(schliessungen) ? Math.max(0, Math.floor(schliessungen)) : 0;
  const { inklusive } = schluesselRahmen(regeln, zylinderJeSchliessung);
  const enthalten = Math.min(je, inklusive) * n;
  const zusaetzlich = Math.max(0, je - inklusive) * n;
  return {
    jeSchliessung: je,
    schliessungen: n,
    gesamt: je * n,
    enthalten,
    zusaetzlich,
    stueckCents: regeln.schluesselCents,
    zusaetzlichCents: zusaetzlich * regeln.schluesselCents,
  };
}
