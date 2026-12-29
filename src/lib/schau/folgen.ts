/**
 * Bildfolgen der Schau (A-197): vorgerechnete 3D-Filme aus Einzelbildern unter `public/schau/`. Gerechnet mit
 * `_werkstatt/film/szenen3d/web.py`, verpackt mit `packen.py` daneben. Der Ordner trägt eine Fassung (`FASSUNG`):
 * Die Dateien liegen dauerhaft im Zwischenspeicher (next.config.ts), neue Bilder brauchen also eine neue Fassung.
 */
export const FASSUNG = 'v1';

export type SchauFormat = 'quer' | 'hoch';

/** Zahl der Bilder, Breite und Höhe. */
export type Bilder = readonly [anzahl: number, breite: number, hoehe: number];

export interface Folge {
  quer: Bilder;
  /** Eigener Ausschnitt für das Telefon; fehlt er, gilt das Querformat überall. */
  hoch?: Bilder;
  /** Freigestellt (die Fläche dahinter scheint durch). */
  frei?: boolean;
}

export const FOLGEN = {
  zylinder: { quer: [48, 1600, 552], hoch: [28, 800, 900] },
  auto: { quer: [40, 1600, 800], hoch: [24, 800, 1000], frei: true },
  fraesen: { quer: [30, 1600, 683], hoch: [20, 800, 1000] },
  'tuer-haustuer': { quer: [10, 720, 1165] },
  'tuer-buero': { quer: [10, 450, 1178] },
  'tuer-werkstatt': { quer: [10, 450, 1178] },
  'tuer-lager': { quer: [10, 450, 1178] },
  'tuer-keller': { quer: [10, 450, 1178] },
} as const satisfies Record<string, Folge>;

export type FolgenName = keyof typeof FOLGEN;

/** Breite, querliegende Fenster zeigen das Querformat; Telefon und Tablet hochkant das Hochformat (wie in schau.css). */
export const SCHAU_QUER = '(min-width: 768px) and (orientation: landscape)';

const basis = `/schau/${FASSUNG}`;

/** Nach der Fassung neu gerechnete Folgen liegen in einem neuen Ordner; `packen.py` kennt dieselbe Liste. */
const NEUER_ORDNER: Readonly<Record<string, string>> = { 'auto-quer': 'auto-quer-2' };

/** Adresse eines Einzelbildes; `index` zählt die gerechneten Bilder ab 0. */
export function bildAdresse(name: FolgenName, format: SchauFormat, index: number): string {
  const folge = `${name}-${format}`;
  return `${basis}/${NEUER_ORDNER[folge] ?? folge}/${String(index).padStart(3, '0')}.avif`;
}

/** Adresse eines einzelnen Studiobildes (Wand, Leiste, Haken, Dinge am Brett). */
export function studioBild(name: string): string {
  return `${basis}/${name}.avif`;
}
