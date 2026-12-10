/*
 * Erklärgrafiken der BKS-PZ88-Produktseite nach Seite 2 der Shopvorgabe vom 10.12.2026 (A-124): eigene, einfache
 * Zeichnungen ohne Marken. Farben aus den Gestaltungsfarben über `currentColor`; Schrift nur in der Messskizze,
 * dort als echter Text (lesbar für Vorleseprogramme über die Bildbeschreibung). Server-Bausteine ohne Skript.
 */

const ZYLINDER_BREITE = 44;

/** Zylinder von vorn: Kopf mit Schlüsselkanal, darunter der Steg (wie die Zeichnung der Vorgabe). */
function ZylinderVorn({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={10} y={30} width={24} height={30} rx={5} className="fill-surface-muted stroke-current text-foreground-subtle" strokeWidth={2} />
      <circle cx={22} cy={22} r={20} className="fill-surface-muted stroke-current text-foreground-subtle" strokeWidth={2} />
      <circle cx={22} cy={22} r={13} className="fill-surface stroke-current text-foreground-subtle" strokeWidth={1.5} />
      <rect x={20} y={13} width={4} height={18} rx={2} className="fill-current text-foreground" />
    </g>
  );
}

/** Schlüssel liegend: Reide als Ring, Halm mit Bart. */
function Schluessel({ x, y, klasse }: { x: number; y: number; klasse: string }) {
  return (
    <g transform={`translate(${x} ${y})`} className={klasse}>
      <circle cx={9} cy={8} r={7} className="fill-none stroke-current" strokeWidth={4} />
      <rect x={15} y={6} width={30} height={5} rx={1.5} className="fill-current" />
      <rect x={34} y={10} width={4} height={6} className="fill-current" />
      <rect x={40} y={10} width={4} height={8} className="fill-current" />
    </g>
  );
}

/** Drei Zylinder, drei verschiedene Schlüssel. */
export function GrafikVerschiedenschliessend() {
  return (
    <svg viewBox="0 0 300 110" className="h-auto w-full max-w-[320px]" role="img" aria-label="Drei Zylinder mit je einem eigenen, verschiedenen Schlüssel">
      {[20, 128, 236].map((x, i) => (
        <g key={x}>
          <ZylinderVorn x={x} y={4} />
          <Schluessel
            x={x - 2}
            y={80}
            klasse={i === 0 ? 'text-warning' : i === 1 ? 'text-accent' : 'text-success'}
          />
        </g>
      ))}
    </svg>
  );
}

/** Drei Zylinder, ein gemeinsamer Schlüssel mit gestrichelten Linien zu allen. */
export function GrafikGleichschliessend() {
  const mitte = 150 - 22;
  return (
    <svg viewBox="0 0 300 110" className="h-auto w-full max-w-[320px]" role="img" aria-label="Drei Zylinder, die alle mit demselben Schlüssel schließen">
      {[20, 128, 236].map((x) => (
        <g key={x}>
          <ZylinderVorn x={x} y={4} />
          <line
            x1={x + ZYLINDER_BREITE / 2}
            y1={66}
            x2={mitte + 22}
            y2={84}
            className="stroke-current text-foreground-subtle"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
        </g>
      ))}
      <Schluessel x={mitte - 2} y={80} klasse="text-warning" />
    </svg>
  );
}

/**
 * Messskizze: Zylinder von der Seite mit Befestigungsschraube in der Mitte, Außen- und Innenmaß mit Pfeilen.
 * `aussen` und `innen` sind die Beispielmaße in mm (Vorgabe: 31/40).
 */
export function GrafikMessen({ aussen = 31, innen = 40 }: { aussen?: number; innen?: number }) {
  // Maßstab: 1 mm = 5 px, Zylinder beginnt bei x = 40.
  const s = 5;
  const start = 40;
  const mitte = start + aussen * s;
  const ende = mitte + innen * s;
  const breite = ende + 40;
  return (
    <svg
      viewBox={`0 0 ${breite} 200`}
      className="h-auto w-full"
      role="img"
      aria-label={`Messskizze: Profilzylinder von der Seite. Von der Mitte der Befestigungsschraube nach außen ${aussen} mm, nach innen ${innen} mm, zusammen ${aussen + innen} mm.`}
    >
      <text x={mitte} y={18} textAnchor="middle" className="fill-current text-accent" fontSize={15} fontWeight={600}>
        Mitte der Befestigungsschraube
      </text>
      <line x1={mitte} y1={26} x2={mitte} y2={190} className="stroke-current text-accent" strokeWidth={2} strokeDasharray="5 5" />
      {/* Zylinderkörper: oberer Teil (Gehäuse) und unterer Teil (Steg) */}
      <rect x={start} y={44} width={ende - start} height={42} rx={6} className="fill-surface-muted stroke-current text-foreground-subtle" strokeWidth={2} />
      <rect x={start} y={86} width={ende - start} height={40} rx={6} className="fill-surface stroke-current text-foreground-subtle" strokeWidth={2} />
      {/* Schließbart mit Schraubenloch */}
      <rect x={mitte - 14} y={38} width={28} height={98} rx={5} className="fill-current text-foreground" />
      <circle cx={mitte} cy={116} r={6} className="fill-surface" />
      {/* Maßpfeile */}
      <g className="stroke-current text-foreground" strokeWidth={1.5}>
        <line x1={start} y1={140} x2={start} y2={176} />
        <line x1={ende} y1={140} x2={ende} y2={176} />
        <line x1={start + 2} y1={160} x2={mitte - 2} y2={160} />
        <line x1={mitte + 2} y1={160} x2={ende - 2} y2={160} />
        <polyline points={`${start + 10},154 ${start + 2},160 ${start + 10},166`} fill="none" />
        <polyline points={`${mitte - 10},154 ${mitte - 2},160 ${mitte - 10},166`} fill="none" />
        <polyline points={`${mitte + 10},154 ${mitte + 2},160 ${mitte + 10},166`} fill="none" />
        <polyline points={`${ende - 10},154 ${ende - 2},160 ${ende - 10},166`} fill="none" />
      </g>
      <text x={(start + mitte) / 2} y={190} textAnchor="middle" className="fill-current text-foreground" fontSize={17} fontWeight={700}>
        {aussen} mm
      </text>
      <text x={(mitte + ende) / 2} y={190} textAnchor="middle" className="fill-current text-foreground" fontSize={17} fontWeight={700}>
        {innen} mm
      </text>
    </svg>
  );
}
