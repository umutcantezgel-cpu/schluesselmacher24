import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { AKZENT, HILFSLINIE, LINIE, LINIE_STARK, Raster, r } from '@/components/visual/generators/grafik-basis';
import { DrawOn } from '@/components/visual/motion/draw-on';
import { InView } from '@/components/visual/motion/in-view';

import { fraeserLage, type FraeserLage } from './fraes-fortschritt';
import { BREITE, FRAES_BAHN, FRAES_FENSTER, FRAESER_HUB, FRAESER_RADIUS, HOEHE, kreis, type ZeichnungsArt } from './fraes-geometrie';
import { MOTIVE, motivFenster, type StrichArt } from './fraes-motive';

/*
 * Zeichnungen der Fräs-Szene in zwei Fassungen aus denselben Motiven:
 * - `SchrittZeichnung` steht über dem Text jedes Schritts (Telefon, „ruhig“, ohne JavaScript) und zeichnet
 *   sich beim Erscheinen über `DrawOn` (CSS, B-27); ruhig und ohne JavaScript steht sie sofort vollständig.
 * - `BuehnenRahmen` ist die Bühne ab 1024 px: alle Motive übereinander, ihre Linien tragen ihr Zeitfenster,
 *   die Bühne (`FraesBuehne`) setzt daraus beim Scrollen `stroke-dashoffset`. Vom Server kommt sie
 *   ungezeichnet (Strichversatz 1, Fräser verborgen), damit vor dem ersten Stand nichts fertig aufblitzt;
 *   sichtbar ist sie nur bei `html[data-bewegung="an"]` (Startskript) ab 1024 px. Ohne Skript und bei
 *   „ruhig“ fehlt sie, dort stehen die Zeichnungen der Schritte vollständig.
 * Linien in Markenblau, Haar- und Maßlinien heller; Orange nur am Schnitt des Fräsers, solange er schneidet.
 */

const STIL: Record<StrichArt, { klasse: string; breite: number }> = {
  kontur: { klasse: 'stroke-accent', breite: LINIE_STARK },
  linie: { klasse: 'stroke-accent', breite: LINIE },
  haar: { klasse: 'stroke-accent/45', breite: HILFSLINIE },
  mass: { klasse: 'stroke-accent/70', breite: HILFSLINIE },
};

/** Ruhelage des Fräsers nach dem Schnitt: unter dem Ende der Zahnkante abgesetzt. */
export const FRAESER_RUHE = fraeserLage(1, FRAES_BAHN, FRAES_FENSTER, FRAESER_RADIUS, FRAESER_HUB);
/** Lage vor dem Zeichnen (Stand 0): unter der Kante, noch verborgen; so beginnt die Bühne. */
const FRAESER_START = fraeserLage(0, FRAES_BAHN, FRAES_FENSTER, FRAESER_RADIUS, FRAESER_HUB);

/** Zähne am Rand des Fräserrads, zwölf kurze Striche nach außen. */
const ZAEHNE = Array.from({ length: 12 }, (_, i) => {
  const w = (i * Math.PI) / 6;
  const [c, s] = [Math.cos(w), Math.sin(w)];
  return `M${r(c * FRAESER_RADIUS)} ${r(s * FRAESER_RADIUS)}L${r(c * (FRAESER_RADIUS + 4))} ${r(s * (FRAESER_RADIUS + 4))}`;
}).join('');

/** Schnittstelle oben am Rad und zwei Späne nach hinten; steht nur auf der Bühne. */
const SCHNITT = 'M-9 -20A22 22 0 0 1 9 -20M-6 -25l-8 -7M-11 -23l-10 -2';

