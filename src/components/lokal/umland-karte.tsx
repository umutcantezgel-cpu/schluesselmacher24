import { cn } from '@/lib/cn';
import { abbilden, beschriften, richtung, type Abbildung, type Rechteck } from '@/lib/lokal/karte';
import type { UmlandKreis } from '@/lib/lokal/typen';
import type { Koordinate } from '@/lib/orte/entfernung';
import { GrafikRahmen, KONTUR, LINIE, MITTELLINIE, Raster, kurztext, pfeilspitze, r } from '@/components/visual/generators/grafik-basis';
import { DRAW_DASHARRAY, motionStyle } from '@/components/visual/motion/motion-style';

/*
 * Umland eines Großstadt-Hubs als bemaßte Zeichnung (Auftrag „Lokal“, Datenmodul Karte): Stadtmitte, Kreis mit dem
 * Radius des Umland-Abschnitts, die Orte daraus als Punkte (gefüllt: kreisfreie Städte, offen: Städte in Kreisen) und
 * ein Pfeil in Richtung Werkstatt mit der Luftlinie. Schematisch, ohne Kartengrundlage, ohne Wappen oder Zeichen.
 * Die Zahlen stehen auch in der Tabelle des Umland-Abschnitts; die Zeichnung ersetzt sie nicht.
 */

