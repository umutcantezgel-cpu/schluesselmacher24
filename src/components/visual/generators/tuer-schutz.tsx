import type { VisualProps } from '../registry';
import { DRAW_DASHARRAY, motionStyle } from '../motion/motion-style';
import {
  GrafikRahmen,
  HILFSLINIE,
  KONTUR,
  LINIE,
  Raster,
  auswahl,
  r,
  parameter,
  titel,
  wert,
} from './grafik-basis';

const BREITE = 480;
const HOEHE = 300;

/*
 * Bauteile in Nummernfolge: 1–5 von oben nach unten, damit sich die
 * Führungslinien nicht kreuzen. `mx`/`my` ist die Mitte der Marke, sitzt also
 * auf dem Bauteil; `row` ist die Mitte der Legendenzeile. Die Bandseite (5)
 * hat ihre Zeile unter der Tür; dort gilt `legende()` statt `row`.
 */
const BAUTEILE = [
  { key: 'zusatzschloss', name: 'Zusatzschloss', mx: 189, my: 62, row: 62 },
  { key: 'beschlag', name: 'Schutzbeschlag', mx: 201, my: 112, row: 106 },
  { key: 'zylinder', name: 'Schließzylinder', mx: 217, my: 150, row: 150 },
  { key: 'schliessblech', name: 'Schließblech', mx: 226, my: 180, row: 194 },
  { key: 'bandseite', name: 'Bandseite', mx: 55, my: 210, row: 238 },
] as const;

type Bauteil = (typeof BAUTEILE)[number]['key'];

const FOKUS = [
  'alle',
  'zylinder',
  'beschlag',
  'schliessblech',
  'zusatzschloss',
  'bandseite',
] as const;
type Fokus = (typeof FOKUS)[number];

/* Tür von innen: Zarge außen, Blatt darin, Bänder links, Schlossseite rechts. */
const ZARGE = { x: 48, y: 26, w: 184, h: 246 };
const BLATT = { x: 62, y: 40, w: 156, h: 228 };
const BODEN = ZARGE.y + ZARGE.h;
/** Bandmitten links am Blatt; der Bolzen sitzt dazwischen. */
const BAND_Y = [112, 246];
const BAND = { x: 52, w: 14, h: 22 };
const BOLZEN = { x: 40, y: 204, w: 30, h: 12 };

/* Zusatzschloss oberhalb des Beschlags, Riegel in die Zarge. */
const ZUSATZ = { x: 168, y: 48, w: 42, h: 28 };
const RIEGEL = { x: 210, y: 67, w: 20, h: 8 };

/* Schutzbeschlag: Langschild, Drücker oben, Zylinderrosette darunter. */
const SCHILD = { x: 188, y: 84, w: 26, h: 110 };
const DRUECKER_Y = 98;
const ROSETTE = { x: 199, y: 150, r: 10 };
const ZYLINDER = { x: 199, y: 150, r: 6 };

/* Schließblech auf dem Zargenrand, auf Höhe der Falle. */
const SCHLIESSBLECH = { x: 221, y: 154, w: 10, h: 28 };

/* Marken und Legende (FA-26-01, FA-QA-04D). Unter 640 px zeigen die Seiten den Ausschnitt
   (444 Einheiten) in der Inhaltsbreite, bei 360 px Fensterbreite 318 px (Bildfläche mit Rahmen):
   20 × 318 / 444 ≈ 14,3 px. Ab 1024 px die ganze Zeichnung in 5 von 12 Spalten (etwa 383 px):
   20 × 383 / 480 ≈ 16 px. Ohne `data-legende`: Die frühere Regel in globals.css setzte die Legende
   im Ausschnitt auf 16 Einheiten zurück; sie ist entfernt. */
export const LEGENDE_SCHRIFT = 20;
export const MARKE_SCHRIFT = 20;
const MARKE_R = 13;
const KNICK_X = 248;
const LINIE_ENDE = 264;
const LEGENDE_X = 268;
const NAME_X = 286;

