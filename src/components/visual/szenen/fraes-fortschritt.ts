import type { Kamera, Punkt, ZeichnungsArt } from './fraes-geometrie';

/*
 * Fortschrittslogik der Fräs-Szene (nach der Stamm-Szene und der Kamerafahrt aus ceoswoods): Der Scrollweg
 * je Schritt ergibt, welcher Schritt auf der Bühne steht und wie weit seine Zeichnung ist (`z`, 0 … 1). Die
 * Bühne folgt diesem Stand mit etwas Trägheit, damit das Zeichnen wie eine Fahrt wirkt und nicht springt.
 * Reine Funktionen ohne DOM, damit sie sich prüfen lassen.
 */

/** Leselinie als Anteil der Fensterhöhe: Erreicht die Oberkante eines Schritts sie, beginnt seine Zeichnung. */
export const LESELINIE = 0.6;
/** Anteil des Schrittwegs, nach dem seine Zeichnung vollständig steht. */
export const ZEICHENWEG = 0.6;
/** Trägheit je Bild (Anteil des Restwegs), wie die Kamerafahrt in ceoswoods. */
export const TRAEGHEIT = 0.14;
/** Unter diesem Rest gilt das Ziel als erreicht. */
const RAST = 0.0005;

export interface Stand {
  schritt: number;
  z: number;
}

export interface SchrittMass {
  oben: number;
  hoehe: number;
}

export function begrenze(wert: number, min = 0, max = 1): number {
  if (!Number.isFinite(wert)) return min;
  return Math.min(max, Math.max(min, wert));
}

/** Weicher Anfang und weiches Ende (smoothstep). */
export function glatt(t: number): number {
  const x = begrenze(t);
  return x * x * (3 - 2 * x);
}

/** Wie weit ein Abschnitt [von, bis] beim Stand z ist (0 … 1). */
export function fensterAnteil(z: number, von: number, bis: number): number {
  if (bis <= von) return z >= bis ? 1 : 0;
  return begrenze((z - von) / (bis - von));
}

/**
 * Zeitfenster der Linie `index` von `anzahl`, gleichmäßig überlappend zwischen 0 und `ende`: Jede Linie
 * beginnt, wenn die vorige halb steht, die letzte endet genau bei `ende`.
 */
export function strichFenster(index: number, anzahl: number, ende: number): [number, number] {
  const n = Math.max(1, anzahl);
  const dauer = (2 * ende) / (n + 1);
  const von = (begrenze(index, 0, n - 1) * dauer) / 2;
  return [runde(von), runde(von + dauer)];
}

/**
 * Stand der Szene aus den Lagen der Schritte (Oberkante, Höhe): aktiv ist der letzte Schritt, dessen Oberkante
 * die Leselinie erreicht hat; vor dem ersten bleibt der erste mit leerer Zeichnung. Die Oberkanten gelten
 * relativ zum Fenster oder, mit `versatz` (Scrollstand), als Versatz ab Seitenanfang: So misst die Bühne die
 * Schritte einmal und liest je Bild nur noch den Scrollstand.
 */
export function szenenStand(schritte: readonly SchrittMass[], fensterHoehe: number, versatz = 0): Stand {
  if (!schritte.length) return { schritt: 0, z: 0 };
  const linie = versatz + fensterHoehe * LESELINIE;
  let schritt = 0;
  schritte.forEach((mass, i) => {
    if (mass.oben <= linie) schritt = i;
  });
  const { oben, hoehe } = schritte[schritt];
  const weg = begrenze((linie - oben) / Math.max(1, hoehe));
  return { schritt, z: runde(begrenze(weg / ZEICHENWEG)) };
}

/** Ein Schritt der Trägheit von `aktuell` nach `ziel`; nahe am Ziel rastet der Wert ein. */
export function folge(aktuell: number, ziel: number, faktor = TRAEGHEIT): number {
  const naechster = aktuell + (ziel - aktuell) * faktor;
  return Math.abs(ziel - naechster) < RAST ? ziel : naechster;
}

/**
 * Gezeigter Stand nach einem Bild. Ohne vorigen Stand (Szene kommt ins Bild) gilt sofort das Ziel. Wechselt
 * der Schritt nach vorn, zeichnet sich der neue von vorn; zurück steht er gleich so weit wie das Ziel, so
 * bleibt das Zurückscrollen stimmig, und nichts zeichnet sich ein zweites Mal.
 */
