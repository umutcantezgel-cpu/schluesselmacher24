import { kerben, positionen, r } from '@/components/visual/generators/grafik-basis';

/*
 * Geometrie der Fräs-Szene „Vom Auftrag zum Schlüssel“: Zeichenfläche, Schlüssel, Zahnkante, Fräser und
 * Kamerafahrten. Reine Daten und Rechnungen ohne React, gemeinsam für die Zeichnungen (Server) und die
 * Bühne (Client). Die Formen sind Zeichnung, keine Maße eines echten Schlüssels.
 */

/** Zeichenfläche 4:3 (K-008: Szenen mit Bemaßung). */
export const BREITE = 480;
export const HOEHE = 360;

export type Punkt = [number, number];

/** Kamera wie bei einer Fahrt über ein Foto: Blickpunkt (Anteil der Fläche) und Zoom, von → nach. */
export interface Kamera {
  von: readonly [number, number, number];
  nach: readonly [number, number, number];
}

/** Kreis als ein Pfad (zwei Bögen), damit er sich wie jede Linie zeichnen lässt. */
export function kreis(cx: number, cy: number, radius: number): string {
  return `M${r(cx - radius)} ${r(cy)}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0`;
}

/** Rechteck mit runden Ecken als ein Pfad. */
export function rechteck(x: number, y: number, b: number, h: number, ecke: number): string {
  const e = Math.min(ecke, b / 2, h / 2);
  return `M${x + e} ${y}H${x + b - e}A${e} ${e} 0 0 1 ${x + b} ${y + e}V${y + h - e}A${e} ${e} 0 0 1 ${x + b - e} ${y + h}`
    + `H${x + e}A${e} ${e} 0 0 1 ${x} ${y + h - e}V${y + e}A${e} ${e} 0 0 1 ${x + e} ${y}Z`;
}

/** Offener Linienzug durch die Punkte. */
export function linienzug(punkte: readonly Punkt[]): string {
  return punkte.map(([x, y], i) => `${i ? 'L' : 'M'}${r(x)} ${r(y)}`).join('');
}

/** Offene Maßpfeilspitze (Schenkel je 20° zur Linie), Spitze in (x, y), Richtung in Grad (0 = nach rechts). */
export function masspfeil(x: number, y: number, winkel: number, laenge = 7): string {
  const a = (winkel * Math.PI) / 180;
  const schenkel = (w: number): Punkt => [x - Math.cos(w) * laenge, y - Math.sin(w) * laenge];
  const [ax, ay] = schenkel(a + 0.35);
  const [bx, by] = schenkel(a - 0.35);
  return `M${r(ax)} ${r(ay)}L${r(x)} ${r(y)}L${r(bx)} ${r(by)}`;
}

/** Waagerechte Maßlinie zwischen x1 und x2 auf Höhe y, Pfeile an beiden Enden. */
export function masslinieWaagerecht(x1: number, x2: number, y: number): string {
  return `M${x1} ${y}H${x2}${masspfeil(x1, y, 180)}${masspfeil(x2, y, 0)}`;
}

/** Senkrechte Maßlinie von unten (y1) nach oben (y2), Pfeil an der oberen Kante. */
export function masslinieSenkrecht(x: number, y1: number, y2: number): string {
  return `M${r(x)} ${r(y1)}V${r(y2)}${masspfeil(x, y2, -90)}`;
}

/* --- Schlüssel (Seitenansicht): Reide links, Klinge nach rechts, Einschnitte von unten --- */

/** Höhe der Klinge. */
const KLINGE = 44;
/** Lage und Tiefe der fünf Einschnitte; zeichnerisch, kein Schließcode. */
const KERB_X = positionen(5, 204, 384);
const KERB_TIEFE = [9, 15, 6, 13, 10];
const KERB_FLACH = 8;
const KERB_STEIGUNG = 1.1;