const BREITE = 360;
const HOEHE = 300;
const MITTE = { x: 180, y: 150 };
const RADIUS = 100;
/** Schrift in Zeicheneinheiten: bei 320 px Breite etwa 14 px (wie EinsatzradiusZeichnung). */
const SCHRIFT = 16;
const PFEIL_LAENGE = 46;
/** Heller Rand um Beschriftungen, damit sie über Kreislinie und Raster lesbar bleiben. */
const HALO = { strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' } as const;

function erweitert(kasten: Rechteck, rand: number): Rechteck {
  return { x: kasten.x - rand, y: kasten.y - rand, breite: kasten.breite + 2 * rand, hoehe: kasten.hoehe + 2 * rand };
}

export interface UmlandKarteProps {
  stadt: string;
  stadtKoordinate: Koordinate;
  umland: UmlandKreis[];
  radiusKm: number;
  /** Untergrenze der Einwohnerzahl für Orte im Umland (für den Titel der Zeichnung). */
  mindestEinwohner: number;
  werkstatt: { ort: string; koordinate: Koordinate | null; km: number | null } | null;
  className?: string;
}

export function UmlandKarte({ stadt, stadtKoordinate, umland, radiusKm, mindestEinwohner, werkstatt, className }: UmlandKarteProps) {
  const abbildung: Abbildung = { mitte: MITTE, massstab: RADIUS / radiusKm, bezug: stadtKoordinate };
  const stadtName = kurztext(stadt, 18) ?? stadt;
  const orte = umland.flatMap((kreis) => kreis.orte.map((ort) => ({ ...ort, kreisfrei: kreis.kreisfrei, punkt: abbilden(abbildung, ort) })));

  // Pfeil zur Werkstatt: vom Kreisrand nach außen, Beschriftung am Ende (Ort, darunter die Luftlinie).
  const zurWerkstatt = werkstatt?.koordinate ? richtung(stadtKoordinate, werkstatt.koordinate) : null;
  const pfeil = zurWerkstatt
    ? {
        von: { x: r(MITTE.x + (RADIUS + 8) * zurWerkstatt.x), y: r(MITTE.y + (RADIUS + 8) * zurWerkstatt.y) },
        bis: { x: r(MITTE.x + (RADIUS + 8 + PFEIL_LAENGE) * zurWerkstatt.x), y: r(MITTE.y + (RADIUS + 8 + PFEIL_LAENGE) * zurWerkstatt.y) },
        winkel: (Math.atan2(-zurWerkstatt.y, zurWerkstatt.x) * 180) / Math.PI,
      }
    : null;
  const werkstattZeilen = werkstatt && pfeil ? [kurztext(werkstatt.ort, 16) ?? werkstatt.ort, werkstatt.km !== null ? `${werkstatt.km} km` : null].filter((z): z is string => Boolean(z)) : [];
  const werkstattText = pfeil && werkstattZeilen.length > 0 ? werkstattBeschriftung(pfeil.bis, zurWerkstatt!, werkstattZeilen) : null;

  // Beschriftungen: zuerst die Stadt, dann kreisfreie Städte nach Größe; was keinen Platz hat, entfällt.
  // Rand um die Werkstatt-Beschriftung, damit kein Ortsname direkt daneben steht und als ein Name gelesen wird.
  const belegt: Rechteck[] = werkstattText ? [erweitert(werkstattText.kasten, 10)] : [];
  const kandidaten = [
    { text: stadtName, punkt: MITTE },
    ...orte
      .filter((ort) => ort.kreisfrei)
      .sort((a, b) => b.einwohner - a.einwohner)
      .map((ort) => ({ text: kurztext(ort.name, 18) ?? ort.name, punkt: ort.punkt })),
  ];
  const beschriftungen = beschriften(kandidaten, { breite: BREITE, hoehe: HOEHE }, SCHRIFT, belegt);

  const titel = [
    `Schematische Zeichnung: ${stadt} und die Orte ab ${mindestEinwohner.toLocaleString('de-DE')} Einwohnern im Umkreis von ${radiusKm} km`,
    werkstatt && werkstatt.km !== null ? `Pfeil in Richtung unserer Werkstatt in ${werkstatt.ort}, ${werkstatt.km} km Luftlinie` : null,
  ]
    .filter(Boolean)
    .join('. ');

  return (
    <GrafikRahmen breite={BREITE} hoehe={HOEHE} title={titel} className={cn('w-full max-w-lg lg:max-w-none', className)}>
      <Raster breite={BREITE} hoehe={HOEHE} />
      <path
        d={`M${MITTE.x - RADIUS} ${MITTE.y}A${RADIUS} ${RADIUS} 0 1 1 ${MITTE.x + RADIUS} ${MITTE.y}A${RADIUS} ${RADIUS} 0 1 1 ${MITTE.x - RADIUS} ${MITTE.y}`}
        className="sm24-draw stroke-area"
        pathLength={1}
        strokeWidth={KONTUR}
        strokeDasharray={MITTELLINIE}
        style={motionStyle(0.1, 0.6, { strokeDasharray: DRAW_DASHARRAY })}
      />
      <text
        x={MITTE.x}
        y={MITTE.y - RADIUS - 8}
        textAnchor="middle"
        className="sm24-fade fill-foreground-muted font-mono"
        fontSize={SCHRIFT}
        style={motionStyle(0.6)}
      >
        {`r ${radiusKm} km`}
      </text>

      {orte.map((ort, index) =>
        ort.kreisfrei ? (
          <circle key={ort.schluessel} cx={r(ort.punkt.x)} cy={r(ort.punkt.y)} r={4} className="sm24-pop fill-foreground-muted" style={motionStyle(0.3 + index * 0.03)} />
        ) : (
          <circle
            key={ort.schluessel}
            cx={r(ort.punkt.x)}
            cy={r(ort.punkt.y)}
            r={3.5}
            className="sm24-pop fill-surface stroke-foreground-muted"
            strokeWidth={LINIE}
            style={motionStyle(0.3 + index * 0.03)}
          />
        ),
      )}

      <circle cx={MITTE.x} cy={MITTE.y} r={6} className="sm24-pop fill-area-strong" style={motionStyle(0)} />

      {pfeil && (
        <>
          <path
            d={`M${pfeil.von.x} ${pfeil.von.y}L${pfeil.bis.x} ${pfeil.bis.y}`}
            className="sm24-draw stroke-area-strong"
            pathLength={1}
            strokeWidth={LINIE}
            style={motionStyle(0.7, 0.28, { strokeDasharray: DRAW_DASHARRAY })}
          />
          <path d={pfeilspitze(pfeil.bis.x, pfeil.bis.y, -pfeil.winkel)} className="sm24-pop fill-area-strong" style={motionStyle(0.95)} />
        </>
      )}

      {beschriftungen.map((beschriftung, index) => (
        <text
          key={beschriftung.text}
          x={r(beschriftung.x)}
          y={r(beschriftung.y)}
          textAnchor={beschriftung.anker}
          className={cn('sm24-fade stroke-surface font-mono', index === 0 ? 'fill-foreground' : 'fill-foreground-muted')}
          {...HALO}
          fontSize={SCHRIFT}
          fontWeight={index === 0 ? 600 : undefined}
          style={motionStyle(0.2 + index * 0.05)}
        >
          {beschriftung.text}
        </text>
      ))}

      {werkstattText &&
        werkstattText.zeilen.map((zeile, index) => (
          <text
            key={zeile}
            x={werkstattText.x}
            y={werkstattText.y + index * (SCHRIFT + 2)}
            textAnchor={werkstattText.anker}
            className="sm24-pop fill-foreground-muted stroke-surface font-mono"
            {...HALO}
            fontSize={SCHRIFT}
            fontWeight={index === 0 ? 600 : undefined}
            style={motionStyle(0.95)}
          >
            {zeile}
          </text>
        ))}

    </GrafikRahmen>
  );
}

/** Beschriftung am Pfeilende, innerhalb der Fläche; der Kasten hält Ortsbeschriftungen fern. */
function werkstattBeschriftung(ende: { x: number; y: number }, u: { x: number; y: number }, zeilen: string[]) {
  const zeichenbreite = SCHRIFT * 0.62;
  const breite = Math.max(...zeilen.map((zeile) => zeile.length)) * zeichenbreite;
  const hoehe = zeilen.length * (SCHRIFT + 2);
  const anker: 'start' | 'end' | 'middle' = u.x > 0.3 ? 'end' : u.x < -0.3 ? 'start' : 'middle';
  const roh = anker === 'end' ? ende.x + 8 : anker === 'start' ? ende.x - 8 : ende.x;
  const links = anker === 'end' ? roh - breite : anker === 'start' ? roh : roh - breite / 2;
  const verschiebung = Math.min(0, BREITE - 4 - (links + breite)) + Math.max(0, 4 - links);
  const x = r(roh + verschiebung);
  const obenRoh = u.y >= 0 ? ende.y + 14 : ende.y - 14 - hoehe;
  const oben = Math.min(Math.max(obenRoh, 4), HOEHE - 4 - hoehe);
  const y = r(oben + SCHRIFT * 0.8);
  return { x, y, anker, zeilen, kasten: { x: links + verschiebung, y: oben, breite, hoehe } satisfies Rechteck };
}
