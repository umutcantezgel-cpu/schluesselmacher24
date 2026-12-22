import { GrafikRahmen, Raster, kerben, positionen, r } from '@/components/visual/generators/grafik-basis';

/*
 * Drei Schlüssel einer Anlage nach Rang (REQ-39): Generalhaupt-, Hauptgruppen- und Einzelschlüssel mit erfundener
 * Prägung auf dem Kopf. Technische Zeichnung in 4:3 statt der früheren Fotoreihe; keine Marke, kein echtes Profil.
 *
 * Schrift: 23 Einheiten. Bei 360 px Fensterbreite steht die Zeichnung 304 px breit: 23 × 304 / 480 ≈ 14,6 px.
 */

const BREITE = 480;
const HOEHE = 360;
export const HIERARCHIE_SCHRIFT = 23;
/** Strichstärke der technischen Zeichnung (DESIGN.md, `--icon-strich`). */
const STRICH = 1.75;

const KOPF = { breite: 116, hoehe: 76, links: 18, einzug: 26 };
const SPITZE = 456;

export const HIERARCHIE_TITEL =
  'Schlüssel einer Anlage nach Rang: Generalhauptschlüssel, Hauptgruppenschlüssel, Einzelschlüssel, mit erfundenen Nummern';

const STUFEN = [
  { praegung: 'GHS 1', name: 'Generalhauptschlüssel', tiefen: [3, 6, 4, 7, 5] },
  { praegung: 'HGS 1', name: 'Hauptgruppenschlüssel', tiefen: [6, 3, 7, 4, 6] },
  { praegung: '1.1', name: 'Einzelschlüssel', tiefen: [4, 7, 3, 6, 3] },
];

function Schluessel({ stufe, index }: { stufe: (typeof STUFEN)[number]; index: number }) {
  const x = KOPF.links + index * KOPF.einzug;
  const cy = 64 + index * 114;
  const schulter = x + KOPF.breite;
  const oben = cy + 2;
  const unten = cy + 28;
  // Einschnitte an der Unterkante, von rechts nach links gezeichnet.
  const kante = kerben(positionen(stufe.tiefen.length, schulter + 52, SPITZE - 44), stufe.tiefen, 5, 0.9)
    .map(([px, tiefe]) => `L${r(px)} ${r(unten - tiefe * 1.6)}`)
    .reverse()
    .join('');
  const naechster = cy + 114;
  return (
    <g>
      {index < STUFEN.length - 1 && (
        <path className="stroke-area" strokeWidth={STRICH} d={`M${x + 12} ${cy + KOPF.hoehe / 2}V${naechster}H${x + KOPF.einzug}`} />
      )}
      <path
        className="fill-surface stroke-area-strong"
        strokeWidth={STRICH}
        d={`M${schulter} ${oben}H${SPITZE - 14}L${SPITZE} ${oben + 12}L${SPITZE - 14} ${unten}${kante}L${schulter} ${unten}Z`}
      />
      <path className="stroke-area" strokeWidth={STRICH} d={`M${schulter + 14} ${oben + 7}H${SPITZE - 22}`} />
      <rect
        className={index === 0 ? 'fill-area-muted stroke-area-strong' : 'fill-surface stroke-area-strong'}
        strokeWidth={STRICH}
        x={x}
        y={cy - KOPF.hoehe / 2}
        width={KOPF.breite}
        height={KOPF.hoehe}
        rx={24}
      />
      <circle className="fill-surface stroke-area-strong" strokeWidth={STRICH} cx={x + 20} cy={cy} r={7} />
      <text className="fill-foreground font-mono" fontSize={HIERARCHIE_SCHRIFT} fontWeight={500} textAnchor="middle" x={x + 71} y={cy + 8}>
        {stufe.praegung}
      </text>
      <text className="fill-foreground" fontSize={HIERARCHIE_SCHRIFT} fontWeight={500} x={schulter + 10} y={cy - 12}>
        {stufe.name}
      </text>
    </g>
  );
}

export function SchluesselHierarchie({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-bild border border-border bg-surface">
        <GrafikRahmen breite={BREITE} hoehe={HOEHE} title={HIERARCHIE_TITEL}>
          <Raster breite={BREITE} hoehe={HOEHE} />
          {STUFEN.map((stufe, index) => (
            <Schluessel key={stufe.praegung} stufe={stufe} index={index} />
          ))}
        </GrafikRahmen>
      </div>
      <figcaption className="mt-2 text-caption text-foreground-muted">
        Auf dem Schlüsselkopf steht, zu welcher Stufe der Schlüssel gehört. Die Nummern sind erfunden.
      </figcaption>
    </figure>
  );
}