export function folgeStand(gezeigt: Stand | null, ziel: Stand, faktor = TRAEGHEIT): Stand {
  if (!gezeigt) return ziel;
  if (gezeigt.schritt !== ziel.schritt) {
    return { schritt: ziel.schritt, z: ziel.schritt > gezeigt.schritt ? folge(0, ziel.z, faktor) : ziel.z };
  }
  return { schritt: ziel.schritt, z: folge(gezeigt.z, ziel.z, faktor) };
}

/** Punkt nach dem Anteil der Bahnlänge – derselbe Takt, in dem sich eine Linie über `pathLength` zeichnet. */
export function punktAufBahn(bahn: readonly Punkt[], anteil: number): Punkt {
  if (!bahn.length) return [0, 0];
  if (bahn.length === 1) return bahn[0];
  const strecken = bahn.slice(1).map((p, i) => Math.hypot(p[0] - bahn[i][0], p[1] - bahn[i][1]));
  const gesamt = strecken.reduce((a, b) => a + b, 0);
  let rest = begrenze(anteil) * gesamt;
  for (let i = 0; i < strecken.length; i += 1) {
    if (rest <= strecken[i] || i === strecken.length - 1) {
      const t = strecken[i] ? begrenze(rest / strecken[i]) : 1;
      const [ax, ay] = bahn[i];
      const [bx, by] = bahn[i + 1];
      return [runde(ax + (bx - ax) * t), runde(ay + (by - ay) * t)];
    }
    rest -= strecken[i];
  }
  return bahn[bahn.length - 1];
}

export interface FraeserLage {
  /** Mitte des Rads. */
  x: number;
  y: number;
  /** Drehung des Rads in Grad. */
  drehung: number;
  sichtbar: boolean;
  /** Nur in diesem Moment steht das Signal-Orange am Schnitt. */
  schneidet: boolean;
}

/** Vorlauf, in dem der Fräser erscheint und an die Kante fährt, und Nachlauf, in dem er absetzt. */
const ANFAHRT = 0.12;
const ABSETZEN = 0.08;

/**
 * Lage des Fräsers beim Stand z: Er fährt von unten an den Anfang der Bahn, fährt die Zahnkante im Fenster
 * [von, bis] ab (das Rad liegt unter der Kante) und setzt danach unter dem Ende ab. Bei z = 1 ruht er dort.
 */
export function fraeserLage(z: number, bahn: readonly Punkt[], fenster: readonly [number, number], radius: number, hub: number): FraeserLage {
  const [von, bis] = fenster;
  if (z < von) {
    const [x, y] = punktAufBahn(bahn, 0);
    const naeher = fensterAnteil(z, von - ANFAHRT, von);
    return { x, y: runde(y + radius + hub * (1 - glatt(naeher))), drehung: 0, sichtbar: z >= von - ANFAHRT, schneidet: false };
  }
  const anteil = fensterAnteil(z, von, bis);
  const [x, y] = punktAufBahn(bahn, anteil);
  const weg = fensterAnteil(z, bis, bis + ABSETZEN);
  return { x, y: runde(y + radius + hub * glatt(weg)), drehung: runde(anteil * 720), sichtbar: true, schneidet: z > von && z < bis };
}

/** CSS-Transform der Kamera beim Stand z: Zoom um den Blickpunkt, als Verschiebung in Prozent und Maßstab. */
export function kameraTransform(kamera: Kamera, z: number): string {
  const t = glatt(z);
  const [fx, fy, zoom] = kamera.von.map((a, i) => a + (kamera.nach[i] - a) * t);
  const dx = runde((1 - zoom) * fx * 100);
  const dy = runde((1 - zoom) * fy * 100);
  return `translate(${dx}%, ${dy}%) scale(${runde(zoom)})`;
}

/** Schritt, an dem der Berechtigungsnachweis steht (R13): der Auftrag, sonst der zweite Schritt. */
export function nachweisSchritt(arten: readonly ZeichnungsArt[]): number {
  const auftrag = arten.indexOf('auftrag');
  if (auftrag >= 0) return auftrag;
  return Math.min(1, arten.length - 1);
}

/** Auf drei Stellen gerundet, ohne negative Null. */
function runde(wert: number): number {
  const gerundet = Math.round(wert * 1000) / 1000;
  return Object.is(gerundet, -0) ? 0 : gerundet;
}