function Flaeche({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${BREITE} ${HOEHE}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      className="block h-full w-full fill-none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function Raster30() {
  return <Raster breite={BREITE} hoehe={HOEHE} className="stroke-accent/10" />;
}

/**
 * Fräserrad. Die äußere Gruppe trägt die Lage als SVG-Attribut, die innere die Drehung; die Einblendung von
 * `DrawOn` sitzt eine Ebene darüber, damit ihr CSS-Transform die Lage nicht überschreibt.
 */
function FraeserRad({ lage, buehne = false }: { lage: FraeserLage; buehne?: boolean }) {
  return (
    <g
      data-fraeser={buehne ? '' : undefined}
      transform={`translate(${lage.x} ${lage.y})`}
      className={buehne ? 'transition-opacity duration-quick' : undefined}
      style={lage.sichtbar ? undefined : { opacity: 0 }}
    >
      <g data-rad={buehne ? '' : undefined} transform={`rotate(${lage.drehung})`}>
        <path d={kreis(0, 0, FRAESER_RADIUS)} className="stroke-accent" strokeWidth={LINIE} />
        <path d={ZAEHNE} className="stroke-accent" strokeWidth={LINIE} />
        <path d={`M0 ${6 - FRAESER_RADIUS}V${FRAESER_RADIUS - 6}M${6 - FRAESER_RADIUS} 0H${FRAESER_RADIUS - 6}`} className="stroke-accent/45" strokeWidth={HILFSLINIE} />
      </g>
      {buehne && (
        /* Signal-Orange über die Variable, wie die Signalkante der Übergangsblende (uebergaenge.css). */
        <path data-kontakt="" d={SCHNITT} strokeWidth={AKZENT} style={{ stroke: 'oklch(var(--primary))', opacity: 0 }} />
      )}
    </g>
  );
}

/** Dauer je Linie und Staffel: Eine Zeichnung steht nach höchstens 1,6 s (K-007, B-27). */
const DAUER = 0.7;
const STAFFEL_GESAMT = 0.85;

/** Zeichnung über dem Text eines Schritts; zeichnet sich beim Erscheinen, ruhig steht sie sofort. */
export function SchrittZeichnung({ art, className }: { art: ZeichnungsArt; className?: string }) {
  const motiv = MOTIVE[art];
  const anzahl = motiv.striche.length + (motiv.fraeser ? 1 : 0);
  const staffel = anzahl > 1 ? Math.min(0.1, STAFFEL_GESAMT / (anzahl - 1)) : 0;
  return (
    <div className={cn('aspect-[4/3] w-full max-w-md overflow-hidden rounded-bild border border-border bg-surface', className)}>
      <InView className="h-full">
        <Flaeche>
          <Raster30 />
          <DrawOn stagger={staffel} duration={DAUER}>
            {motiv.striche.map((strich, i) => (
              <path key={i} d={strich.d} className={STIL[strich.art].klasse} strokeWidth={STIL[strich.art].breite} />
            ))}
            {motiv.fraeser && (
              <g>
                <FraeserRad lage={FRAESER_RUHE} />
              </g>
            )}
          </DrawOn>
        </Flaeche>
      </InView>
    </div>
  );
}

/** Ein Motiv auf der Bühne: Hülle für Kamera und Überblendung, Linien mit Zeitfenster, ungezeichnet. */
function BuehnenBild({ art, aktiv }: { art: ZeichnungsArt; aktiv: boolean }) {
  const motiv = MOTIVE[art];
  const fenster = motivFenster(motiv);
  return (
    <div
      data-fraes-bild=""
      data-art={art}
      data-aktiv={aktiv ? 'true' : 'false'}
      className="absolute inset-0 origin-top-left opacity-0 transition-opacity duration-base ease-standard data-[aktiv=true]:opacity-100"
    >
      <Flaeche>
        {motiv.striche.map((strich, i) => (
          <path
            key={i}
            d={strich.d}
            data-strich=""
            data-von={fenster[i][0]}
            data-bis={fenster[i][1]}
            pathLength={1}
            strokeDasharray="1 2"
            strokeDashoffset={1}
            className={STIL[strich.art].klasse}
            strokeWidth={STIL[strich.art].breite}
          />
        ))}
        {motiv.fraeser && <FraeserRad lage={FRAESER_START} buehne />}
      </Flaeche>
    </div>
  );
}

/** Weiße Bühne mit Zeichenraster; das Raster steht still, die Motive darüber fahren mit der Kamera. */
export function BuehnenRahmen({ arten }: { arten: readonly ZeichnungsArt[] }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-bild border border-border bg-surface">
      <div className="absolute inset-0">
        <Flaeche>
          <Raster30 />
        </Flaeche>
      </div>
      {arten.map((art, i) => (
        <BuehnenBild key={i} art={art} aktiv={i === 0} />
      ))}
    </div>
  );
}
