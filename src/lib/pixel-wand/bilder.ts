/*
 * Pixel-Hintergrund (A-189), Bilder im Browser: Rollenfarben aus den Tokens des Wirts auflösen und je Figur ein
 * kleines Bild (1 Zelle = 1 Pixel) bauen, dazu die Reihenfolge, in der ihre Pixel beim Auftauchen erscheinen.
 */
import { WAND_FIGUREN, WAND_ROLLEN } from './figuren-daten';
import { entpacken } from './figuren';

export interface Bild {
  b: number;
  h: number;
  daten: ImageData;
  leinwand: HTMLCanvasElement;
  /** Schwelle je Pixel: zufällig, leicht von der Mitte nach außen. */
  ordnung: Float32Array;
  /** Zwischenbild für das Auftauchen Pixel für Pixel (einmal je Figur angelegt). */
  teil?: { leinwand: HTMLCanvasElement; daten: ImageData };
}

function leinwandAus(daten: ImageData): HTMLCanvasElement {
  const leinwand = document.createElement('canvas');
  leinwand.width = daten.width;
  leinwand.height = daten.height;
  leinwand.getContext('2d')?.putImageData(daten, 0, 0);
  return leinwand;
}

/** Farbe je Rolle als RGB, aufgelöst über eine Leinwand (versteht `oklch`); ohne Leinwand Grau. */
export function rollenFarben(wirt: Element): [number, number, number][] {
  const stil = getComputedStyle(wirt);
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  return WAND_ROLLEN.map((rolle) => {
    if (!probe) return [122, 128, 136];
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = '#7a8088';
    probe.fillStyle = `oklch(${stil.getPropertyValue(`--px-${rolle}`).trim()})`;
    probe.fillRect(0, 0, 1, 1);
    const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  });
}

/** Liefert je Figurenname das Bild in diesen Farben; gebaut beim ersten Gebrauch. */
export function bilderAus(farben: readonly (readonly [number, number, number])[]): (name: string) => Bild | null {
  const vorrat = new Map<string, Bild>();
  return (name) => {
    const vorhanden = vorrat.get(name);
    if (vorhanden) return vorhanden;
    const f = WAND_FIGUREN[name];
    if (!f) return null;
    const daten = new ImageData(f.b, f.h);
    entpacken(f).forEach((rolle, i) => {
      const c = farben[rolle];
      if (rolle >= 0 && c) daten.data.set([c[0], c[1], c[2], 255], i * 4);
    });
    const ordnung = new Float32Array(f.b * f.h);
    const weit = Math.hypot(f.b / 2, f.h / 2) || 1;
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.b; x++) ordnung[y * f.b + x] = 0.55 * Math.random() + (0.45 * Math.hypot(x - f.b / 2, y - f.h / 2)) / weit;
    const neu: Bild = { b: f.b, h: f.h, daten, leinwand: leinwandAus(daten), ordnung };
    vorrat.set(name, neu);
    return neu;
  };
}

/** Das Bild nur mit den Pixeln, deren Schwelle unter `zeigen` liegt (0 = nichts, 1 = alles). */
export function teilBild(b: Bild, zeigen: number): HTMLCanvasElement {
  if (!b.teil) {
    const daten = new ImageData(b.b, b.h);
    b.teil = { leinwand: leinwandAus(daten), daten };
  }
  // Ohne neue Objekte je Pixel und Bild: Kanal für Kanal kopieren wie die Vorlage.
  const ziel = b.teil.daten.data;
  const quelle = b.daten.data;
  for (let i = 0, j = 0; i < b.ordnung.length; i++, j += 4) {
    if ((b.ordnung[i] ?? 1) < zeigen) {
      ziel[j] = quelle[j] ?? 0;
      ziel[j + 1] = quelle[j + 1] ?? 0;
      ziel[j + 2] = quelle[j + 2] ?? 0;
      ziel[j + 3] = quelle[j + 3] ?? 0;
    } else ziel[j + 3] = 0;
  }
  b.teil.leinwand.getContext('2d')?.putImageData(b.teil.daten, 0, 0);
  return b.teil.leinwand;
}
