import type { SystemAusfuehrung } from '@/lib/zylindersystem/typen';
import { ZylinderMassLive } from '@/components/visual/interaktiv/zylinder-mass-live';

/** Bereich, den die Maßzeichnung zeichnet; größere Maße schnitte sie auf 100 mm ab und zeigte eine falsche Zahl. */
const ZEICHENBAR = { von: 25, bis: 100 } as const;

/** Maßzeichnung eines Zylinders; außerhalb des zeichenbaren Bereichs (Sondermaß, halb getippte Zahl) ein Satz dazu. */
export function MassZeichnung({
  ausfuehrung,
  aussenMm,
  innenMm,
  schmal = false,
  className,
}: {
  ausfuehrung: SystemAusfuehrung;
  aussenMm: number;
  innenMm?: number;
  schmal?: boolean;
  className?: string;
}) {
  const zeichenbar = [aussenMm, innenMm ?? aussenMm].every((mm) => mm >= ZEICHENBAR.von && mm <= ZEICHENBAR.bis);
  if (!zeichenbar) {
    return (
      <p className="min-h-44 text-small leading-relaxed text-foreground-muted">
        Die Zeichnung zeigt Maße von {ZEICHENBAR.von} bis {ZEICHENBAR.bis} mm. Maßgeblich sind die eingetragenen Maße.
      </p>
    );
  }
  return <ZylinderMassLive form={ausfuehrung.bauform} aussen={aussenMm} innen={innenMm} name={ausfuehrung.label} schmal={schmal} className={className} />;
}
