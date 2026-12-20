/*
 * Pixel-Hintergrund (A-189), reine Rechnungen ohne Browser: Figuren auspacken, Zellgröße wählen, freie Stellen
 * finden. Die Zeichenschleife steht in `wand.ts`, die Daten in `figuren-daten.ts` (erzeugt aus dem Atlas).
 */
import type { WandFigur, WandGruppe } from './figuren-daten';

/** Rollenindex je Zelle, Zeile für Zeile; -1 ist leer. Gegenstück zu `laeufe` im Werkzeug `pixel-wand.mjs`. */
export function entpacken(figur: Pick<WandFigur, 'b' | 'h' | 'daten'>): Int8Array {
  const werte = new Int8Array(figur.b * figur.h).fill(-1);
  let i = 0;
  for (const [, zeichen, anzahl] of figur.daten.matchAll(/([.a-j])(\d+)/g)) {
    const n = Number(anzahl);
    if (zeichen !== '.') werte.fill(zeichen.charCodeAt(0) - 97, i, i + n);
    i += n;
  }
  return werte;
}

/** Rechteck in CSS-Pixeln, bezogen auf die Leinwand. */
export interface Kasten {
  x: number;
  y: number;
  b: number;
  h: number;
}

/** Ob sich zwei Kästen mit Abstand `rand` berühren. */
export function ueberlappt(a: Kasten, k: Kasten, rand = 0): boolean {
  return a.x < k.x + k.b + rand && a.x + a.b + rand > k.x && a.y < k.y + k.h + rand && a.y + a.h + rand > k.y;
}

/** Innenabstand jeder Figur zum Rand der Wand (px). */
export const WAND_RAND = 8;

/**
 * Zellgröße in CSS-Pixeln, immer ganzzahlig: Karten um 210 px hoch, Dinge um 96 px groß, Funken und Staub 3 px.
 * Hintere Figuren (Tiefe unter 0,5) eine Stufe kleiner. Passt die Figur auch mit 2 px je Zelle nicht in die Höhe der
 * Wand, bleibt sie weg (`null`): Pixelkunst unter 2 px je Zelle wirkt verwaschen.
 */
export function zellgroesse(figur: Pick<WandFigur, 'b' | 'h'> & { gruppe: WandGruppe }, wandHoehe: number, tiefe = 1): number | null {
  const gross = Math.max(figur.b, figur.h);
  let s =
    figur.gruppe === 'karte'
      ? Math.min(4, Math.max(2, Math.round(210 / figur.h)))
      : figur.gruppe === 'funke' || figur.gruppe === 'staub'
        ? 3
        : Math.min(4, Math.max(2, Math.round(96 / gross)));
  if (tiefe < 0.5 && s > 2) s -= 1;
  while (s > 2 && figur.h * s > wandHoehe - 2 * WAND_RAND) s -= 1;
  return figur.h * s <= wandHoehe - 2 * WAND_RAND ? s : null;
}

export interface StellenSuche {
  breite: number;
  hoehe: number;
  /** Größe der Figur in px. */
  b: number;
  h: number;
  /** Bereiche, die frei bleiben (Text, Knöpfe, Bilder). */
  frei: readonly Kasten[];
  /** Figuren, die schon stehen. */
  belegt: readonly Kasten[];
  /** 0 = gleichmäßig verteilt, 1 = stark an den linken und rechten Rand. */
  randNeigung: number;
  /** `regal`: Die Figur steht unten auf der Kante (Fries im Fuß, die Linie zieht das CSS); sonst frei in der Fläche. */
  regal?: boolean;
  /** Abstand zum Rand der Wand; mit Parallaxe und Ausweichen so groß wie deren Weg, sonst schnitte der Rand ab. */
  rand?: number;
  zufall?: () => number;
}

/** Abstand zu freien Bereichen und zu anderen Figuren (px). */
export const ABSTAND_FREI = 28;
export const ABSTAND_FIGUR = 36;

/** Sucht in 40 Würfen eine Stelle, die nichts Freizuhaltendes und keine andere Figur berührt; sonst `null`. */
export function freieStelle(s: StellenSuche): Kasten | null {
  const zufall = s.zufall ?? Math.random;
  const rand = s.rand ?? WAND_RAND;
  const spielX = s.breite - s.b - 2 * rand;
  const spielY = s.hoehe - s.h - 2 * rand;
  if (spielX < 0 || spielY < 0) return null;
  for (let wurf = 0; wurf < 40; wurf++) {
    let u = zufall();
    if (zufall() < s.randNeigung) u = u < 0.5 ? u * 0.5 : 0.75 + (u - 0.5) * 0.5;
    const kasten: Kasten = {
      x: rand + Math.round(u * spielX),
      y: s.regal ? s.hoehe - s.h : rand + Math.round(zufall() * spielY),
      b: s.b,
      h: s.h,
    };
    if (s.frei.some((k) => ueberlappt(kasten, k, ABSTAND_FREI))) continue;
    if (s.belegt.some((k) => ueberlappt(kasten, k, ABSTAND_FIGUR))) continue;
    return kasten;
  }
  return null;
}

/** Gewichtete Wahl; Schlüssel kommen etwas öfter (Kern des Betriebs). Bereits stehende Figuren nur, wenn nichts anderes bleibt. */
export function waehleFigur(
  vorrat: readonly { name: string; gewicht: number }[],
  stehend: ReadonlySet<string>,
  zufall: () => number = Math.random,
): string | null {
  const frisch = vorrat.filter((v) => !stehend.has(v.name));
  const liste = frisch.length ? frisch : vorrat;
  const summe = liste.reduce((a, v) => a + v.gewicht, 0);
  let t = zufall() * summe;
  for (const v of liste) {
    t -= v.gewicht;
    if (t <= 0) return v.name;
  }
  return liste.at(-1)?.name ?? null;
}

/** Wie viele Figuren gleichzeitig stehen: Kopf etwa eine je 150 000 px², Fries eine je 220 px Breite. */
export function zielAnzahl(art: 'kopf' | 'fries', breite: number, hoehe: number): number {
  const n = art === 'fries' ? Math.round(breite / 220) : Math.round((breite * hoehe) / 150_000);
  return Math.min(art === 'fries' ? 7 : 8, Math.max(2, n));
}