/** Teile eines Schlüssels, dessen Rücken auf Höhe `oben` liegt. */
export function schluesselTeile(oben: number) {
  const unten = oben + KLINGE;
  const mitte = oben + KLINGE / 2;
  return {
    reide: `M150 ${oben}A51 51 0 1 0 150 ${unten}`,
    loch: kreis(84, mitte, 11),
    ruecken: `M150 ${oben}H410L432 ${mitte}L412 ${unten}`,
    rohkante: `M150 ${unten}H412`,
    nut: `M176 ${mitte}H404`,
  };
}

/** Bahn der Einschnitte (ohne die geraden Stücke davor und danach), Unterkante auf Höhe `unten`. */
export function fraesBahn(unten: number): Punkt[] {
  return kerben(KERB_X, KERB_TIEFE, KERB_FLACH, KERB_STEIGUNG).map(([x, tiefe]) => [r(x), r(unten - tiefe)]);
}

/** Gerade Stücke der Unterkante vor und hinter den Einschnitten. */
export function kantenEnden(unten: number): string {
  const bahn = fraesBahn(unten);
  return `M150 ${unten}H${bahn[0][0]}M${bahn[bahn.length - 1][0]} ${unten}H412`;
}

/** Tiefster Punkt jedes Einschnitts (Messpunkte der Prüfung). */
export function kerbGrund(unten: number): Punkt[] {
  return KERB_X.map((x, i) => [x, unten - KERB_TIEFE[i]]);
}

/** Kleiner Schlüssel (im Fenster des Umschlags), Reide um (cx, cy). */
export function schluesselKlein(cx: number, cy: number) {
  const k = (dx: number, dy: number) => `${r(cx + dx)} ${r(cy + dy)}`;
  return {
    reide: kreis(cx, cy, 12),
    loch: kreis(cx - 4, cy, 3.5),
    klinge: `M${k(10.4, -6)}H${r(cx + 100)}L${k(108, 0)}L${k(100, 6)}H${r(cx + 88)}L${k(84, 2)}L${k(78, 6)}`
      + `H${r(cx + 66)}L${k(62, 1)}L${k(56, 6)}H${r(cx + 44)}L${k(40, 3)}L${k(34, 6)}H${r(cx + 10.4)}`,
  };
}

/* --- Fräsen --- */

/** Rücken des Rohlings beim Fräsen und Unterkante der Klinge. */
export const FRAES_OBEN = 150;
export const FRAES_UNTEN = FRAES_OBEN + KLINGE;
/** Fräserrad: Radius und Weg, um den es vor und nach dem Schnitt von der Kante absteht. */
export const FRAESER_RADIUS = 22;
export const FRAESER_HUB = 22;
/** Abschnitt des Zeichenwegs, in dem der Fräser die Zahnkante abfährt (0 … 1). */
export const FRAES_FENSTER: [number, number] = [0.42, 0.86];
/** Bahn, die der Fräser abfährt; die Zahnkante zeichnet sich genau entlang dieser Punkte. */
export const FRAES_BAHN = fraesBahn(FRAES_UNTEN);

/* --- Kamerafahrten je Zeichnung (nach dem Vorbild einer langsamen Fahrt über ein Bild) --- */

export const KAMERAS = {
  code: { von: [0.5, 0.5, 1], nach: [0.25, 0.6, 1.06] },
  auftrag: { von: [0.5, 0.5, 1], nach: [0.45, 0.65, 1.06] },
  pruefung: { von: [0.5, 0.5, 1], nach: [0.62, 0.55, 1.06] },
  fraesen: { von: [0.5, 0.5, 1], nach: [0.6, 0.62, 1.08] },
  versand: { von: [0.5, 0.55, 1.06], nach: [0.5, 0.5, 1] },
  rohling: { von: [0.5, 0.5, 1], nach: [0.5, 0.5, 1.04] },
} as const satisfies Record<string, Kamera>;

export type ZeichnungsArt = keyof typeof KAMERAS;

export function istZeichnungsArt(wert: unknown): wert is ZeichnungsArt {
  return typeof wert === 'string' && Object.prototype.hasOwnProperty.call(KAMERAS, wert);
}