/**
 * Ausschnitt für Telefonbreiten (`ImagePlaceholder`, Prop `ausschnitt`): Tür und
 * Legende ohne Rand; der längste Name („Schließzylinder“) endet bei x 466.
 * Die Höhe reicht bis y 300, damit die Zeile der Bandseite unter der Tür im Bild liegt.
 */
export const TUER_SCHUTZ_AUSSCHNITT = {
  x: 26,
  y: 20,
  breite: 444,
  hoehe: 280,
  vollBreite: BREITE,
  vollHoehe: HOEHE,
} as const;

/*
 * Bandseite: Die Zeile steht links unter der Tür, neben der Zarge. Ihre Führung geht
 * außen an der Zarge vorbei nach unten, mit einem Knick und ohne Querung des Bodens.
 */
/** Führung der Bandseite: außen an der Zarge vorbei (nicht über die Bänder). */
const AUSSEN_LINKS = ZARGE.x - 14;
/** Legendenzeile der Bandseite unter der Tür (Mitte der Zeile). */
const UNTEN_ZEILE = BODEN + 16;
/** Ziffer der Bandseite links unter der Tür, Name rechts daneben (gleicher Abstand wie in der Legende). */
const UNTEN_X = AUSSEN_LINKS + 6;
const UNTEN_NAME_X = UNTEN_X + (NAME_X - LEGENDE_X);

/**
 * Führungslinie einer Marke zur Legende: waagerecht, ein Knick, waagerecht. Die Bandseite
 * führt einen Knick außen an der Zarge herunter bis zur Zeile unter der Tür (Sichtabnahme
 * E5-L-29: vorher ein langer Umweg unter dem Boden).
 */
function fuehrung(b: (typeof BAUTEILE)[number]): string {
  if (b.key === 'bandseite') {
    return `M${b.mx - MARKE_R} ${b.my}H${AUSSEN_LINKS}V${UNTEN_ZEILE}`;
  }
  return `M${b.mx + MARKE_R} ${b.my}H${KNICK_X}L${KNICK_X + 8} ${b.row}H${LINIE_ENDE}`;
}

/** Lage der Legendenzeile: Ziffer, Name und Zeilenlage. Die Bandseite steht links unter der Tür. */
function legende(b: (typeof BAUTEILE)[number]): { zahl: number; name: number; y: number } {
  const grundlinie = r(LEGENDE_SCHRIFT * 0.35);
  if (b.key === 'bandseite') return { zahl: UNTEN_X, name: UNTEN_NAME_X, y: UNTEN_ZEILE + grundlinie };
  return { zahl: LEGENDE_X, name: NAME_X, y: b.row + grundlinie };
}

const HERVOR = 'fill-area-soft stroke-area-strong';

/** Ein Schalter aus Wahrheitswert oder Text; sonst der Standardwert. */
function schalter(value: unknown, standard: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const kandidat = value.trim().toLowerCase();
    if (['false', 'nein', '0', 'aus'].includes(kandidat)) return false;
    if (['true', 'ja', '1', 'an'].includes(kandidat)) return true;
  }
  return standard;
}

/** Standardtitel: der Gesamttitel oder der Name des hervorgehobenen Bauteils. */
function standardTitel(fokus: Fokus): string {
  const bauteil = BAUTEILE.find((b) => b.key === fokus);
  return bauteil ? `Schutzpunkte einer Tür – ${bauteil.name}` : 'Schutzpunkte einer Tür';
}

/**
 * Innenansicht einer einflügeligen Tür mit Zarge; nummerierte Marken sitzen auf
 * den fünf Stellen an Tür- und Schließtechnik, wahlweise eine davon hervorgehoben (Auftritt B-18).
 *
 * params:
 * - `fokus`: `alle` (Standard) | `zylinder` | `beschlag` | `schliessblech` |
 *   `zusatzschloss` | `bandseite` — hebt ein Bauteil hervor, die übrigen Marken
 *   und Zeilen werden blass
 * - `nummern`: `true` (Standard) | `false` — ohne Marken und Legende, nur Tür und Bauteile
 */
