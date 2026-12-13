// WhatsApp-Wurf (A-166, übernommen aus der Schlüssel Schmiede, dort M-25): reine Physik ohne DOM, damit sie getestet
// werden kann. Einheiten: Pixel und Sekunden. Der Körper ist die linke obere Ecke des Knopfs im Fenster; der Rahmen
// begrenzt diese Ecke (links/rechts: Fensterwände, oben: unter der Kopfleiste, unten: der Boden auf Höhe des Ankers).

export interface Koerper {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Rahmen {
  links: number;
  oben: number;
  rechts: number;
  unten: number;
}

export interface WurfWerte {
  /** Fallbeschleunigung nach unten (px/s²). */
  schwerkraft: number;
  /** Anteil der Geschwindigkeit, der beim Abprall erhalten bleibt (0…1). */
  abprall: number;
  /** Luftwiderstand (je Sekunde, exponentiell). */
  luft: number;
  /** Reibung am Boden (je Sekunde, exponentiell, nur waagerecht). */
  bodenreibung: number;
  /** Höchstgeschwindigkeit eines Wurfs (px/s). */
  hoechst: number;
}

export const WURF: WurfWerte = { schwerkraft: 2400, abprall: 0.55, luft: 0.35, bodenreibung: 7, hoechst: 4200 };

/** Senkrechte Restgeschwindigkeit, unter der ein Sprung am Boden endet (kein endloses Zittern). */
const RUHE_SPRUNG = 90;
/** Waagerechte Geschwindigkeit, unter der der Körper am Boden als ruhend gilt. */
const RUHE_ROLLEN = 25;
/** Längster Teilschritt: Hohe Geschwindigkeiten dürfen keine Wand überspringen, lange Bildpausen nichts sprengen. */
const TEILSCHRITT = 1 / 120;
const LAENGSTER_SCHRITT = 0.1;

export type Wand = 'links' | 'rechts' | 'oben' | 'unten';

export interface Aufprall {
  wand: Wand;
  /** Geschwindigkeit senkrecht zur Wand beim Aufprall (px/s). */
  tempo: number;
}

/** Ein Zeitschritt: Schwerkraft, Luftwiderstand, Abprall an den vier Wänden, Reibung am Boden.
 *  Liefert den neuen Körper und den stärksten Aufprall in diesem Schritt. */
export function schritt(k: Koerper, dt: number, r: Rahmen, w: WurfWerte = WURF): { k: Koerper; aufprall: Aufprall | null } {
  if (!(dt > 0) || !Number.isFinite(dt)) return { k: { ...k }, aufprall: null };
  const gesamt = Math.min(dt, LAENGSTER_SCHRITT);
  const teile = Math.max(1, Math.ceil(gesamt / TEILSCHRITT));
  const h = gesamt / teile;
  let { x, y, vx, vy } = k;
  let aufprall: Aufprall | null = null;
  const merke = (wand: Wand, tempo: number) => {
    if (!aufprall || tempo > aufprall.tempo) aufprall = { wand, tempo };
  };

  for (let i = 0; i < teile; i++) {
    vy += w.schwerkraft * h;
    const daempfung = Math.exp(-w.luft * h);
    vx *= daempfung;
    vy *= daempfung;
    x += vx * h;
    y += vy * h;

    if (x < r.links) {
      x = r.links;
      if (vx < 0) {
        merke('links', -vx);
        vx = -vx * w.abprall;
      }
    } else if (x > r.rechts) {
      x = r.rechts;
      if (vx > 0) {
        merke('rechts', vx);
        vx = -vx * w.abprall;
      }
    }
    if (y < r.oben) {
      y = r.oben;
      if (vy < 0) {
        merke('oben', -vy);
        vy = -vy * w.abprall;
      }
    } else if (y >= r.unten) {
      y = r.unten;
      if (vy > 0) {
        if (vy > RUHE_SPRUNG) merke('unten', vy);
        vy = -vy * w.abprall;
        if (Math.abs(vy) < RUHE_SPRUNG) vy = 0;
      }
      vx *= Math.exp(-w.bodenreibung * h);
    }
  }
  return { k: { x, y, vx, vy }, aufprall };
}

/** Liegt der Körper still am Boden? Dann rastet er am Ankerplatz ein. */
export function ruht(k: Koerper, r: Rahmen): boolean {
  return k.y >= r.unten - 0.5 && Math.abs(k.vy) < 1 && Math.abs(k.vx) < RUHE_ROLLEN;
}

export interface Probe {
  x: number;
  y: number;
  /** Zeit in Millisekunden (performance.now). */
  t: number;
}

/** Wurfgeschwindigkeit aus den letzten Zeigerproben (höchstens 100 ms vor der letzten), begrenzt auf die
 *  Höchstgeschwindigkeit. Ohne verwertbare Proben: 0. */
export function wurfTempo(proben: Probe[], hoechst: number = WURF.hoechst): { vx: number; vy: number } {
  const letzte = proben[proben.length - 1];
  if (!letzte) return { vx: 0, vy: 0 };
  const fenster = proben.filter((p) => letzte.t - p.t <= 100);
  const erste = fenster[0]!;
  const dauer = (letzte.t - erste.t) / 1000;
  if (dauer <= 0) return { vx: 0, vy: 0 };
  let vx = (letzte.x - erste.x) / dauer;
  let vy = (letzte.y - erste.y) / dauer;
  const betrag = Math.hypot(vx, vy);
  if (betrag > hoechst) {
    vx = (vx / betrag) * hoechst;
    vy = (vy / betrag) * hoechst;
  }
  return { vx, vy };
}

/** Lage innerhalb des Rahmens halten (beim Ziehen und nach einer Größenänderung des Fensters). */
export function imRahmen(x: number, y: number, r: Rahmen): { x: number; y: number } {
  return { x: Math.min(Math.max(x, r.links), Math.max(r.links, r.rechts)), y: Math.min(Math.max(y, r.oben), Math.max(r.oben, r.unten)) };
}
