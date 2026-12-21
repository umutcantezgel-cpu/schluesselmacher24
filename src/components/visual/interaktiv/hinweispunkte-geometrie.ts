import type { CSSProperties } from 'react';

/**
 * Geometrie der Hinweispunkte über einer Zeichnung (reine Funktionen, ohne React).
 *
 * Alle Lagen sind Prozentwerte des Rahmens (Seitenverhältnis 16:9). Der Rahmen hat dieselbe
 * Form wie die Zeichnung, deshalb stimmen Prozentwerte und viewBox-Einheiten überein.
 */

/** Ein Punkt auf der Zeichnung mit Titel und einem Satz (ohne Zahlen, keine Maße). */
export interface Hinweispunkt {
  id: string;
  /** Waagerecht in Prozent der Rahmenbreite. */
  x: number;
  /** Senkrecht in Prozent der Rahmenhöhe. */
  y: number;
  titel: string;
  text: string;
}

export type KartenSeite = 'rechts' | 'links';
export type KartenLage = 'oben' | 'unten';

/** Die Beschriftung sitzt in einem Feld von 40 % Breite, am Rand 4 % (links) bzw. 56 % (rechts). */
export const KARTE = { breite: 40, randLinks: 4, randRechts: 56, randSenkrecht: 6 } as const;

/** Maßstab der Linienkoordinaten: 1600 × 900 Einheiten decken den Rahmen; so bleibt der Punkteabstand gleich. */
export const LINIEN_FELD = { breite: 1600, hoehe: 900 } as const;

/** Klick auf einen Punkt: er öffnet sich, oder er schließt sich, wenn er schon offen ist. */
export function umschalten(offen: string | null, id: string): string | null {
  return offen === id ? null : id;
}

/** Punkte links der Mitte bekommen die Beschriftung rechts, sonst links. */
export function kartenSeite(x: number): KartenSeite {
  return x < 50 ? 'rechts' : 'links';
}

/** Punkte in der oberen Hälfte bekommen die Beschriftung unten, sonst oben. */
export function kartenLage(y: number): KartenLage {
  return y < 50 ? 'unten' : 'oben';
}

/** Ort der Beschriftungskarte als CSS-Angaben (Prozent). */
export function kartenStil(seite: KartenSeite, lage: KartenLage): CSSProperties {
  const links = seite === 'rechts' ? KARTE.randRechts : KARTE.randLinks;
  const senkrecht = lage === 'unten' ? { bottom: `${KARTE.randSenkrecht}%` } : { top: `${KARTE.randSenkrecht}%` };
  return { left: `${links}%`, width: `${KARTE.breite}%`, ...senkrecht };
}

/**
 * Ende der gepunkteten Linie an der Kartenkante, in Prozent des Rahmens. Die Linie führt von
 * der Kartenkante zum Punkt; die Höhe liegt nahe dem Kartenkopf oder -fuß.
 */
export function linienEnde(seite: KartenSeite, lage: KartenLage): { x: number; y: number } {
  const x = seite === 'rechts' ? KARTE.randRechts : KARTE.randLinks + KARTE.breite;
  const y = lage === 'oben' ? 16 : 84;
  return { x, y };
}