export function TuerSchutzGrafik({ params, title, className }: VisualProps) {
  const p = parameter(params);
  const fokus = auswahl(wert(p, 'fokus'), FOKUS, 'alle');
  const nummern = schalter(wert(p, 'nummern'), true);

  const hervorgehoben = (bauteil: Bauteil) => fokus === bauteil;
  const gedimmt = (bauteil: Bauteil) => fokus !== 'alle' && fokus !== bauteil;
  const klasse = (bauteil: Bauteil, normal: string) => (hervorgehoben(bauteil) ? HERVOR : normal);

  return (
    <GrafikRahmen
      breite={BREITE}
      hoehe={HOEHE}
      title={titel(title, standardTitel(fokus))}
      className={className}
    >
      <Raster breite={BREITE} hoehe={HOEHE} />

      {/* Boden */}
      <path
        className="stroke-foreground-muted"
        strokeWidth={HILFSLINIE}
        d={`M${ZARGE.x - 8} ${BODEN}H${ZARGE.x + ZARGE.w + 8}`}
      />

      {/* Zarge und Blatt */}
      <rect
        className="fill-area-muted stroke-foreground"
        strokeWidth={KONTUR}
        x={ZARGE.x}
        y={ZARGE.y}
        width={ZARGE.w}
        height={ZARGE.h}
        rx={3}
      />
      <rect
        className="fill-surface stroke-foreground"
        strokeWidth={KONTUR}
        x={BLATT.x}
        y={BLATT.y}
        width={BLATT.w}
        height={BLATT.h}
        rx={2}
      />

      {/* Bänder an der Zarge */}
      {BAND_Y.map((y) => (
        <rect
          key={y}
          className="fill-surface stroke-foreground"
          strokeWidth={LINIE}
          x={BAND.x}
          y={y - BAND.h / 2}
          width={BAND.w}
          height={BAND.h}
          rx={2}
        />
      ))}

      {/* Bandseitensicherung: Bolzen zwischen den Bändern */}
      <rect
        className={klasse('bandseite', 'fill-area-muted stroke-foreground')}
        strokeWidth={LINIE}
        x={BOLZEN.x}
        y={BOLZEN.y}
        width={BOLZEN.w}
        height={BOLZEN.h}
        rx={2}
      />

      {/* Zusatzschloss oberhalb des Beschlags: Kasten und Riegel zur Zarge */}
      <rect
        className={klasse('zusatzschloss', 'fill-area-muted stroke-foreground')}
        strokeWidth={KONTUR}
        x={ZUSATZ.x}
        y={ZUSATZ.y}
        width={ZUSATZ.w}
        height={ZUSATZ.h}
        rx={3}
      />
      <rect
        className={klasse('zusatzschloss', 'fill-area-muted stroke-foreground')}
        strokeWidth={LINIE}
        x={RIEGEL.x}
        y={RIEGEL.y}
        width={RIEGEL.w}
        height={RIEGEL.h}
        rx={2}
      />

      {/* Schutzbeschlag: Drücker, Langschild, Rosette und Zylinder */}
      <path
        className={hervorgehoben('beschlag') ? 'stroke-area-strong' : 'stroke-foreground'}
        strokeWidth={KONTUR}
        d={`M${SCHILD.x} ${DRUECKER_Y}H${SCHILD.x - 34}`}
      />
      <rect
        className={klasse('beschlag', 'fill-area-muted stroke-foreground')}
        strokeWidth={KONTUR}
        x={SCHILD.x}
        y={SCHILD.y}
        width={SCHILD.w}
        height={SCHILD.h}
        rx={4}
      />
      <circle
        className={klasse('beschlag', 'fill-surface stroke-foreground')}
        strokeWidth={LINIE}
        cx={ROSETTE.x}
        cy={ROSETTE.y}
        r={ROSETTE.r}
      />
      <circle
        className={klasse('zylinder', 'fill-surface stroke-foreground')}
        strokeWidth={LINIE}
        cx={ZYLINDER.x}
        cy={ZYLINDER.y}
        r={ZYLINDER.r}
      />
      <path
        className="stroke-foreground"
        strokeWidth={LINIE}
        d={`M${ZYLINDER.x} ${ZYLINDER.y - 3.5}V${ZYLINDER.y + 3.5}`}
      />

      {/* Schließblech auf der Zarge */}
      <rect
        className={klasse('schliessblech', 'fill-surface stroke-foreground')}
        strokeWidth={LINIE}
        x={SCHLIESSBLECH.x}
        y={SCHLIESSBLECH.y}
        width={SCHLIESSBLECH.w}
        height={SCHLIESSBLECH.h}
      />

      {nummern && (
        <>
          {/* Führungslinien: waagerecht, ein Knick, dann waagerecht zur Legendenzeile */}
          {BAUTEILE.map((b, i) => (
            <path
              key={b.key}
              className={gedimmt(b.key) ? 'sm24-draw stroke-area opacity-30' : 'sm24-draw stroke-area'}
              pathLength={1}
              style={motionStyle(0.3 + i * 0.12, 0.8, { strokeDasharray: DRAW_DASHARRAY })}
              strokeWidth={LINIE}
              d={fuehrung(b)}
            />
          ))}

          {/* Legende: Ziffer in Mono, Name in Mono, ohne Kreis. Gedimmte Zeilen bleiben lesbar:
              keine Deckkraft auf dem Text, sondern die Schriftfarbe der Ruhestufe (Kontrast ≥ 4,5:1). */}
          {BAUTEILE.map((b, i) => (
            <g key={b.key} data-gedimmt={gedimmt(b.key) ? 'true' : undefined}>
              {/* Papierfarbener Rand um die Schrift: Rasterlinien laufen nicht durch die Legende.
                  Fläche aus breitem Strich, daher Zahl statt Strichstufe (D-010). */}
              <text
                className={`${gedimmt(b.key) ? 'fill-foreground-subtle' : 'fill-area-strong'} stroke-surface font-mono`}
                data-zeile
                fontSize={LEGENDE_SCHRIFT}
                fontWeight={600}
                paintOrder="stroke"
                strokeLinejoin="round"
                strokeWidth={4}
                x={legende(b).zahl}
                y={legende(b).y}
              >
                {i + 1}
              </text>
              <text
                className={`${gedimmt(b.key) ? 'fill-foreground-subtle' : 'fill-foreground-muted'} stroke-surface font-mono`}
                data-zeile
                fontSize={LEGENDE_SCHRIFT}
                paintOrder="stroke"
                strokeLinejoin="round"
                strokeWidth={4}
                x={legende(b).name}
                y={legende(b).y}
              >
                {b.name}
              </text>
            </g>
          ))}

          {/* Marken auf den Bauteilen: erscheinen gestaffelt; Abdunklung liegt außen,
              weil sm24-pop die Deckkraft animiert */}
          {BAUTEILE.map((b, i) => (
            <g key={b.key} className={gedimmt(b.key) ? 'opacity-30' : undefined}>
              <g className="sm24-pop" style={motionStyle(0.3 + i * 0.12)}>
                <circle
                  className="fill-area stroke-surface"
                  strokeWidth={LINIE}
                  cx={b.mx}
                  cy={b.my}
                  r={MARKE_R}
                />
                <text
                  className="fill-surface font-mono"
                  fontSize={MARKE_SCHRIFT}
                  fontWeight={600}
                  textAnchor="middle"
                  x={b.mx}
                  y={r(b.my + MARKE_SCHRIFT * 0.35)}
                >
                  {i + 1}
                </text>
              </g>
            </g>
          ))}
        </>
      )}
    </GrafikRahmen>
  );
}
