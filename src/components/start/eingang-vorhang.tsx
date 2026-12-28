import type { CSSProperties } from 'react';

import { FILMSKRIPT } from '@/lib/start/eingangsfilm';

/*
 * Eingangsvorhang der Startseite (A-176, A-187, neu gefasst in A-198): Vor dem Schlüsselbrett steht der Schlüsselschrank.
 * Bei jedem Einstieg von außen zeichnet sich seine Front in Linien; dann wird die Zeichnung zu Metall, der Schlüssel
 * fährt ein und dreht, acht Riegel ziehen zurück, und beide Türen schwingen auf die echte Seite auf (Film, `FILMSKRIPT`
 * und `public/schau/eingang-1/film.js`). Kommt der Film nicht rechtzeitig oder kann das Gerät ihn nicht zeigen, öffnet
 * die Zeichnung selbst: Kurvenring dreht, Riegel ziehen zurück, die Fuge glüht, die Türen schwingen auf (gut 2 s).
 * Die Zeichnung hat dieselben Maße wie das 3D-Modell (`_werkstatt/film/szenen3d/eingang.py`): das Bildfeld in Millimetern,
 * die Teile darin wie im Modell in Zentimetern (`scale(10)`). eingang.css wählt den Maßstab so, dass sie genau auf dem ersten Filmbild liegt.
 * Gesteuert über CSS und die Klasse `sm24-intro`, die `INTROSKRIPT` vor dem ersten Rendern setzt: ohne Klasse (Neu
 * laden, Zurück, Sprung von einer eigenen Seite, „ruhig“, ohne JavaScript) bleibt er unsichtbar und lädt nichts. Eine
 * Berührung, eine Taste oder Scrollen nimmt ihn weg. Rein dekorativ: `aria-hidden`, keine Links, kein Fokus; der
 * Inhalt darunter steht vollständig im HTML und wird nicht verzögert geladen.
 */

const RIEGEL = Array.from({ length: 8 }, (_, i) => 22.5 + i * 45);
/** Weg der Riegel (cm) und des Kurvenrings (Grad); die Stifte laufen dabei in den Schlitzen nach innen. */
const HUB = 1.35;
const SCHWENK = 50;
const FELD = 17.14;
/** Das Riegelwerk steht vor der Tür und wirkt deshalb etwas größer. */
const NAEHER = 1.03;

const z = (wert: number) => Number(wert.toFixed(2));
const punkt = (r: number, grad: number) => `${z(r * Math.cos((grad * Math.PI) / 180))} ${z(-r * Math.sin((grad * Math.PI) / 180))}`;

/** Spiralschlitz des Kurvenrings: Langloch um die Bahn des Stifts, vom Winkel 0 aus gegen den Uhrzeiger. */
const SCHLITZ = (() => {
  const halb = 0.262;
  const seite = (richtung: 1 | -1) =>
    Array.from({ length: 9 }, (_, i) => {
      const t = i / 8;
      const r = 4.05 - HUB * t;
      // Die Bahn läuft fast tangential: Der Rand liegt quer dazu, also überwiegend radial versetzt.
      const neigung = Math.atan2(HUB, r * ((SCHWENK * Math.PI) / 180));
      const winkel = SCHWENK * t + richtung * ((halb * Math.sin(neigung)) / r) * (180 / Math.PI);
      return punkt(r + richtung * halb * Math.cos(neigung), winkel);
    });
  return `M${seite(1).join('L')}A${halb} ${halb} 0 0 0 ${seite(-1).reverse().join('L')}A${halb} ${halb} 0 0 0 ${seite(1)[0]}Z`;
})();

/** Hohlkehlen der Türblätter außerhalb des runden Felds, für eine Seite. */
function kanneluren(seite: 1 | -1) {
  return Array.from({ length: 34 }, (_, i) => {
    const x = z(seite * (0.04 + (i + 1) * 1.62));
    const rand = Math.abs(x) < FELD ? z(Math.sqrt(FELD ** 2 - x ** 2)) : 0;
    return `M${x} ${-rand}V-34M${x} ${rand}V34`;
  }).join('');
}

function verzug(ms: number): CSSProperties {
  return { '--auftakt-verzug': `${ms}ms` } as CSSProperties;
}

function Kreis({ r, ms, matt }: { r: number; ms: number; matt?: boolean }) {
  return <circle r={r} pathLength={1} className="sm24-auftakt-linie" opacity={matt ? 0.5 : undefined} style={verzug(ms)} />;
}

