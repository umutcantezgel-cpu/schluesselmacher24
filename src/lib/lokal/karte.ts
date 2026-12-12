/*
 * Geometrie der Umland-Zeichnung eines Hubs: Gemeindemittelpunkte in einer flachen Abbildung um die Stadtmitte
 * (Längengrade mit dem Kosinus der Breite gestaucht, genau genug für 30 bis 50 km), dazu Beschriftungen ohne
 * Überlappung und die Richtung zur Werkstatt. Schematisch: keine Kartengrundlage, keine Grenzen, keine Straßen.
 * Reine Funktionen, nur relative Importe.
 */

import type { Koordinate } from '../orte/entfernung';

/** Kilometer je Breitengrad (Mittelwert). */
const KM_JE_GRAD_BREITE = 111.2;

export interface Punkt {
  x: number;
  y: number;
}

export interface Abbildung {
  mitte: Punkt;
  /** Zeicheneinheiten je Kilometer. */
  massstab: number;
  bezug: Koordinate;
}

/** Ebene Lage eines Punktes in Kilometern östlich und südlich der Bezugskoordinate. */
export function versatzKm(bezug: Koordinate, punkt: Koordinate): { ost: number; sued: number } {
  const ost = (punkt.laenge - bezug.laenge) * KM_JE_GRAD_BREITE * Math.cos((bezug.breite * Math.PI) / 180);
  const sued = (bezug.breite - punkt.breite) * KM_JE_GRAD_BREITE;
  return { ost, sued };
}

/** Zeichenpunkt einer Koordinate. */
export function abbilden(abbildung: Abbildung, punkt: Koordinate): Punkt {
  const { ost, sued } = versatzKm(abbildung.bezug, punkt);
  return { x: abbildung.mitte.x + ost * abbildung.massstab, y: abbildung.mitte.y + sued * abbildung.massstab };
}

/** Einheitsvektor von der Stadt zur Werkstatt in Zeichenrichtung (x nach Osten, y nach Süden); null ohne Abstand. */
export function richtung(bezug: Koordinate, ziel: Koordinate): Punkt | null {
  const { ost, sued } = versatzKm(bezug, ziel);
  const laenge = Math.hypot(ost, sued);
  return laenge > 0 ? { x: ost / laenge, y: sued / laenge } : null;
}

export interface Rechteck {
  x: number;
  y: number;
  breite: number;
  hoehe: number;
}

export function ueberlappt(a: Rechteck, b: Rechteck, abstand = 2): boolean {
  return a.x < b.x + b.breite + abstand && b.x < a.x + a.breite + abstand && a.y < b.y + b.hoehe + abstand && b.y < a.y + a.hoehe + abstand;
}

export interface Beschriftung {
  text: string;
  x: number;
  /** Grundlinie. */
  y: number;
  anker: 'start' | 'end';
}

/**
 * Setzt Beschriftungen rechts, sonst links neben ihren Punkt, wenn sie in die Fläche passen und keine belegte Fläche
 * berühren. Eine Beschriftung ohne Platz entfällt (der Ort steht dann nur in der Tabelle).
 * `zeichenbreite` ist die geschätzte Breite eines Zeichens in Zeicheneinheiten (Monoschrift: 0,6 × Schriftgröße).
 */
export function beschriften(
  orte: ReadonlyArray<{ text: string; punkt: Punkt }>,
  flaeche: { breite: number; hoehe: number },
  schrift: number,
  belegt: Rechteck[] = [],
): Beschriftung[] {
  const zeichenbreite = schrift * 0.6;
  const rand = 4;
  const abstand = 7;
  const frei = [...belegt];
  const ergebnis: Beschriftung[] = [];
  for (const { text, punkt } of orte) {
    const breite = text.length * zeichenbreite;
    const y = punkt.y + schrift * 0.35;
    const kandidaten: Beschriftung[] = [
      { text, x: punkt.x + abstand, y, anker: 'start' },
      { text, x: punkt.x - abstand, y, anker: 'end' },
    ];
    const passend = kandidaten.find((kandidat) => {
      const kasten: Rechteck = {
        x: kandidat.anker === 'start' ? kandidat.x : kandidat.x - breite,
        y: kandidat.y - schrift * 0.8,
        breite,
        hoehe: schrift,
      };
      const innen = kasten.x >= rand && kasten.x + kasten.breite <= flaeche.breite - rand && kasten.y >= rand && kasten.y + kasten.hoehe <= flaeche.hoehe - rand;
      return innen && !frei.some((andere) => ueberlappt(kasten, andere, 6));
    });
    if (!passend) continue;
    frei.push({ x: passend.anker === 'start' ? passend.x : passend.x - breite, y: passend.y - schrift * 0.8, breite, hoehe: schrift });
    ergebnis.push(passend);
  }
  return ergebnis;
}
