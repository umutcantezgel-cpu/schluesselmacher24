/**
 * Federwerte und Takt des Motion-Pakets (M0, „Futuristic Precision“): schneller Antritt,
 * sauberes Einrasten, kein Gummi-Nachschwingen. Alle Werte gelten nur bei
 * `html[data-bewegung="an"]`; bei „ruhig“ springt jede Bewegung sofort ans Ziel.
 */
export const SM24_SPRINGS = {
  /** Schalter, Knöpfe, Einrasten wie ein Präzisionszylinder. */
  snappy: { type: 'spring', stiffness: 460, damping: 34, mass: 0.8 },
  /** Schubladen, Karten, `layoutId`-Wechsel. */
  glide: { type: 'spring', stiffness: 280, damping: 30, mass: 0.9 },
  /** Große Einflug-Elemente. */
  hero: { type: 'spring', stiffness: 190, damping: 26, mass: 1 },
  /** Magnetische Mikro-Reaktion am Zeiger. */
  magnetic: { type: 'spring', stiffness: 360, damping: 22, mass: 0.6 },
} as const;

/**
 * Überdämpfte Feder für Zahlen und Beträge: läuft ohne Überschwingen ans Ziel, damit ein
 * Preis nie kurz höher oder niedriger erscheint, als er ist (R9).
 */
export const SM24_ZAHL_FEDER = {
  stiffness: 120,
  damping: 26,
  mass: 1,
  restDelta: 0.001,
} as const;

/** Auslaufkurve wie `--kurve-enter` in globals.css. */
export const SM24_EASE = [0.16, 1, 0.3, 1] as const;

/** Takt der Staffelungen in Sekunden. */
export const SM24_CADENCE = {
  micro: 0.045,
  card: 0.075,
  section: 0.12,
} as const;