/** Eine Hälfte der Schrankfront; das Riegelwerk liegt auf der Fuge und steht deshalb in beiden. */
function Szene({ seite }: { seite: 1 | -1 }) {
  const eigene = RIEGEL.filter((w) => Math.cos((w * Math.PI) / 180) * seite > 0);
  return (
    <svg viewBox="-600 -387.5 1200 800" className="sm24-auftakt-szene text-foreground" focusable="false">
      <g transform="scale(10)" fill="none" stroke="currentColor" strokeWidth={0.055} strokeLinejoin="round">
        <path d={kanneluren(seite)} className="sm24-auftakt-ein" opacity={0.22} style={verzug(0)} />
        <Kreis r={FELD} ms={0} matt />
        <path d="M0 -6.7V-34M0 6.7V34" className="sm24-auftakt-ein" opacity={0.6} style={verzug(120)} />
        <g transform={`scale(${NAEHER})`}>
          {eigene.map((w, i) => (
            <g key={w} transform={`rotate(${-w})`}>
              <g className="sm24-auftakt-riegel">
                <path d="M4.6 -.33H7.6M4.6 .33H7.6" pathLength={1} className="sm24-auftakt-linie" style={verzug(300 + i * 40)} />
              </g>
              <rect x={6.85} y={-0.65} width={1.62} height={1.3} rx={0.22} pathLength={1} className="sm24-auftakt-linie sm24-auftakt-flaeche" style={verzug(340 + i * 40)} />
              <circle cx={7.98} r={0.2} className="sm24-auftakt-ein" style={verzug(480 + i * 40)} />
            </g>
          ))}
          <circle r={5.96} strokeWidth={1.08} className="sm24-auftakt-ein sm24-auftakt-rand" style={verzug(60)} />
          <Kreis r={6.5} ms={80} />
          <Kreis r={5.42} ms={140} />
          <circle r={6.12} strokeWidth={0.24} strokeDasharray="0.03 0.3705" className="sm24-auftakt-ein" opacity={0.7} style={verzug(420)} />
          <g className="sm24-auftakt-kurve">
            <Kreis r={4.62} ms={180} />
            {RIEGEL.map((w, i) => (
              <path key={w} d={SCHLITZ} transform={`rotate(${-w})`} pathLength={1} className="sm24-auftakt-linie" style={verzug(220 + i * 30)} />
            ))}
            <path d="M-.17 -4.56H.17L0 -4.18Z" stroke="none" className="sm24-auftakt-ein sm24-auftakt-marke" style={verzug(520)} />
          </g>
          {eigene.map((w) => (
            <g key={w} transform={`rotate(${-w})`}>
              <circle cx={4.05} r={0.225} className="sm24-auftakt-ein sm24-auftakt-riegel text-accent" stroke="currentColor" style={verzug(460)} />
            </g>
          ))}
          <Kreis r={2.02} ms={260} />
          <Kreis r={1.33} ms={320} />
          <g className="sm24-auftakt-kern">
            <Kreis r={0.65} ms={380} />
            <path d="M-.08 -.42H.08V.42H-.08Z" pathLength={1} className="sm24-auftakt-linie" style={verzug(440)} />
          </g>
        </g>
      </g>
      <text
        x={seite < 0 ? -0.48 : -0.08}
        y={105.5}
        fontSize={14.7}
        textAnchor={seite < 0 ? 'end' : 'start'}
        textLength={seite < 0 ? 78.9 : 79.5}
        lengthAdjust="spacingAndGlyphs"
        className="sm24-auftakt-ein font-display font-bold"
        fill="currentColor"
        style={verzug(360)}
      >
        {seite < 0 ? (
          'SCHLÜSSEL'
        ) : (
          <>
            MACHER<tspan className="fill-wortmarke-24">24</tspan>
          </>
        )}
      </text>
    </svg>
  );
}

export function EingangVorhang() {
  return (
    <>
      <div aria-hidden="true" className="sm24-vorhang">
        <div className="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="links">
          <Szene seite={-1} />
          <span className="sm24-auftakt-fuge" />
        </div>
        <div className="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="rechts">
          <Szene seite={1} />
          <span className="sm24-auftakt-fuge" />
        </div>
      </div>
      {/* Läuft beim Einlesen des HTML, sonst nie: beim Wechsel innerhalb der Website gibt es keinen Vorhang. */}
      <script dangerouslySetInnerHTML={{ __html: FILMSKRIPT }} />
    </>
  );
}
