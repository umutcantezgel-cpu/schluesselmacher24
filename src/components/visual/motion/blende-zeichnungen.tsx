import type { CSSProperties, ReactNode } from 'react';

import type { Uebergang } from '@/lib/uebergang';

/*
 * Strichzeichnungen der Übergangsblende (A-187): je Rubrik ihr Handwerk, 320 × 200 wie die Zeichnung im Eingang.
 * Linien zeichnen sich per stroke-dashoffset (`pathLength` 1), Teile bewegen sich nur per transform; Zeitpunkte
 * stehen als `--v` (ab dem Beginn der Bühne), Wege als `--von`/`--nach` (uebergaenge.css). Farben über `data-ton`:
 * ohne Angabe Schrift, `akzent` Markenblau, `signal` Orange (ein Element je Zeichnung), `leise` Hilfslinie.
 */

type Ton = 'akzent' | 'signal' | 'leise';

function stil(werte: Record<string, string | number>): CSSProperties {
  return werte as CSSProperties;
}

function Linie({ d, v = 0, ton, dick }: { d: string; v?: number; ton?: Ton; dick?: boolean }) {
  return (
    <path
      d={d}
      pathLength={1}
      className="sm24-blende-linie"
      data-ton={ton}
      data-dick={dick ? '' : undefined}
      style={stil({ '--v': `${v}ms` })}
    />
  );
}

