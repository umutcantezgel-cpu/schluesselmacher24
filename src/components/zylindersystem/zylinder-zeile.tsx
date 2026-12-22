import { ausfuehrungVon, ausfuehrungsName, masseText, zylinderProblem } from '@/lib/zylindersystem/kern';
import type { SystemAusfuehrung, SystemZylinder, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { zubehoerZeilen } from '@/lib/zylindersystem/zubehoer';
import { Button } from '@/components/ui/button';
import { EntfernenKnopf } from '@/components/ui/entfernen-knopf';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';

/** „Doppelzylinder, Beidseitige Gefahrenfunktion (BKS-Servicetyp 8893)“ oder ohne Herstellertyp nur der Name. */
function nameMitTyp(a: SystemAusfuehrung, daten: ZylinderSystemDaten): string {
  const typ = daten.profil.typBezeichnung;
  return a.servicetyp !== undefined && typ ? `${ausfuehrungsName(a)} (${typ} ${a.servicetyp})` : ausfuehrungsName(a);
}

export interface ZylinderZeileProps {
  daten: ZylinderSystemDaten;
  zylinder: SystemZylinder;
  titel: string;
  /** Zusatz unter den Angaben, etwa die Schlüssel der Einzelschließung. */
  zusatz?: string;
  /** Betrag rechts (Zylinder samt Schlüssel in der Einzelschließung) oder „Preis auf Anfrage“. */
  betrag: string;
  onBearbeiten: () => void;
  onEntfernen?: () => void;
}

export function ZylinderZeile({ daten, zylinder, titel, zusatz, betrag, onBearbeiten, onEntfernen }: ZylinderZeileProps) {
  const a = ausfuehrungVon(daten, zylinder.ausfuehrung);
  const problem = zylinderProblem(daten, zylinder);
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 rounded-karte bg-surface-muted p-5 sm:p-6">
      <div className="min-w-0 flex-1">
        <p className="text-body font-semibold text-foreground">{titel}</p>
        <p className="mt-1 text-small text-foreground-muted">
          {zylinder.menge} × {a ? nameMitTyp(a, daten) : 'Ausführung fehlt'} ·{' '}
          <span className="whitespace-nowrap font-mono tabular-nums">{masseText(a, zylinder.aussenMm, zylinder.innenMm)}</span>
        </p>
        {zusatz && <p className="mt-1 text-small text-foreground-muted">{zusatz}</p>}
        {zubehoerZeilen(daten, zylinder).map((z) => (
          <p key={z.label} className="mt-1 text-small text-foreground-muted">
            {z.label}: {z.value}
          </p>
        ))}
        {problem && (
          <p className="mt-2 flex items-start gap-1.5 text-small font-semibold text-danger">
            <GlyphWarnung size={16} className="mt-0.5 shrink-0" />
            {problem}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-body font-semibold tabular-nums text-foreground">{betrag}</span>
        <Button variant="outline" size="md" onClick={onBearbeiten}>
          Bearbeiten<span className="sr-only">: {titel}</span>
        </Button>
        {onEntfernen && <EntfernenKnopf kompakt gegenstand={titel} onClick={onEntfernen} />}
      </div>
    </div>
  );
}
