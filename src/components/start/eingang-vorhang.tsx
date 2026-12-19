import type { CSSProperties } from 'react';

/*
 * Eingangsvorhang der Startseite (A-176, neu gefasst in A-187): bei jedem Einstieg von außen deckt die dunkle Fläche
 * den Bildschirm. Darauf zeichnet sich ein Profilzylinder im Schnitt, der Schlüssel fährt ein und hebt die Stifte
 * gestaffelt auf die Trennlinie; die Linie blitzt orange auf, die Wortmarke steigt aus der Maske, und der Vorhang
 * öffnet sich genau an der Trennlinie: obere Hälfte nach oben, untere nach unten (gut 2 s).
 * Beide Hälften tragen dieselbe Zeichnung, oben bis zur Trennlinie, unten ab ihr; so teilt sich das Bild selbst.
 * Gesteuert nur über CSS (eingang.css) und die Klasse `sm24-intro`, die `INTROSKRIPT` vor dem ersten Rendern setzt:
 * ohne Klasse (Neu laden, Zurück, Sprung von einer eigenen Seite, „ruhig“, ohne JavaScript) bleibt er unsichtbar und
 * kostet nichts. Eine Berührung, eine Taste oder Scrollen nimmt ihn sofort weg. Rein dekorativ: `aria-hidden`, keine
 * Links, kein Fokus; der Inhalt darunter steht vollständig im HTML und wird nicht verzögert geladen.
 */

/** Mitte der Stiftkammern (x) und Länge der Kernstifte; die Schlüsselkerben folgen daraus. */
const KAMMERN = [100, 140, 180, 220, 260] as const;
const KERNSTIFT = [18, 26, 14, 22, 30] as const;
/** Trennlinie zwischen Gehäuse und Kern: genau die Mitte der Zeichnung (viewBox 0 0 320 200). */
const TRENNLINIE = 100;
/** Rücken des Schlüssels zwischen den Kerben. */
const RUECKEN = 112;

/** Schlüsselbart von der Schulter bis zur Spitze: Kerben unter jeder Kammer, so tief wie der Kernstift lang ist. */
const SCHLUESSEL =
  `M44 150V126L58 ${RUECKEN}` +
  KAMMERN.map((x, i) => `L${x - 14} ${RUECKEN}L${x - 5} ${TRENNLINIE + KERNSTIFT[i]}L${x + 5} ${TRENNLINIE + KERNSTIFT[i]}L${x + 14} ${RUECKEN}`).join('') +
  'L290 128V150Z';

/** Feder über dem Gehäusestift: Zickzack von der Kammerdecke (y 30) bis zum Stift in Ruhe (y 86). */
function feder(x: number) {
  const punkte = Array.from({ length: 9 }, (_, i) => `${i % 2 ? x + 5 : x - 5} ${30 + i * 7}`);
  return `M${x} 30L${punkte.join('L')}L${x} 86`;
}

function verzug(ms: number): CSSProperties {
  return { '--auftakt-verzug': `${ms}ms` } as CSSProperties;
}

function Szene() {
  return (
    <svg viewBox="0 0 320 200" className="sm24-auftakt-szene" focusable="false">
      <g fill="none" strokeWidth={2} strokeLinejoin="round" className="text-foreground" stroke="currentColor">
        {/* Gehäuse und Kern */}
        <rect x={56} y={22} width={236} height={156} rx={8} pathLength={1} className="sm24-auftakt-linie" style={verzug(0)} />
        <rect x={56} y={TRENNLINIE} width={236} height={58} pathLength={1} className="sm24-auftakt-linie" style={verzug(120)} />
        {/* Kammern: Bohrung durch Gehäuse und Kern bis zum Schlüsselkanal */}
        {KAMMERN.map((x, i) => (
          <path key={x} d={`M${x - 7} 30V${RUECKEN}M${x + 7} 30V${RUECKEN}M${x - 7} 30H${x + 7}`} pathLength={1} className="sm24-auftakt-linie" style={verzug(220 + i * 40)} />
        ))}
      </g>
      {/* Trennlinie: gestrichelt, beim „Klick“ orange */}
      <line x1={40} x2={308} y1={TRENNLINIE} y2={TRENNLINIE} strokeWidth={1.5} strokeDasharray="4 5" className="sm24-auftakt-ein text-foreground-subtle" stroke="currentColor" style={verzug(300)} />
      <line x1={40} x2={308} y1={TRENNLINIE} y2={TRENNLINIE} strokeWidth={3} className="sm24-auftakt-blitz" stroke="currentColor" />
      {/* Federn und Stifte; die Stifte stehen hier gehoben, CSS setzt sie bis zum Heben 12 Einheiten tiefer */}
      <g fill="none" strokeWidth={1.5} className="text-foreground-muted" stroke="currentColor">
        {KAMMERN.map((x, i) => (
          <path key={x} d={feder(x)} className="sm24-auftakt-feder" style={verzug(820 + i * 60)} />
        ))}
      </g>
      <g strokeWidth={2} strokeLinejoin="round" className="text-accent" stroke="currentColor">
        {KAMMERN.map((x, i) => (
          <g key={x} className="sm24-auftakt-stift" style={verzug(820 + i * 60)}>
            <rect x={x - 6} y={TRENNLINIE - 26} width={12} height={26} rx={1.5} className="sm24-auftakt-gehaeusestift" />
            <path d={`M${x - 6} ${TRENNLINIE}H${x + 6}V${TRENNLINIE + KERNSTIFT[i] - 5}L${x} ${TRENNLINIE + KERNSTIFT[i]}L${x - 6} ${TRENNLINIE + KERNSTIFT[i] - 5}Z`} className="sm24-auftakt-kernstift" />
          </g>
        ))}
      </g>
      {/* Schlüssel: Reide links vor dem Zylinder, Bart im Kern; deckt die Stiftspitzen ab, solange sie ruhen */}
      <g className="sm24-auftakt-schluessel text-foreground" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
        <path d={SCHLUESSEL} className="sm24-auftakt-bart" />
        <rect x={4} y={110} width={42} height={46} rx={10} className="sm24-auftakt-bart" />
        <circle cx={22} cy={133} r={7} fill="none" />
      </g>
    </svg>
  );
}

export function EingangVorhang() {
  return (
    <div aria-hidden="true" className="sm24-vorhang">
      <div className="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="oben">
        <Szene />
        <span className="sm24-auftakt-kante" />
      </div>
      <div className="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="unten">
        <Szene />
        <span className="sm24-auftakt-kante" />
        <span className="sm24-auftakt-marke sm24-maske">
          <span className="sm24-vorhang-marke block whitespace-nowrap font-display font-bold tracking-tight text-foreground">
            SCHLÜSSELMACHER<span className="text-wortmarke-24">24</span>
          </span>
        </span>
      </div>
    </div>
  );
}