/** Kreis als Pfad, damit er sich wie jede Linie zeichnet. */
function kreis(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

function Punkt({ x, y, r = 5, v, ton }: { x: number; y: number; r?: number; v: number; ton?: Ton }) {
  return <circle cx={x} cy={y} r={r} className="sm24-blende-punkt" data-ton={ton} style={stil({ '--v': `${v}ms` })} />;
}

/** Bewegte Gruppe: von `von` nach `nach` (Standard: an ihren Platz). */
function Weg({
  children,
  v,
  von = 'none',
  nach = 'none',
  dauer = 520,
  kurve,
  ursprung,
  mitte,
  ein,
}: {
  children: ReactNode;
  v: number;
  von?: string;
  nach?: string;
  dauer?: number;
  kurve?: string;
  /** Drehpunkt im Raster der Zeichnung, etwa `160px 78px`. */
  ursprung?: string;
  /** Drehpunkt in der eigenen Mitte (für Teile in verschobenen Gruppen). */
  mitte?: boolean;
  ein?: boolean;
}) {
  const werte: Record<string, string> = { '--v': `${v}ms`, '--von': von, '--nach': nach, '--d': `${dauer}ms` };
  if (kurve) werte['--k'] = kurve;
  if (ein) werte['--von-deckkraft'] = '0';
  if (ursprung) werte.transformOrigin = ursprung;
  if (mitte) Object.assign(werte, { transformBox: 'fill-box', transformOrigin: 'center' });
  return (
    <g className="sm24-blende-weg" style={stil(werte)}>
      {children}
    </g>
  );
}

const SCHLUESSEL = (
  <>
    <Linie d={kreis(78, 100, 34)} />
    <Linie d={kreis(78, 100, 10)} ton="akzent" v={140} />
    <Linie d="M112 88H256L276 100L256 112H240L232 124L224 112H206L198 126L190 112H172L164 122L156 112H112" v={120} />
    <Linie d="M120 100H246" ton="signal" v={320} />
  </>
);

const FUNKSCHLUESSEL = (
  <Weg v={0} von="translateX(36px)" ein dauer={560}>
    <Linie d="M14 86H40M4 100H40M14 114H40" ton="leise" v={240} />
    <Linie d="M58 72a22 22 0 0 1 22-22H128a22 22 0 0 1 22 22V128a22 22 0 0 1-22 22H80a22 22 0 0 1-22-22Z" />
    <Linie d={kreis(86, 84, 9)} ton="akzent" v={200} />
    <Linie d={kreis(122, 84, 9)} ton="akzent" v={240} />
    <Linie d="M92 112h24a6 6 0 0 1 0 12h-24a6 6 0 0 1 0-12Z" ton="akzent" v={280} />
    <Linie d="M150 90H262a10 10 0 0 1 0 20H150" v={180} />
    <Linie d="M160 100C172 92 184 108 196 100S220 92 232 100S250 106 258 100" ton="akzent" v={360} />
    <Linie d="M88 36Q104 24 120 36M78 26Q104 6 130 26" ton="signal" v={460} />
  </Weg>
);

const FRAESEN = (
  <>
    <Linie d="M36 70a30 30 0 1 0 0 60" />
    <Linie d="M36 84H262L280 100" v={60} />
    <Linie d="M44 100H250" ton="akzent" v={160} />
    <Linie d="M36 116H100L110 126L120 116H142L152 128L162 116H180L192 132L204 116H224L234 130L244 116H262L280 100" ton="signal" v={220} />
    <Weg v={220} von="translateX(0)" nach="translateX(150px)" dauer={520} kurve="linear">
      <g transform="translate(100 156)">
        <Weg v={220} nach="rotate(300deg)" dauer={520} kurve="linear" mitte>
          <Linie d={kreis(0, 0, 20)} />
          <Linie d="M0-20V20M-20 0H20" ton="leise" v={80} />
        </Weg>
      </g>
    </Weg>
  </>
);

const ZYLINDER = (
  <>
    <Linie d="M140 105.5A34 34 0 1 1 180 105.5V150a8 8 0 0 1-8 8H148a8 8 0 0 1-8-8Z" />
    <Linie d={kreis(160, 78, 24)} ton="akzent" v={160} />
    <Linie d="M160 60V70L154 76L162 82L156 88V96" v={300} />
    <Linie d="M152 120H168M152 132H168M152 144H168" ton="leise" v={360} />
    <Weg v={420} von="rotate(-120deg)" dauer={620} ursprung="160px 78px">
      <Linie d="M130 78A30 30 0 0 1 160 48" ton="signal" v={420} />
    </Weg>
  </>
);

const PLAN_X = [96, 128, 160, 192, 224];
const PLAN_Y = [56, 88, 120, 152];
/** Zeile 0 ist der Hauptschlüssel (schließt alles), darunter Gruppen. */
const PLAN_PUNKTE: [number, number][] = [
  [0, 0], [1, 0], [2, 0], [3, 0], [4, 0],
  [0, 1], [1, 1],
  [2, 2], [3, 2],
  [3, 3], [4, 3],
];

const SCHLIESSPLAN = (
  <>
    <Linie d="M80 40H240M80 72H240M80 104H240M80 136H240M80 168H240" ton="leise" />
    <Linie d="M80 40V168M112 40V168M144 40V168M176 40V168M208 40V168M240 40V168" ton="leise" v={80} />
    <Linie d="M90 34V20h12v14M122 34V20h12v14M154 34V20h12v14M186 34V20h12v14M218 34V20h12v14" ton="akzent" v={160} />
    <Linie d={`${kreis(56, 56, 5)}M61 56H72${kreis(56, 88, 5)}M61 88H72${kreis(56, 120, 5)}M61 120H72${kreis(56, 152, 5)}M61 152H72`} ton="akzent" v={200} />
    {PLAN_PUNKTE.map(([x, y], i) => (
      <Punkt key={`${x}-${y}`} x={PLAN_X[x]} y={PLAN_Y[y]} v={340 + i * 34} ton={y === 0 ? 'signal' : 'akzent'} />
    ))}
  </>
);

const LESER = (
  <>
    <Linie d="M136 36H184a12 12 0 0 1 12 12V152a12 12 0 0 1-12 12H136a12 12 0 0 1-12-12V48a12 12 0 0 1 12-12Z" />
    <Linie d="M150 74a12 12 0 0 1 0 24M156 66a20 20 0 0 1 0 40M162 58a28 28 0 0 1 0 56" ton="akzent" v={200} />
    <Weg v={160} von="translateX(48px)" ein dauer={560}>
      <Linie d="M224 76H266a6 6 0 0 1 6 6V110a6 6 0 0 1-6 6H224a6 6 0 0 1-6-6V82a6 6 0 0 1 6-6Z" v={160} />
      <Linie d="M228 88h12v10h-12Z" ton="akzent" v={300} />
    </Weg>
    <Weg v={300} von="translateY(0)" nach="translateY(104px)" dauer={560} kurve="var(--kurve-draw)">
      <Linie d="M116 48H204" ton="akzent" v={300} dick />
    </Weg>
    <Punkt x={160} y={140} r={4} v={700} ton="signal" />
  </>
);

const TUER = (
  <>
    <Linie d="M104 186V22H216V186" />
    <Linie d="M114 186V32H206V186" ton="akzent" v={140} />
    <Linie d="M126 46H194V100H126ZM126 116H194V170H126Z" ton="leise" v={260} />
    <Linie d="M184 92a5 5 0 0 1 10 0V140a5 5 0 0 1-10 0Z" v={320} />
    <Linie d={kreis(189, 128, 3)} v={400} />
    <Weg v={560} nach="rotate(-24deg)" dauer={260} kurve="var(--kurve-standard)" ursprung="189px 104px">
      <Linie d="M189 104H156" ton="signal" v={380} dick />
    </Weg>
  </>
);

const RIEGEL = (
  <>
    <Weg v={360} von="translateX(-64px)" dauer={240} kurve="cubic-bezier(0.55, 0, 0.9, 0.3)">
      <Linie d="M168 88H236V112H168" ton="signal" v={200} dick />
    </Weg>
    <path d="M60 64H176V136H60Z" className="sm24-blende-deckel" />
    <Linie d="M60 64H176V136H60Z" />
    <Linie d={`${kreis(100, 92, 10)}M94 100V116h12V100`} ton="akzent" v={180} />
    <Linie d="M240 68V132H254V68Z" v={240} />
    <Weg v={600} von="scale(0.4)" ein dauer={200} ursprung="262px 100px">
      <Linie d="M262 82l12-8M264 100h14M262 118l12 8" ton="signal" v={600} />
    </Weg>
  </>
);

const KALENDER_X = [112, 138, 164, 190, 216];
const KALENDER_Y = [96, 120, 144];

const KALENDER = (
  <>
    <Linie d="M100 44H220a8 8 0 0 1 8 8V164a8 8 0 0 1-8 8H100a8 8 0 0 1-8-8V52a8 8 0 0 1 8-8Z" />
    <Linie d="M92 74H228" v={140} />
    <Linie d="M124 32V56M196 32V56" ton="akzent" v={100} dick />
    {KALENDER_Y.flatMap((y, j) =>
      KALENDER_X.map((x, i) => <Punkt key={`${x}-${y}`} x={x} y={y} r={3} v={240 + (j * 5 + i) * 22} ton="leise" />),
    )}
    <Linie d={kreis(190, 120, 11)} ton="signal" v={560} />
  </>
);

const BUCH = (
  <>
    <Linie d="M160 60C134 48 104 46 68 54V158C104 150 134 152 160 164" />
    <Linie d="M160 60C186 48 216 46 252 54V158C216 150 186 152 160 164" v={80} />
    <Linie d="M160 60V164" ton="akzent" v={160} />
    <Linie d="M84 76L146 80M84 92L146 96M84 108L146 112M84 124L132 127" ton="leise" v={260} />
    <Linie d="M174 80L236 76M174 96L236 92M174 112L236 108M174 128L220 125" ton="leise" v={340} />
    <Linie d="M214 50V92L222 85L230 92V50" ton="signal" v={460} />
  </>
);

const TASCHE = (
  <>
    <Linie d="M112 78H208L200 164H120Z" />
    <Linie d="M140 78V66a20 20 0 0 1 40 0V78" ton="akzent" v={100} />
    <Linie d="M142 118L156 132L180 106" ton="signal" v={200} dick />
  </>
);

export const BLENDE_ZEICHNUNG: Readonly<Record<Uebergang, ReactNode>> = {
  start: SCHLUESSEL,
  fahrt: FUNKSCHLUESSEL,
  fraesen: FRAESEN,
  trennlinie: ZYLINDER,
  schliessplan: SCHLIESSPLAN,
  scan: LESER,
  tuer: TUER,
  riegel: RIEGEL,
  kalender: KALENDER,
  blaettern: BUCH,
  kasse: TASCHE,
};
