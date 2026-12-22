import {
  GrafikRahmen,
  HILFSLINIE,
  KONTUR,
  LINIE,
  Raster,
  r,
} from '@/components/visual/generators/grafik-basis';
import { GEHAEUSE, HALM_OBEN, HALM_UNTEN, REIDE } from '@/components/visual/generators/stiftzuhaltung';

/*
 * Eigene Zeichnungen für die Schnittansicht (REQ-33), Format 480 × 270 wie der Schnitt durch die Stiftzuhaltung:
 * - `StiftzylinderAussen`: dieselbe Kontur wie `StiftzuhaltungGrafik`, von außen, der Schlüssel steckt.
 * - `ModulzylinderAussen` und `ModulzylinderSchnitt`: Doppelzylinder aus Modulen auf einem Steg aus Stahl (REQ-25).
 * Schema ohne Maße und ohne Marken (R12). Schrift: 22 Einheiten × 318 px / 480 ≈ 14,6 px bei 360 px Fensterbreite.
 */

const BREITE = 480;
const HOEHE = 270;
const SCHRIFT = 22;

/** Rundung des Körpers: feine Längslinien, zum Rand hin dichter. */
const MANTEL = [112, 124, 196, 208] as const;
/** Kante zwischen Flansch (mit den Federn) und rundem Körper. */
const FLANSCH = 104;

export function StiftzylinderAussen({ title, className }: { title: string; className?: string }) {
  const rechts = GEHAEUSE.x + GEHAEUSE.b;
  const reideEnde = REIDE.x + REIDE.b;
  return (
    <GrafikRahmen breite={BREITE} hoehe={HOEHE} title={title} className={className}>
      <Raster breite={BREITE} hoehe={HOEHE} />
      <path
        className="fill-surface stroke-foreground"
        strokeWidth={KONTUR}
        d={`M${reideEnde} ${HALM_OBEN}H${GEHAEUSE.x}V${HALM_UNTEN}H${reideEnde}Z`}
      />
      <rect
        className="fill-area-muted stroke-foreground"
        strokeWidth={KONTUR}
        x={REIDE.x}
        y={REIDE.y}
        width={REIDE.b}
        height={REIDE.h}
        rx={REIDE.radius}
      />
      <circle className="fill-surface stroke-foreground" strokeWidth={LINIE} cx={REIDE.x + REIDE.b / 2} cy={REIDE.y + 22} r={8} />
      <rect
        className="fill-surface-muted stroke-foreground"
        strokeWidth={KONTUR}
        x={GEHAEUSE.x}
        y={GEHAEUSE.y}
        width={GEHAEUSE.b}
        height={GEHAEUSE.h}
        rx={GEHAEUSE.radius}
      />
      <path className="stroke-foreground-muted" strokeWidth={LINIE} d={`M${GEHAEUSE.x} ${FLANSCH}H${rechts}`} />
      <path
        className="stroke-border-strong"
        strokeWidth={HILFSLINIE}
        d={MANTEL.map((y) => `M${GEHAEUSE.x + 10} ${y}H${rechts - 10}`).join('')}
      />
    </GrafikRahmen>
  );
}

/* ---------- Doppelzylinder aus Modulen (Einheiten der Zeichenfläche) ------------------------------------------- */

const KOERPER = { links: 70, rechts: 410, oben: 54, unten: 204, radius: 8 };
const MITTE = (KOERPER.links + KOERPER.rechts) / 2;
/** Ausschnitt für den Schließbart. */
const SPALT = { halb: 22, tief: 140 };
/** Kante zwischen rundem Körper und Steg des Profils. */
const PROFIL_KANTE = 128;
/** Fugen zwischen den Modulen, je Seite gleich. */
const FUGEN = [126, 172, 308, 354] as const;
const STAHLSTEG = { x: 92, y: 158, b: 296, h: 28 };
const SCHRAUBE = { y: 172, r: 9 };

