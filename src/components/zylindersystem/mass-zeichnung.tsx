import type { SystemAusfuehrung } from '@/lib/zylindersystem/typen';
import { massFehlt } from '@/lib/zylindersystem/masse';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';
import { ZylinderMassLive } from '@/components/visual/interaktiv/zylinder-mass-live';

/** Bereich, den die Maßzeichnung zeichnet; größere Maße schnitte sie auf 100 mm ab und zeigte eine falsche Zahl. */
const ZEICHENBAR = { von: 25, bis: 100 } as const;

/**
 * Maßzeichnung eines Zylinders. Fehlt noch ein Maß, steht ein leerer Rahmen im Format der Zeichnung da; mit dem zweiten
 * Maß kommt ihre Bildzeile dazu. Außerhalb des zeichenbaren Bereichs (Sondermaß, halb getippte Zahl) steht ein Satz.
 */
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
  if (massFehlt({ aussenMm, innenMm })) {
    return (
      <div className="flex aspect-[300/220] flex-col items-center justify-center gap-3 rounded-karte border border-dashed border-border-strong p-4 text-center text-small leading-relaxed text-foreground-muted sm:aspect-[480/270]">
        <GlyphLineal size={32} className="shrink-0 text-accent" />
        <p className="max-w-64">Hier sehen Sie Ihren Zylinder, sobald Sie die Maße gewählt haben.</p>
      </div>
    );
  }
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
