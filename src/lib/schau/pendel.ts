/**
 * Pendel am Schlüsselbrett (A-197): Winkel in Grad, Zeit in Sekunden. Jedes Ding hängt an seinem Haken, fällt nach
 * einem Stoß zurück und kommt nach etwa zwei Sekunden zur Ruhe.
 */
export interface Pendel {
  winkel: number;
  tempo: number;
}

/** Rückstellkraft: ein Ausschlag hin und her dauert gut eine Sekunde. */
const ZUG = 34;
const REIBUNG = 1.9;
/** Weiter schwingt nichts aus, auch nicht nach einem heftigen Stoß. */
export const GRENZE = 13;

/** Ein Zeitschritt; ändert das Pendel und meldet, ob es sich noch sichtbar bewegt. */
export function pendle(p: Pendel, dt: number): boolean {
  p.tempo += (-ZUG * p.winkel - REIBUNG * p.tempo) * dt;
  p.winkel += p.tempo * dt;
  if (Math.abs(p.winkel) > GRENZE) {
    p.winkel = Math.sign(p.winkel) * GRENZE;
    p.tempo *= -0.35;
  }
  if (Math.abs(p.winkel) < 0.05 && Math.abs(p.tempo) < 0.6) {
    p.winkel = 0;
    p.tempo = 0;
    return false;
  }
  return true;
}

/** Stoß durch den Zeiger: Tempo aus seiner Geschwindigkeit (px je ms), gedeckelt. */
export function stoss(p: Pendel, pxJeMs: number): void {
  p.tempo -= Math.max(-150, Math.min(150, pxJeMs * 62));
}

/**
 * Luftzug vor dem Brett: Alles hängt still und schwingt sanft nach außen an, die linke Seite nach links, die rechte nach
 * rechts. `lage` läuft von -1 (ganz links) bis 1 (ganz rechts); in der Mitte entscheidet `gerade` über die Richtung.
 */
export function luftzug(p: Pendel, lage: number, gerade: boolean): void {
  p.tempo -= 30 * lage + (gerade ? 7 : -7);
}