/** Umriss des Doppelzylinders mit Ausschnitt in der Mitte. */
const UMRISS = [
  `M${KOERPER.links + KOERPER.radius} ${KOERPER.oben}H${MITTE - SPALT.halb}V${SPALT.tief}H${MITTE + SPALT.halb}V${KOERPER.oben}`,
  `H${KOERPER.rechts - KOERPER.radius}a${KOERPER.radius} ${KOERPER.radius} 0 0 1 ${KOERPER.radius} ${KOERPER.radius}`,
  `V${KOERPER.unten - KOERPER.radius}a${KOERPER.radius} ${KOERPER.radius} 0 0 1 ${-KOERPER.radius} ${KOERPER.radius}`,
  `H${KOERPER.links + KOERPER.radius}a${KOERPER.radius} ${KOERPER.radius} 0 0 1 ${-KOERPER.radius} ${-KOERPER.radius}`,
  `V${KOERPER.oben + KOERPER.radius}a${KOERPER.radius} ${KOERPER.radius} 0 0 1 ${KOERPER.radius} ${-KOERPER.radius}Z`,
].join('');

/** Schließbart im Ausschnitt: dreht beim Schließen den Riegel. */
function Schliessbart() {
  return (
    <path
      className="fill-area stroke-area-strong"
      strokeWidth={LINIE}
      d={`M${MITTE - 15} 80a15 15 0 0 1 30 0V122a15 15 0 0 1 -30 0Z`}
    />
  );
}

function Schraubenloch() {
  return <circle className="fill-surface stroke-foreground" strokeWidth={LINIE} cx={MITTE} cy={SCHRAUBE.y} r={SCHRAUBE.r} />;
}

export function ModulzylinderAussen({ title, className }: { title: string; className?: string }) {
  return (
    <GrafikRahmen breite={BREITE} hoehe={HOEHE} title={title} className={className}>
      <Raster breite={BREITE} hoehe={HOEHE} />
      <path className="fill-surface-muted stroke-foreground" strokeWidth={KONTUR} d={UMRISS} />
      <path
        className="stroke-foreground-muted"
        strokeWidth={LINIE}
        d={`M${KOERPER.links} ${PROFIL_KANTE}H${MITTE - SPALT.halb}M${MITTE + SPALT.halb} ${PROFIL_KANTE}H${KOERPER.rechts}`}
      />
      <path
        className="stroke-border-strong"
        strokeWidth={HILFSLINIE}
        d={[64, 76, 118]
          .map((y) => `M${KOERPER.links + 10} ${y}H${MITTE - SPALT.halb - 6}M${MITTE + SPALT.halb + 6} ${y}H${KOERPER.rechts - 10}`)
          .join('')}
      />
      <Schliessbart />
      <Schraubenloch />
    </GrafikRahmen>
  );
}

export function ModulzylinderSchnitt({ title, className }: { title: string; className?: string }) {
  return (
    <GrafikRahmen breite={BREITE} hoehe={HOEHE} title={title} className={className}>
      <Raster breite={BREITE} hoehe={HOEHE} />
      <path className="fill-area-soft stroke-foreground" strokeWidth={KONTUR} d={UMRISS} />
      <path
        className="stroke-foreground"
        strokeWidth={LINIE}
        d={FUGEN.map((x) => `M${x} ${KOERPER.oben}V${KOERPER.unten}`).join('')}
      />
      <Schliessbart />
      {/* Der Steg aus Stahl läuft durch alle Module und trägt sie; dunkler als der Körper. */}
      <rect
        data-stahlsteg=""
        className="fill-foreground-muted stroke-foreground"
        strokeWidth={KONTUR}
        x={STAHLSTEG.x}
        y={STAHLSTEG.y}
        width={STAHLSTEG.b}
        height={STAHLSTEG.h}
        rx={3}
      />
      <Schraubenloch />
      <g className="fill-foreground font-semibold" fontSize={SCHRIFT} textAnchor="middle">
        <text x={r((KOERPER.links + MITTE - SPALT.halb) / 2)} y={KOERPER.oben - 14}>
          Module
        </text>
        <text x={r((MITTE + SPALT.halb + KOERPER.rechts) / 2)} y={KOERPER.oben - 14}>
          Module
        </text>
        <text x={MITTE} y={HOEHE - 18}>
          Steg aus Stahl
        </text>
      </g>
      <path className="stroke-foreground-muted" strokeWidth={HILFSLINIE} d={`M${MITTE + 44} ${HOEHE - 38}V${STAHLSTEG.y + STAHLSTEG.h}`} />
    </GrafikRahmen>
  );
}
